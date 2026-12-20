import { state } from './state.js';
import { config, saveFormat, savePlacement, saveDevMode, saveSbEnabled, saveSbCategories, saveCopyOnClick, saveFilters, saveRegexFilters, resetSettings, saveMultiSelect, SB_CATEGORIES } from './settings.js';
import { nextFilterId } from './filters.js';
import { t, locales, languageNames, getLanguage, setLanguage } from './i18n.js';
import { isShortsPage } from './youtube.js';
import { processAndDownload, copyToClipboard } from './download.js';
import { showToast } from './toast.js';
import { copyDiagnostics } from './diagnostics.js';
import { createIcon } from './icons.js';

const ISSUE_URL = 'https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/issues/new?template=bug_report.yml';
const IDEA_URL = 'https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/issues/new?template=feature_request.yml';

// YouTube sets a `dark` attribute in dark mode; CSS variables are not reliable
// inside injected nodes, so pick explicit palettes.
const theme = () => {
    const dark = document.documentElement.hasAttribute('dark') || !!document.querySelector('ytd-app[dark]');
    return dark
        ? {
            text: '#f1f1f1', muted: '#aaa', subtle: '#8a8a8a',
            bg: '#1c1c1c', card: '#141414', border: '#2a2a2a',
            control: '#272727', controlText: '#f1f1f1', controlBorder: '#3f3f3f',
            chip: '#272727', chipText: '#fff', chipBorder: '#444'
        }
        : {
            text: '#0f0f0f', muted: '#606060', subtle: '#606060',
            bg: '#ffffff', card: '#f9f9f9', border: '#e5e5e5',
            control: '#f2f2f2', controlText: '#0f0f0f', controlBorder: '#d9d9d9',
            chip: '#e5e5e5', chipText: '#0f0f0f', chipBorder: '#cccccc'
        };
};

// Tracks ticked in multi-select mode; the key survives re-renders of the panel.
const selectedCaps = new Set();
const capKey = (cap) => cap.url || cap.shortName;

