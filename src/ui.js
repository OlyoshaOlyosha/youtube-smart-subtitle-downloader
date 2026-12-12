import { state } from './state.js';
import { config, saveFormat, savePlacement, saveDevMode, saveSbEnabled, saveSbCategories, SB_CATEGORIES } from './settings.js';
import { t, locales, languageNames, getLanguage, setLanguage } from './i18n.js';
import { isShortsPage } from './youtube.js';
import { processAndDownload } from './download.js';
import { showToast } from './toast.js';
import { copyDiagnostics } from './diagnostics.js';

const ISSUE_URL = 'https://github.com/OlyoshaOlyosha/youtube-smart-subtitle-downloader/issues/new?template=bug_report.yml';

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
    container.style.color = '#f1f1f1';
    container.style.position = 'relative';
    state.uiContainer = container;

    const leftControls = document.createElement('div');
    leftControls.style.cssText = 'display: flex; align-items: center; gap: 6px; flex-shrink: 0;';

    const label = document.createElement('span');
    label.textContent = t('ui.subtitles');
    label.setAttribute('translate', 'no');
    label.classList.add('notranslate');
    label.style.cssText = 'font-size: 13px; color: #aaa;';

    const formatSelect = document.createElement('select');
    formatSelect.style.cssText = `background: transparent; color: #fff; border: 1px solid #555; border-radius: 4px; padding: 2px 4px; font-size: 12px; cursor: pointer; outline: none;`;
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
    settingsBtn.style.cssText = `background: none; border: none; color: #aaa; cursor: pointer; font-size: 14px; padding: 0;`;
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
                background: #212121; border: 1px solid #333; border-radius: 8px;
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
            bgColor = '#272727'; textColor = '#fff'; borderColor = '#444';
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
        btn.onmouseleave = () => btn.style.opacity = '1';

        btn.addEventListener('click', () => processAndDownload(cap, btn));
        buttonsWrapper.appendChild(btn);
    });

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
    const overlay = document.createElement('div');
    overlay.id = 'yt-sub-settings-modal';
    overlay.setAttribute('translate', 'no');
    overlay.classList.add('notranslate');
    overlay.style.cssText = `position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0,0,0,0.7); z-index: 9999999; display: flex; align-items: center; justify-content: center; font-family: 'Roboto', sans-serif; color: #fff;`;
    const modal = document.createElement('div');
    modal.style.cssText = `background: #212121; border-radius: 12px; padding: 20px; width: 340px; box-shadow: 0 20px 60px rgba(0,0,0,0.6); max-height: 90vh; overflow-y: auto;`;
    // Built with DOM APIs, not innerHTML: YouTube's Trusted Types policy rejects string HTML in Chrome.
    const make = (tag, style, text) => {
        const node = document.createElement(tag);
        if (style) node.style.cssText = style;
        if (text != null) node.textContent = text;
        return node;
    };
    const sectionTitle = (text) => make('h3', 'font-size: 12px; color: #aaa; text-transform: uppercase; margin: 20px 0 8px;', text);
    const row = (extra = '') => make('label', 'display: flex; align-items: center; gap: 8px; cursor: pointer;' + extra);
    const actionButton = (id, text) => {
        const node = make('button', 'background: #181818; color: #fff; border: 1px solid #444; border-radius: 6px; padding: 6px 10px; font-size: 13px; cursor: pointer;', text);
        node.id = id;
        return node;
    };

    const header = make('div', 'display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;');
    header.appendChild(make('h2', 'margin: 0; font-size: 16px; font-weight: 500;', t('settings.title')));
    const closeBtn = make('button', 'background: none; border: none; color: #aaa; font-size: 18px; cursor: pointer;', '✖');
    closeBtn.id = 'yt-sub-close';
    header.appendChild(closeBtn);
    modal.appendChild(header);

    modal.appendChild(make('h3', 'font-size: 12px; color: #aaa; text-transform: uppercase; margin: 12px 0 8px;', t('settings.placement')));
    for (const [value, label, margin] of [
        ['likes', t('settings.placementLikes'), 'margin-bottom: 8px;'],
        ['middle', t('settings.placementMiddle'), '']
    ]) {
        const line = row(margin);
        const radio = make('input');
        radio.type = 'radio';
        radio.name = 'placement';
        radio.value = value;
        radio.checked = config.placement === value;
        line.appendChild(radio);
        line.appendChild(make('span', 'font-size: 14px;', label));
        modal.appendChild(line);
    }

    modal.appendChild(sectionTitle(t('settings.language')));
    const langSelect = make('select', 'background: #181818; color: #fff; border: 1px solid #444; border-radius: 6px; padding: 6px 8px; width: 100%; font-size: 14px;');
    langSelect.id = 'yt-sub-language';
    for (const code of Object.keys(locales)) {
        const option = make('option', '', languageNames[code] || code);
        option.value = code;
        option.selected = getLanguage() === code;
        langSelect.appendChild(option);
    }
    modal.appendChild(langSelect);

    modal.appendChild(sectionTitle(t('settings.devMode')));
    const devLine = row();
    const devBox = make('input');
    devBox.type = 'checkbox';
    devBox.id = 'yt-sub-devmode';
    devBox.checked = config.devMode;
    devLine.appendChild(devBox);
    devLine.appendChild(make('span', 'font-size: 14px;', t('settings.devModeHint')));
    modal.appendChild(devLine);

    modal.appendChild(sectionTitle('SponsorBlock'));
    const sbLine = row();
    const sbBox = make('input');
    sbBox.type = 'checkbox';
    sbBox.id = 'yt-sub-sb';
    sbBox.checked = config.sbEnabled;
    sbLine.appendChild(sbBox);
    sbLine.appendChild(make('span', 'font-size: 14px;', t('settings.sbHint')));
    modal.appendChild(sbLine);

    const categoryGrid = make('div', 'display: grid; grid-template-columns: 1fr 1fr; gap: 4px 12px; margin-top: 8px;');
    for (const category of SB_CATEGORIES) {
        const categoryLine = row();
        const categoryBox = make('input');
        categoryBox.type = 'checkbox';
        categoryBox.dataset.category = category;
        categoryBox.checked = config.sbCategories.includes(category);
        categoryBox.disabled = !config.sbEnabled;
        categoryLine.appendChild(categoryBox);
        categoryLine.appendChild(make('span', 'font-size: 13px;', t('sb.cat.' + category)));
        categoryGrid.appendChild(categoryLine);
    }
    modal.appendChild(categoryGrid);

    modal.appendChild(sectionTitle(t('settings.diagnostics')));
    const diagnostics = make('div', 'display: flex; gap: 8px; flex-wrap: wrap;');
    diagnostics.appendChild(actionButton('yt-sub-copy', t('settings.copyDiagnostics')));
    diagnostics.appendChild(actionButton('yt-sub-report', t('settings.reportIssue')));
    modal.appendChild(diagnostics);

    modal.appendChild(sectionTitle(t('settings.colors')));
    const colors = make('div', 'font-size: 12px; color: #aaa; line-height: 1.6;');
    const colorLine = (color, name, desc) => {
        if (colors.childNodes.length) colors.appendChild(document.createElement('br'));
        colors.appendChild(make('span', `color: ${color}; font-weight: bold;`, name));
        colors.appendChild(document.createTextNode(` — ${desc}`));
    };
    colorLine('#3ea6ff', t('settings.colorManual'), t('settings.colorManualDesc'));
    colorLine('#fff', t('settings.colorAuto'), t('settings.colorAutoDesc'));
    colorLine('#ff9800', t('settings.colorVot'), t('settings.colorVotDesc'));
    modal.appendChild(colors);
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
            closeModal();
        };
    });

    document.getElementById('yt-sub-language').onchange = (e) => {
        setLanguage(e.target.value);
        // Re-render in the new language and reopen the modal instead of closing it.
        renderUI();
        openSettingsModal();
    };

    document.getElementById('yt-sub-devmode').onchange = (e) => saveDevMode(e.target.checked);

    sbBox.onchange = (e) => {
        saveSbEnabled(e.target.checked);
        categoryGrid.querySelectorAll('input').forEach(box => { box.disabled = !e.target.checked; });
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
}
