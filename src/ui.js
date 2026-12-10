import { state } from './state.js';
import { config, saveFormat, savePlacement, saveDevMode } from './settings.js';
import { t, locales, languageNames, getLanguage, setLanguage } from './i18n.js';
import { isShortsPage } from './youtube.js';
import { processAndDownload } from './download.js';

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
    formatSelect.innerHTML = '<option value="txt">TXT</option><option value="srt">SRT</option>';
    formatSelect.value = config.format;
    formatSelect.onchange = (e) => saveFormat(e.target.value);

    const settingsBtn = document.createElement('button');
    settingsBtn.innerHTML = '⚙️';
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
    overlay.style.cssText = `position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0,0,0,0.7); z-index: 9999999; display: flex; align-items: center; justify-content: center; font-family: 'Roboto', sans-serif; color: #fff;`;
    const modal = document.createElement('div');
    modal.style.cssText = `background: #212121; border-radius: 12px; padding: 20px; width: 340px; box-shadow: 0 20px 60px rgba(0,0,0,0.6);`;
    // Static markup; the only interpolated values are our own locale strings.
    // eslint-disable-next-line no-unsanitized/property
    modal.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
            <h2 style="margin: 0; font-size: 16px; font-weight: 500;">${t('settings.title')}</h2>
            <button id="yt-sub-close" style="background: none; border: none; color: #aaa; font-size: 18px; cursor: pointer;">✖</button>
        </div>
        <h3 style="font-size: 12px; color: #aaa; text-transform: uppercase; margin: 12px 0 8px;">${t('settings.placement')}</h3>
        <label style="display: flex; align-items: center; gap: 8px; cursor: pointer; margin-bottom: 8px;">
            <input type="radio" name="placement" value="likes" ${config.placement === 'likes' ? 'checked' : ''}>
            <span style="font-size: 14px;">${t('settings.placementLikes')}</span>
        </label>
        <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
            <input type="radio" name="placement" value="middle" ${config.placement === 'middle' ? 'checked' : ''}>
            <span style="font-size: 14px;">${t('settings.placementMiddle')}</span>
        </label>
        <h3 style="font-size: 12px; color: #aaa; text-transform: uppercase; margin: 20px 0 8px;">${t('settings.language')}</h3>
        <select id="yt-sub-language" style="background: #181818; color: #fff; border: 1px solid #444; border-radius: 6px; padding: 6px 8px; width: 100%; font-size: 14px;">
            ${Object.keys(locales).map(code => `<option value="${code}" ${getLanguage() === code ? 'selected' : ''}>${languageNames[code] || code}</option>`).join('')}
        </select>
        <h3 style="font-size: 12px; color: #aaa; text-transform: uppercase; margin: 20px 0 8px;">${t('settings.devMode')}</h3>
        <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
            <input type="checkbox" id="yt-sub-devmode" ${config.devMode ? 'checked' : ''}>
            <span style="font-size: 14px;">${t('settings.devModeHint')}</span>
        </label>
        <h3 style="font-size: 12px; color: #aaa; text-transform: uppercase; margin: 20px 0 8px;">${t('settings.colors')}</h3>
        <div style="font-size: 12px; color: #aaa; line-height: 1.6;">
            <span style="color: #3ea6ff; font-weight: bold;">${t('settings.colorManual')}</span> — ${t('settings.colorManualDesc')}<br>
            <span style="color: #fff; font-weight: bold;">${t('settings.colorAuto')}</span> — ${t('settings.colorAutoDesc')}<br>
            <span style="color: #ff9800; font-weight: bold;">${t('settings.colorVot')}</span> — ${t('settings.colorVotDesc')}
        </div>
    `;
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
        closeModal();
        renderUI();
    };

    document.getElementById('yt-sub-devmode').onchange = (e) => saveDevMode(e.target.checked);
}