export function renderUI() {
    if (state.uiContainer) state.uiContainer.remove();
    const oldModal = document.getElementById('yt-sub-settings-modal');
    if (oldModal) oldModal.remove();

    const allCaps = [...state.votCaptions, ...state.nativeCaptions];
    if (allCaps.length === 0) return;

    // For Shorts, if the description panel isn't rendered yet, skip - the observer re-triggers later
    if (isShortsPage() && !document.querySelector('ytd-structured-description-content-renderer #items')) {
        return;
    }

    allCaps.sort((a, b) => {
        const score = (cap) => {
            if (cap.isVot) return 0;
            const code = cap.shortName;
            if (code === 'RU') return 1;
            if (code === 'EN') return 2;
            return 3;
        };
        return score(a) - score(b);
    });

    const container = document.createElement('div');
    container.id = 'yt-smart-sub-ui';
    container.setAttribute('translate', 'no');
    container.classList.add('notranslate');
    container.style.fontFamily = "'YouTube Sans', 'Roboto', sans-serif";
    const c = theme();
    container.style.color = c.text;
    container.style.position = 'relative';
    state.uiContainer = container;

    const leftControls = document.createElement('div');
    leftControls.style.cssText = 'display: flex; align-items: center; gap: 6px; flex-shrink: 0;';

    const label = document.createElement('span');
    label.textContent = t('ui.subtitles');
    label.setAttribute('translate', 'no');
    label.classList.add('notranslate');
    label.style.cssText = `font-size: 13px; color: ${c.muted};`;

    const formatSelect = document.createElement('select');
    formatSelect.style.cssText = `background: ${c.bg}; color: ${c.text}; border: 1px solid ${c.border}; border-radius: 4px; padding: 2px 4px; font-size: 12px; cursor: pointer; outline: none;`;
    for (const value of ['txt', 'srt']) {
        const option = document.createElement('option');
        option.value = value;
        option.textContent = value.toUpperCase();
        formatSelect.appendChild(option);
    }
    formatSelect.value = config.format;
    formatSelect.onchange = (e) => saveFormat(e.target.value);

    const settingsBtn = document.createElement('button');
    settingsBtn.textContent = '⚙️';
    settingsBtn.title = t('settings.menu');
    settingsBtn.style.cssText = `background: none; border: none; color: ${c.muted}; cursor: pointer; font-size: 14px; padding: 0;`;
    settingsBtn.onclick = openSettingsModal;

    leftControls.appendChild(label);
    leftControls.appendChild(formatSelect);
    leftControls.appendChild(settingsBtn);

    const maxCollapsed = 2;
    const isOverflowing = allCaps.length > maxCollapsed;
    const toggleBtn = document.createElement('button');
    toggleBtn.setAttribute('translate', 'no');
    toggleBtn.classList.add('notranslate');

    if (isOverflowing) {
        toggleBtn.textContent = config.expanded ? t('ui.collapse') : t('ui.more', { count: allCaps.length - maxCollapsed });
        toggleBtn.style.cssText = `background: none; border: none; color: #3ea6ff; font-size: 12px; cursor: pointer; padding: 0; font-weight: 500;`;
        toggleBtn.onclick = () => { config.expanded = !config.expanded; renderUI(); };
    }

    const buttonsWrapper = document.createElement('div');

    if (isShortsPage()) {
        // --- Shorts layout (inline, in description panel) ---
        container.style.display = 'flex';
        container.style.flexDirection = 'column';
        container.style.alignItems = 'flex-start';
        container.style.gap = '8px';
        container.style.width = '100%';
        container.style.marginTop = '12px';
        container.style.paddingTop = '12px';
        container.style.borderTop = '1px solid #333';

        const topRow = document.createElement('div');
        topRow.style.cssText = 'display: flex; align-items: center; gap: 12px; flex-wrap: wrap;';
        topRow.appendChild(leftControls);
        if (isOverflowing) topRow.appendChild(toggleBtn);
        container.appendChild(topRow);

        buttonsWrapper.style.cssText = 'display: flex; flex-wrap: wrap; gap: 6px; width: 100%;';
        container.appendChild(buttonsWrapper);
    } else if (config.expanded) {
        if (config.placement === 'likes') {
            container.style.display = 'flex';
            container.style.flexDirection = 'row';
            container.style.alignItems = 'center';
            container.style.gap = '12px';

            container.appendChild(leftControls);
            if (isOverflowing) container.appendChild(toggleBtn);

            buttonsWrapper.style.cssText = `
                position: absolute; top: 100%; left: 0; margin-top: 8px;
                background: ${c.bg}; border: 1px solid ${c.border}; border-radius: 8px;
                padding: 10px; display: grid; grid-template-columns: repeat(auto-fill, minmax(45px, 1fr)); gap: 6px;
                z-index: 9999; box-shadow: 0 10px 30px rgba(0,0,0,0.8);
                width: max-content; max-width: 320px;
            `;
            container.appendChild(buttonsWrapper);
        } else {
            container.style.display = 'flex';
            container.style.flexDirection = 'column';
            container.style.alignItems = 'flex-start';
            container.style.gap = '8px';

            const topRow = document.createElement('div');
            topRow.style.cssText = 'display: flex; align-items: center; gap: 12px;';
            topRow.appendChild(leftControls);
            if (isOverflowing) topRow.appendChild(toggleBtn);

            container.appendChild(topRow);

            buttonsWrapper.style.cssText = `
                display: flex; flex-wrap: wrap; gap: 6px;
                width: 100%; max-height: 140px; overflow-y: auto;
            `;
            container.appendChild(buttonsWrapper);
        }
    } else {
        container.style.display = 'flex';
        container.style.flexDirection = 'row';
        container.style.flexWrap = 'wrap';
        container.style.alignItems = 'center';
        container.style.gap = '8px';

        container.appendChild(leftControls);

        buttonsWrapper.style.cssText = 'display: flex; flex-wrap: wrap; gap: 6px; align-items: center;';
        container.appendChild(buttonsWrapper);

        if (isOverflowing) container.appendChild(toggleBtn);
    }

    // --- Multi-select: the chips themselves toggle a selection, one action runs it ---
    const trackButtons = new Map();
    // Selection follows what is actually shown: tracks from a previous video (or
    // hidden behind "More") are dropped so the counter always equals what runs.
    const paintChip = (btn, cap) => {
        const on = selectedCaps.has(capKey(cap));
        btn.style.opacity = on ? '1' : '.55';
        btn.style.outline = on ? `1px solid ${c.text}` : 'none';
        btn.style.outlineOffset = '1px';
    };
    let selectedBtn = null;
    const updateSelectedButton = () => {
        if (!selectedBtn) {
            selectedBtn = document.createElement('button');
            selectedBtn.setAttribute('translate', 'no');
            selectedBtn.classList.add('notranslate');
            selectedBtn.style.cssText = `background: none; border: 1px dashed ${c.border}; color: #3ea6ff; border-radius: 4px; padding: 4px 8px; font-size: 12px; font-weight: 500; cursor: pointer;`;
            selectedBtn.onclick = runSelection;
            buttonsWrapper.appendChild(selectedBtn);
        }
        selectedBtn.style.display = selectedCaps.size ? '' : 'none';
        selectedBtn.textContent = t(config.copyOnClick ? 'ui.selectedCopy' : 'ui.selectedDownload', { count: selectedCaps.size });
    };
    const runSelection = async () => {
        const chosen = allCaps.filter(cap => selectedCaps.has(capKey(cap)) && trackButtons.has(capKey(cap)));
        selectedBtn.disabled = true;
        const collected = [];
        for (const [i, cap] of chosen.entries()) {
            selectedBtn.textContent = `⏳ ${i + 1}/${chosen.length}`;
            await processAndDownload(cap, trackButtons.get(capKey(cap)), collected);
        }
        // Copy mode: one clipboard entry with a header per track instead of N overwrites.
        if (config.copyOnClick && collected.length) {
            const merged = collected.map(({ lang, text }) => `# ${lang}\n${text}`).join('\n\n');
            const ok = await copyToClipboard(merged);
            showToast(t(ok ? 'notify.copiedSubs' : 'notify.copySubsFailed'));
        }
        selectedBtn.disabled = false;
        updateSelectedButton();
    };

    allCaps.forEach((cap, index) => {
        const shouldHide = !config.expanded && index >= maxCollapsed;
        if (shouldHide) return;

        const btn = document.createElement('button');
        btn.textContent = cap.shortName;
        btn.title = cap.fullName;
        btn.setAttribute('translate', 'no');
        btn.classList.add('notranslate');

        let bgColor, textColor, borderColor;
        if (cap.isVot) {
            bgColor = '#ff9800'; textColor = '#000'; borderColor = '#ff9800';
        } else if (cap.isAuto) {
            bgColor = c.chip; textColor = c.chipText; borderColor = c.chipBorder;
        } else {
            bgColor = '#3ea6ff'; textColor = '#000'; borderColor = '#3ea6ff';
        }

        btn.style.cssText = `
            background: ${bgColor}; color: ${textColor}; border: 1px solid ${borderColor};
            border-radius: 4px; padding: 4px 8px; font-size: 12px; font-weight: 500;
            cursor: pointer; transition: opacity 0.2s; text-align: center;
            white-space: nowrap; flex: 0 0 auto;
        `;
        btn.onmouseenter = () => btn.style.opacity = '0.8';
        btn.onmouseleave = () => {
            if (config.multiSelect) paintChip(btn, cap);
            else btn.style.opacity = '1';
        };

        btn.addEventListener('click', () => {
            if (config.multiSelect) {
                const key = capKey(cap);
                if (selectedCaps.has(key)) selectedCaps.delete(key);
                else selectedCaps.add(key);
                paintChip(btn, cap);
                updateSelectedButton();
                return;
            }
            processAndDownload(cap, btn);
        });
        trackButtons.set(capKey(cap), btn);
        buttonsWrapper.appendChild(btn);
        if (config.multiSelect) paintChip(btn, cap);
    });

    if (config.multiSelect) {
        for (const key of selectedCaps) if (!trackButtons.has(key)) selectedCaps.delete(key);
        updateSelectedButton();
    }

    // --- Placement ---
    if (isShortsPage()) {
        const itemsContainer = document.querySelector('ytd-structured-description-content-renderer #items');
        if (!itemsContainer) {
            state.uiContainer = null;
            return;
        }
        const descBody = itemsContainer.querySelector('ytd-expandable-video-description-body-renderer');
        if (descBody) {
            descBody.insertAdjacentElement('afterend', container);
        } else {
            itemsContainer.appendChild(container);
        }
    } else if (config.placement === 'likes') {
        const topRow = document.querySelector('#top-row');
        const actions = document.querySelector('#actions');
        if (topRow && actions) {
            container.style.marginRight = '16px';
            container.style.alignSelf = 'center';
            container.style.marginTop = '4px';
            topRow.insertBefore(container, actions);
        }
    } else {
        const middleRow = document.querySelector('#middle-row');
        if (middleRow) {
            container.style.width = '100%';
            middleRow.appendChild(container);
        }
    }
}

