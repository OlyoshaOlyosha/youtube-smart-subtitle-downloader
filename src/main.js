import { installInterceptors, setVotChangeHandler, clearTimedTextUrls, clearTranscriptRequest } from './intercept.js';
import { fetchNativeCaptions } from './native-captions.js';
import { renderUI, openSettingsModal } from './ui.js';
import { state } from './state.js';
import { config } from './settings.js';
import { t } from './i18n.js';
import { isShortsPage, getCurrentVideoId, getPlayerResponse } from './youtube.js';
import { logLine } from './diagnostics.js';
import { showToast } from './toast.js';

// Two installs (e.g. Tampermonkey and Violentmonkey) both run on the page and
// would render everything twice. The DOM is shared between managers' sandboxes
// while `window` is not, so an attribute on <html> is the lock both can see.
const GUARD_ATTR = 'ytSubLoaded';
const root = document.documentElement;
const alreadyLoaded = root ? root.dataset[GUARD_ATTR] === '1' : false;
if (root && !alreadyLoaded) root.dataset[GUARD_ATTR] = '1';

if (!alreadyLoaded) {

    // One bad selector or API change should surface as a toast, not a dead click.
    const safe = (label, fn) => {
        try {
            return fn();
        } catch (e) {
            logLine(`${label} failed: ${e.message}`);
            showToast(`${label} failed: ${e.message}`);
        }
    };

    installInterceptors();
    setVotChangeHandler(() => {
        if (state.uiContainer) renderUI();
    });

    GM_registerMenuCommand(t('settings.menu'), () => safe('settings', openSettingsModal));

    let shortsObserver = null;
    let shortsDebounce = null;
    let lastShortsId = null;

    function handleShortsMutation() {
        if (!isShortsPage()) return;
        const currentId = getCurrentVideoId();
        if (!currentId) return;

        const itemsExist = !!document.querySelector('ytd-structured-description-content-renderer #items');

        if (currentId !== lastShortsId) {
            lastShortsId = currentId;
            if (state.uiContainer) { state.uiContainer.remove(); state.uiContainer = null; }
            state.votCaptions = [];
            config.expanded = false;

            // Wait a bit for the player response for the new short to update
            let attempts = 0;
            const tryFetch = () => {
                if (!isShortsPage() || getCurrentVideoId() !== currentId) return;
                const resp = getPlayerResponse();
                if (resp && (!resp.videoDetails || resp.videoDetails.videoId === currentId) && resp.captions) {
                    fetchNativeCaptions();
                    if (document.querySelector('ytd-structured-description-content-renderer #items')) {
                        renderUI();
                    }
                } else if (attempts++ < 15) {
                    setTimeout(tryFetch, 300);
                }
            };
            tryFetch();
        } else if (itemsExist && !document.getElementById('yt-smart-sub-ui')) {
            // Description panel was just opened - (re)render
            fetchNativeCaptions();
            renderUI();
        }
    }

    function observeShortsNavigation() {
        if (!isShortsPage()) {
            if (shortsObserver) { shortsObserver.disconnect(); shortsObserver = null; }
            return;
        }
        if (shortsObserver) return;

        shortsObserver = new MutationObserver(() => {
            clearTimeout(shortsDebounce);
            shortsDebounce = setTimeout(handleShortsMutation, 200);
        });

        shortsObserver.observe(document.body, { childList: true, subtree: true });

        // First run
        handleShortsMutation();
    }

    function init() {
        clearTimedTextUrls();
        clearTranscriptRequest();
        setTimeout(() => {
            safe('captions', fetchNativeCaptions);
            safe('ui', renderUI);
            observeShortsNavigation();
        }, 1500);
    }

    document.addEventListener('yt-navigate-finish', () => {
        if (state.uiContainer) state.uiContainer.remove();
        state.uiContainer = null;
        state.votCaptions = [];
        config.expanded = false;
        lastShortsId = null;

        // Reset shorts observer so it re-attaches for the new page state
        if (shortsObserver) { shortsObserver.disconnect(); shortsObserver = null; }

        init();
    });

    window.addEventListener('load', init);

}