export function openSettingsModal() {
    if (document.getElementById('yt-sub-settings-modal')) return;
    const c = theme();
    const overlay = document.createElement('div');
    overlay.id = 'yt-sub-settings-modal';
    overlay.setAttribute('translate', 'no');
    overlay.classList.add('notranslate');
    overlay.style.cssText = `position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0,0,0,0.7); z-index: 9999999; display: flex; align-items: center; justify-content: center; font-family: 'Roboto', sans-serif; color: ${c.text};`;
    const modal = document.createElement('div');
    modal.style.cssText = `background: ${c.bg}; color: ${c.text}; border: 1px solid ${c.border}; border-radius: 14px; padding: 18px 18px 14px; width: min(520px, 94vw); box-shadow: 0 24px 70px rgba(0,0,0,0.7); max-height: 88vh; overflow-y: auto;`;
    // Built with DOM APIs, not innerHTML: YouTube's Trusted Types policy rejects string HTML in Chrome.
    const make = (tag, style, text) => {
        const node = document.createElement(tag);
        if (style) node.style.cssText = style;
        if (text != null) node.textContent = text;
        return node;
    };
    const card = (title, iconName) => {
        const box = make('div', `background: ${c.card}; border: 1px solid ${c.border}; border-radius: 10px; padding: 12px 14px;`);
        if (title) {
            const head = make('h3', `display: flex; align-items: center; gap: 6px; margin: 0 0 8px; font-size: 11px; font-weight: 600; letter-spacing: .08em; color: ${c.subtle}; text-transform: uppercase;`);
            const icon = iconName ? createIcon(iconName, 13) : null;
            if (icon) head.appendChild(icon);
            head.appendChild(document.createTextNode(title));
            box.appendChild(head);
        }
        return box;
    };
    const row = (extra = '') => make('label', 'display: flex; align-items: center; gap: 8px; cursor: pointer; padding: 3px 0;' + extra);
    const checkbox = (id, checked) => {
        const box = make('input', 'accent-color: #3ea6ff; cursor: pointer;');
        box.type = 'checkbox';
        if (id) box.id = id;
        box.checked = checked;
        return box;
    };
    // On/off switch. The knob is a radial gradient because pseudo-elements
    // do not render on <input>; the repaint listens to 'change' so callers can
    // still assign .onchange by id without losing it.
    const toggle = (id, checked) => {
        const box = make('input', 'appearance: none; -webkit-appearance: none; margin: 0; width: 36px; height: 20px; border-radius: 10px; cursor: pointer; flex: 0 0 auto; transition: background .15s;');
        box.type = 'checkbox';
        if (id) box.id = id;
        box.checked = checked;
        const paint = () => {
            box.style.background = box.checked ? '#3ea6ff' : '#666';
            box.style.backgroundImage = `radial-gradient(circle at ${box.checked ? '26px' : '10px'} center, #fff 0 6px, transparent 6.5px)`;
        };
        paint();
        box.addEventListener('change', paint);
        return box;
    };
    const actionButton = (id, text, iconName, external = false) => {
        const node = make('button', `display: inline-flex; align-items: center; justify-content: center; gap: 5px; flex: 1 1 auto; background: ${c.control}; color: ${c.controlText}; border: 1px solid ${c.controlBorder}; border-radius: 8px; padding: 7px 10px; font: 500 12.5px Roboto, sans-serif; cursor: pointer; white-space: nowrap;`, null);
        const icon = iconName ? createIcon(iconName) : null;
        if (icon) node.appendChild(icon);
        node.appendChild(make('span', '', text));
        if (external) {
            const arrow = createIcon('externalLink', 12);
            if (arrow) {
                arrow.style.opacity = '0.6';
                node.appendChild(arrow);
            }
        }
        node.id = id;
        return node;
    };

    const header = make('div', 'display: flex; align-items: center; gap: 10px;');
    // The filter page is a sub-page of the same modal: the header keeps the
    // title as a breadcrumb ("Settings > Text cleanup") so nothing vanishes,
    // the back arrow leads to the parent, and the X still closes everything.
    const backBtn = make('button', `display: none; align-items: center; background: ${c.control}; color: ${c.controlText}; border: 1px solid ${c.controlBorder}; border-radius: 8px; padding: 7px 9px; cursor: pointer;`, null);
    const backIcon = createIcon('arrowLeft', 16);
    if (backIcon) backBtn.appendChild(backIcon);
    backBtn.id = 'yt-sub-filters-back';
    backBtn.title = t('settings.back');
    const headerTitle = make('h2', 'margin: 0; flex: 1 1 auto; font-size: 17px; font-weight: 500;');
    const renderHeaderTitle = (sub) => {
        headerTitle.textContent = '';
        if (!sub) {
            headerTitle.textContent = t('settings.title');
            return;
        }
        const parent = make('span', `color: ${c.muted}; font-weight: 400; cursor: pointer;`, t('settings.title'));
        parent.onclick = () => showFiltersPage(false);
        headerTitle.append(parent, document.createTextNode(' › '), make('span', '', t('settings.sectionText')));
    };
    renderHeaderTitle(false);
    const closeBtn = make('button', `background: none; border: none; color: ${c.muted}; font-size: 18px; cursor: pointer; padding: 0 4px;`, '✖');
    closeBtn.id = 'yt-sub-close';
    header.append(backBtn, headerTitle, closeBtn);
    modal.appendChild(header);

    const interfaceCard = card(t('settings.sectionInterface'), 'globe');
    const langSelect = make('select', `width: 100%; background: ${c.control}; color: ${c.controlText}; border: 1px solid ${c.controlBorder}; border-radius: 8px; padding: 7px 9px; font: 14px Roboto, sans-serif;`);
    langSelect.id = 'yt-sub-language';
    for (const code of Object.keys(locales)) {
        const option = make('option', '', languageNames[code] || code);
        option.value = code;
        option.selected = getLanguage() === code;
        langSelect.appendChild(option);
    }
    interfaceCard.appendChild(langSelect);

    interfaceCard.appendChild(make('div', `font-size: 12px; color: ${c.subtle}; margin: 10px 0 2px;`, t('settings.placement')));
    for (const [value, label] of [
        ['likes', t('settings.placementLikes')],
        ['middle', t('settings.placementMiddle')]
    ]) {
        const line = row();
        const radio = make('input', 'accent-color: #3ea6ff; cursor: pointer;');
        radio.type = 'radio';
        radio.name = 'placement';
        radio.value = value;
        radio.checked = config.placement === value;
        line.appendChild(radio);
        line.appendChild(make('span', 'font-size: 13px;', label));
        interfaceCard.appendChild(line);
    }

    const copyLine = row();
    copyLine.style.marginTop = '10px';
    const copyBox = toggle('yt-sub-copyonclick', config.copyOnClick);
    copyLine.appendChild(copyBox);
    copyLine.appendChild(make('span', 'font-size: 13px;', t('settings.copyOnClick')));
    interfaceCard.appendChild(copyLine);

    const multiLine = row();
    multiLine.style.marginTop = '6px';
    const multiBox = toggle('yt-sub-multiselect', config.multiSelect);
    multiLine.appendChild(multiBox);
    multiLine.appendChild(make('span', 'font-size: 13px;', t('settings.multiSelect')));
    interfaceCard.appendChild(multiLine);

    const legend = make('div', `display: flex; gap: 12px; flex-wrap: wrap; align-items: center; margin-top: 8px; padding-top: 8px; border-top: 1px solid ${c.border}; font-size: 12px; color: ${c.subtle};`);
    const legendItem = (color, label) => {
        const item = make('span', 'display: inline-flex; align-items: center; gap: 5px;');
        item.appendChild(make('span', `width: 9px; height: 9px; border-radius: 50%; background: ${color};`));
        item.appendChild(document.createTextNode(label));
        return item;
    };
    legend.appendChild(legendItem('#3ea6ff', t('settings.colorManualDesc')));
    legend.appendChild(legendItem('#fff', t('settings.colorAutoDesc')));
    legend.appendChild(legendItem('#ff9800', t('settings.colorVotDesc')));
    interfaceCard.appendChild(legend);

    // Text cleanup lives next to SponsorBlock: both decide what content ends
    // up in the output, but this one edits the text, not the timeline.
    // The list has no natural limit, so it gets its own page and the card
    // only shows a summary - otherwise it pushes every other card down.
    const textCard = card(t('settings.sectionText'), 'filter');
    // Column layout so the summary row can sit at the card bottom: the card
    // stretches to match the Interface card, and the spare height stays
    // between the switches and the summary instead of hanging below it.
    textCard.style.display = 'flex';
    textCard.style.flexDirection = 'column';
    textCard.appendChild(make('div', `font-size: 12px; color: ${c.subtle}; margin: 0 0 6px;`, t('settings.cleanHint')));
    // Quick gates in the card: annotations have their own flag, user regex
    // filters share a master switch (like SponsorBlock and its categories).
    // Switches stay at the top; the spare height of the stretched card is
    // filled with what each gate actually does instead of spread gaps.
    const gates = make('div', 'display: flex; flex-direction: column;');
    const annLine = row();
    const annToggle = toggle('yt-sub-annotations', config.filters.find(f => f.kind === 'annotations')?.enabled ?? false);
    annLine.append(annToggle, make('span', 'font-size: 13px;', t('settings.cleanAnnotations')));
    gates.appendChild(annLine);
    gates.appendChild(make('div', `font-size: 12px; color: ${c.subtle}; margin: 0 0 10px 44px;`, t('settings.annotationsHint')));
    const regexLine = row();
    const regexToggle = toggle('yt-sub-regexfilters', config.regexFilters);
    regexLine.append(regexToggle, make('span', 'font-size: 13px;', t('settings.regexFilters')));
    gates.appendChild(regexLine);
    gates.appendChild(make('div', `font-size: 12px; color: ${c.subtle}; margin: 0 0 0 44px;`, t('settings.regexFiltersHint')));
    textCard.appendChild(gates);
    const summaryLine = make('div', 'display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: auto; padding-top: 6px;');
    const summaryText = make('span', 'font-size: 13px;');
    const openFiltersBtn = make('button', `flex: 0 0 auto; background: ${c.control}; color: ${c.controlText}; border: 1px solid ${c.controlBorder}; border-radius: 8px; padding: 8px 12px; font: 500 12.5px Roboto, sans-serif; cursor: pointer;`, t('settings.configureFilters'));
    openFiltersBtn.id = 'yt-sub-open-filters';
    summaryLine.append(summaryText, openFiltersBtn);
    textCard.appendChild(summaryLine);

    const filterPage = make('div', 'display: none;');
    filterPage.appendChild(make('div', `font-size: 12px; color: ${c.subtle}; margin: 8px 0 10px;`, t('settings.cleanHint')));

    // The scrollbar is drawn by us (a thumb div below) instead of the browser's:
    // Firefox's native scrollbar was invisible in the dark theme and Chrome's
    // styling was inconsistent, so the cue now looks the same everywhere.
    const listWrap = make('div', 'position: relative;');
    const filterList = make('div', `display: flex; flex-direction: column; gap: 8px; max-height: 320px; overflow-y: auto; border: 1px solid ${c.border}; border-radius: 8px; padding: 8px 18px 8px 8px; background: rgba(128,128,128,.05); scrollbar-width: none;`);
    filterList.id = 'yt-sub-filter-list';
    const filterThumb = make('div', 'position: absolute; right: 4px; width: 12px; border-radius: 6px; background: #999; cursor: grab; opacity: .8; display: none;');
    listWrap.append(filterList, filterThumb);
    filterPage.appendChild(listWrap);

    // Hide the native webkit scrollbar too - the thumb above replaces it.
    const scrollStyle = make('style');
    scrollStyle.textContent = `#yt-sub-filter-list::-webkit-scrollbar { display: none; }`;
    modal.appendChild(scrollStyle);

    const saveList = () => saveFilters(config.filters.map(entry => ({ ...entry })));

    const trashButton = (action) => {
        const node = make('button', `display: inline-flex; align-items: center; justify-content: center; flex: 0 0 auto; width: 24px; height: 24px; padding: 0; background: none; border: none; border-radius: 6px; cursor: pointer; color: ${c.muted};`);
        const icon = createIcon('trash', 14);
        if (icon) node.appendChild(icon);
        node.onclick = action;
        return node;
    };

    // Shadow at the bottom edge while more rows are hidden below, and the
    // thumb of our own scrollbar.
    const updateScrollHint = () => {
        const overflowing = filterList.scrollHeight > filterList.clientHeight + 1;
        const atBottom = filterList.scrollTop + filterList.clientHeight >= filterList.scrollHeight - 1;
        filterList.style.boxShadow = overflowing && !atBottom ? 'inset 0 -20px 14px -14px rgba(0,0,0,.35)' : 'none';

        if (!overflowing) {
            filterThumb.style.display = 'none';
            return;
        }
        const track = filterList.clientHeight - 8;
        const thumbHeight = Math.max(20, Math.round(track * filterList.clientHeight / filterList.scrollHeight));
        const maxTop = track - thumbHeight;
        const top = maxTop * (filterList.scrollTop / (filterList.scrollHeight - filterList.clientHeight));
        filterThumb.style.display = 'block';
        filterThumb.style.height = thumbHeight + 'px';
        filterThumb.style.top = (4 + top) + 'px';
    };
    filterList.addEventListener('scroll', updateScrollHint);

    // The thumb is a real control, not just a cue: dragging it scrolls the list
    // (the browser's own scrollbar is hidden, so without this there is none to grab).
    let dragStart = null;
    filterThumb.addEventListener('pointerdown', (e) => {
        dragStart = { y: e.clientY, scrollTop: filterList.scrollTop };
        filterThumb.setPointerCapture(e.pointerId);
        filterThumb.style.cursor = 'grabbing';
        e.preventDefault();
    });
    filterThumb.addEventListener('pointermove', (e) => {
        if (!dragStart) return;
        const maxTop = filterList.clientHeight - 8 - filterThumb.offsetHeight;
        if (maxTop <= 0) return;
        const ratio = (filterList.scrollHeight - filterList.clientHeight) / maxTop;
        filterList.scrollTop = dragStart.scrollTop + (e.clientY - dragStart.y) * ratio;
    });
    const endDrag = () => {
        dragStart = null;
        filterThumb.style.cursor = 'grab';
    };
    filterThumb.addEventListener('pointerup', endDrag);
    filterThumb.addEventListener('pointercancel', endDrag);

    const renderFilterList = () => {
        filterList.textContent = '';
        // Keep one empty row to type into: an empty page read as a void, and
        // deleting the last filter simply brings this placeholder back.
        if (!config.filters.some(f => f.kind === 'regex')) {
            config.filters.push({ id: nextFilterId(config.filters), kind: 'regex', pattern: '', mode: 'match', enabled: true });
            saveList();
        }
        // The annotations cleanup has its own switch on the main card; this
        // page lists only the user's own filters.
        for (const entry of config.filters.filter(f => f.kind === 'regex')) {
            const box = make('div', `border: 1px solid ${c.border}; border-radius: 8px; padding: 6px 8px;`);
            // The empty placeholder row stays usable: gating it would look
            // disabled exactly when the user has nothing configured yet.
            const gated = !config.regexFilters && entry.pattern;
            if (gated) box.style.opacity = '.45';
            const head = row();
            head.style.gap = '6px';
            const entryToggle = toggle(null, entry.enabled);
            entryToggle.disabled = gated;
            entryToggle.onchange = (e) => {
                entry.enabled = e.target.checked;
                saveList();
                updateFilterSummary();
            };
            head.appendChild(entryToggle);

            const input = make('input', `flex: 1 1 auto; min-width: 0; box-sizing: border-box; background: ${c.control}; color: ${c.controlText}; border: 1px solid ${c.controlBorder}; border-radius: 6px; padding: 4px 6px; font: 12px Roboto, sans-serif;`);
            input.placeholder = t('settings.customFilterPlaceholder');
            input.value = entry.pattern;
            input.dataset.id = entry.id;
            input.oninput = () => {
                entry.pattern = input.value;
                // Typing into the placeholder turns it into a real filter; the
                // master gate must not silently keep it off.
                if (input.value && !config.regexFilters) {
                    saveRegexFilters(true);
                    updateFilterSummary();
                }
                let valid = true;
                try {
                    new RegExp(input.value);
                } catch {
                    valid = false;
                }
                input.style.borderColor = input.value && !valid ? '#f44336' : c.controlBorder;
                // The placeholder row gets its delete button as soon as it
                // holds something worth deleting.
                if (input.value && !head.querySelector('button')) head.appendChild(trashButton(removeRow));
                saveList();
            };
            head.appendChild(input);

            const removeRow = () => {
                config.filters = config.filters.filter(item => item.id !== entry.id);
                saveList();
                renderFilterList();
                updateFilterSummary();
            };
            if (entry.pattern) head.appendChild(trashButton(removeRow));
            box.appendChild(head);

            const mode = make('select', `width: 100%; margin-top: 6px; background: ${c.control}; color: ${c.controlText}; border: 1px solid ${c.controlBorder}; border-radius: 6px; padding: 3px 4px; font: 12px Roboto, sans-serif;`);
                for (const [value, label] of [
                    ['match', t('settings.customFilterMatch')],
                    ['line', t('settings.customFilterLine')]
                ]) {
                    const option = make('option', '', label);
                    option.value = value;
                    option.selected = entry.mode === value;
                    mode.appendChild(option);
                }
                mode.onchange = (e) => {
                    entry.mode = e.target.value;
                    saveList();
                };
                box.appendChild(mode);
            filterList.appendChild(box);
        }
        updateScrollHint();
    };

    const addFilterBtn = make('button', `display: inline-flex; align-items: center; gap: 5px; margin-top: 8px; background: none; border: 1px dashed ${c.controlBorder}; color: ${c.controlText}; border-radius: 8px; padding: 5px 10px; font: 500 12.5px Roboto, sans-serif; cursor: pointer;`);
    const plusIcon = createIcon('plus', 16);
    if (plusIcon) addFilterBtn.appendChild(plusIcon);
    addFilterBtn.appendChild(make('span', '', t('settings.addFilter')));
    addFilterBtn.onclick = () => {
        // An empty regex row already waits for input: focus it instead of
        // piling up identical rows. Checked at click time - a disabled flag
        // went stale because typing does not re-render the list.
        const empty = config.filters.find(f => f.kind === 'regex' && !f.pattern);
        if (empty) {
            filterList.querySelector(`input[data-id="${empty.id}"]`)?.focus();
            return;
        }
        // A fresh filter should work right away: enable the master gate if
        // it is off (it defaults to off because there are no filters then).
        if (!config.regexFilters) saveRegexFilters(true);
        config.filters.push({ id: nextFilterId(config.filters), kind: 'regex', pattern: '', mode: 'match', enabled: true });
        saveList();
        renderFilterList();
        // Jump into the new row so it is clear where to type.
        const inputs = [...filterList.querySelectorAll('input:not([type="checkbox"])')];
        inputs[inputs.length - 1]?.focus();
        updateFilterSummary();
    };
    filterPage.appendChild(addFilterBtn);
    renderFilterList();

    const updateFilterSummary = () => {
        const ann = config.filters.find(f => f.kind === 'annotations');
        // The summary describes the page it opens: the user's own filters.
        summaryText.textContent = t('settings.filtersSummary', {
            count: config.regexFilters ? config.filters.filter(f => f.enabled && f.kind === 'regex' && f.pattern).length : 0
        });
        // The card toggles mirror the same flags edited on the filter page.
        annToggle.checked = ann ? ann.enabled : false;
        regexToggle.checked = config.regexFilters;
    };
    updateFilterSummary();
    annToggle.onchange = (e) => {
        const ann = config.filters.find(f => f.kind === 'annotations');
        if (!ann) return;
        ann.enabled = e.target.checked;
        saveList();
        renderFilterList();
        updateFilterSummary();
    };
    regexToggle.onchange = (e) => {
        saveRegexFilters(e.target.checked);
        renderFilterList();
        updateFilterSummary();
    };

    const sbCard = card('SponsorBlock', 'skipForward');
    sbCard.style.gridColumn = '1 / -1';
    const sbLine = row();
    const sbBox = toggle('yt-sub-sb', config.sbEnabled);
    sbLine.appendChild(sbBox);
    sbLine.appendChild(make('span', 'font-size: 13px; line-height: 1.35;', t('settings.sbHint')));
    sbCard.appendChild(sbLine);

    const categoryGrid = make('div', 'display: grid; grid-template-columns: 1fr 1fr; gap: 0 12px; margin-top: 6px;');
    for (const category of SB_CATEGORIES) {
        const categoryLine = row();
        const categoryBox = checkbox(null, config.sbCategories.includes(category));
        categoryBox.dataset.category = category;
        categoryBox.disabled = !config.sbEnabled;
        categoryBox.style.opacity = config.sbEnabled ? '1' : '.45';
        categoryLine.appendChild(categoryBox);
        categoryLine.appendChild(make('span', 'font-size: 13px;', t('sb.cat.' + category)));
        // Native hover hint with what the category actually means.
        categoryLine.title = t('sb.desc.' + category);
        categoryGrid.appendChild(categoryLine);
    }
    sbCard.appendChild(categoryGrid);

    const diagCard = card(t('settings.diagnostics'), 'github');
    diagCard.style.gridColumn = '1 / -1';
    // The version lives with the diagnostics instead of a lone line at the
    // modal bottom, which only added an empty row.
    diagCard.firstChild.appendChild(make('span', `margin-left: auto; font-size: 10px; font-weight: 400; letter-spacing: normal; text-transform: none;`, 'v' + GM_info.script.version));
    const devLine = row();
    const devBox = toggle('yt-sub-devmode', config.devMode);
    devLine.appendChild(devBox);
    devLine.appendChild(make('span', 'font-size: 13px; font-weight: 500;', t('settings.devMode')));
    diagCard.appendChild(devLine);
    diagCard.appendChild(make('div', `font-size: 12px; color: ${c.subtle}; margin: 2px 0 0 24px;`, t('settings.devModeHint')));

    const diagnostics = make('div', 'display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin-top: 10px;');
    diagnostics.appendChild(actionButton('yt-sub-copy', t('settings.copyDiagnostics'), 'clipboard'));
    diagnostics.appendChild(actionButton('yt-sub-report', t('settings.reportIssue'), 'bug', true));
    diagnostics.appendChild(actionButton('yt-sub-idea', t('settings.suggestIdea'), 'lightbulb', true));
    const resetBtn = actionButton('yt-sub-reset', t('settings.resetAll'), 'trash');
    resetBtn.style.color = '#f44336';
    diagnostics.appendChild(resetBtn);
    diagCard.appendChild(diagnostics);

    // Two columns keep the modal squarish as the settings grow; the wide
    // cards (SponsorBlock, Diagnostics) span both. Cards stretch to the row
    // height so the pair reads as one aligned block.
    const grid = make('div', 'display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 10px;');
    grid.append(interfaceCard, textCard, sbCard, diagCard);
    modal.appendChild(grid);
    modal.appendChild(filterPage);

    // The filter list is a second page of the same modal, not a second
    // overlay: one overlay means no stacking problems, and it reads like a
    // settings sub-screen.
    const showFiltersPage = (show) => {
        // 'grid' explicitly: clearing the inline display would fall back to
        // block and stack the cards in one column after coming back.
        grid.style.display = show ? 'none' : 'grid';
        filterPage.style.display = show ? '' : 'none';
        backBtn.style.display = show ? 'inline-flex' : 'none';
        renderHeaderTitle(show);
        // The hint needs real geometry: while hidden the list measures 0.
        if (show) updateScrollHint();
        else updateFilterSummary();
    };
    openFiltersBtn.onclick = () => showFiltersPage(true);
    backBtn.onclick = () => showFiltersPage(false);

    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    const closeModal = () => overlay.remove();
    document.getElementById('yt-sub-close').onclick = closeModal;
    overlay.onclick = (e) => { if (e.target === overlay) closeModal(); };

    modal.querySelectorAll('input[name="placement"]').forEach(radio => {
        radio.onchange = (e) => {
            savePlacement(e.target.value);
            config.expanded = false;
            renderUI();
            openSettingsModal();
        };
    });

    document.getElementById('yt-sub-language').onchange = (e) => {
        setLanguage(e.target.value);
        // Re-render in the new language and reopen the modal instead of closing it.
        renderUI();
        openSettingsModal();
    };

    document.getElementById('yt-sub-devmode').onchange = (e) => saveDevMode(e.target.checked);

    copyBox.onchange = (e) => saveCopyOnClick(e.target.checked);

    multiBox.onchange = (e) => {
        saveMultiSelect(e.target.checked);
        // The panel shows the selection UI only in this mode.
        renderUI();
        openSettingsModal();
    };

    sbBox.onchange = (e) => {
        saveSbEnabled(e.target.checked);
        categoryGrid.querySelectorAll('input').forEach(box => {
            box.disabled = !e.target.checked;
            box.style.opacity = e.target.checked ? '1' : '.45';
        });
    };

    categoryGrid.querySelectorAll('input').forEach(box => {
        box.onchange = () => {
            const selected = [...categoryGrid.querySelectorAll('input:checked')].map(checked => checked.dataset.category);
            saveSbCategories(selected);
        };
    });

    document.getElementById('yt-sub-copy').onclick = async () => {
        const ok = await copyDiagnostics();
        showToast(t(ok ? 'notify.copied' : 'notify.copyFailed'));
    };

    document.getElementById('yt-sub-report').onclick = async () => {
        await copyDiagnostics();
        window.open(ISSUE_URL, '_blank', 'noopener');
    };

    document.getElementById('yt-sub-idea').onclick = () => {
        window.open(IDEA_URL, '_blank', 'noopener');
    };

    document.getElementById('yt-sub-reset').onclick = () => {
        if (!confirm(t('settings.resetAllConfirm'))) return;
        resetSettings();
        location.reload();
    };
}
