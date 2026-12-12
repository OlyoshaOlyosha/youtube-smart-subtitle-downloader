import { state } from './state.js';
import { t } from './i18n.js';
import { logLine } from './diagnostics.js';

const timedTextUrls = new Map();
let votChangeHandler = () => {};
let originalCreateObjectURL = null;

export const getTimedTextUrl = (videoId) => timedTextUrls.get(videoId)?.url || null;
export const getTimedTextRequest = (videoId) => timedTextUrls.get(videoId) || null;
export const getTimedTextVideoIds = () => [...timedTextUrls.keys()];
export const clearTimedTextUrls = () => timedTextUrls.clear();
export const setVotChangeHandler = (fn) => { votChangeHandler = fn; };
export const getOriginalCreateObjectURL = () => originalCreateObjectURL;

export const extractPot = (url) => {
    try {
        return new URL(url).searchParams.get('pot');
    } catch {
        return null;
    }
};

// Must run at document-start: YouTube's own requests are the only source of the
// PoToken, and the VOT captions exist only as short-lived Blobs.
export function installInterceptors() {
    const origOpen = XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open = function(method, url) {
        if (url && url.includes('/api/timedtext')) {
            try {
                const urlStr = typeof url === 'string' ? url : url.toString();
                const urlObj = new URL(urlStr, window.location.origin);
                const videoId = urlObj.searchParams.get('v');
                if (videoId) {
                    const entry = { url: urlStr, method: (method || 'GET').toUpperCase(), body: null };
                    timedTextUrls.set(videoId, entry);
                    // Tag the XHR so send() can attach the request body to the same entry.
                    this.__subTimedText = entry;
                    logLine('Intercepted PoToken URL (XHR) for video: ' + videoId + ' method: ' + entry.method);
                }
            } catch (e) {
                console.error('[Sub] XHR URL parse error:', e);
            }
        }
        return origOpen.apply(this, arguments);
    };

    const origSend = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.send = function(body) {
        if (this.__subTimedText) this.__subTimedText.body = body;
        return origSend.apply(this, arguments);
    };

    const origFetch = window.fetch;
    window.fetch = function(...args) {
        let url = args[0];
        if (url instanceof Request) url = url.url;
        if (typeof url === 'string' && url.includes('/api/timedtext')) {
            try {
                const urlObj = new URL(url, window.location.origin);
                const videoId = urlObj.searchParams.get('v');
                if (videoId) {
                    timedTextUrls.set(videoId, { url: url });
                    logLine('Intercepted PoToken URL (fetch) for video: ' + videoId);
                }
            } catch (e) {
                console.error('[Sub] Fetch URL parse error:', e);
            }
        }
        return origFetch.apply(this, args);
    };

    originalCreateObjectURL = URL.createObjectURL;
    URL.createObjectURL = function(blob) {
        if (blob instanceof Blob && blob.type && blob.type.indexOf('text') !== -1) {
            blob.text().then(text => {
                let parsed = null;
                try {
                    if (text.trim().startsWith('{')) {
                        const j = JSON.parse(text);
                        if (j.subtitles) {
                            parsed = { name: t('captions.vot'), fullName: t('captions.vot'), shortName: t('captions.votShort'), data: j, type: 'json', isVot: true };
                        }
                    } else if (text.includes('-->')) {
                        parsed = { name: t('captions.votSrt'), fullName: t('captions.votSrt'), shortName: t('captions.votShort'), data: text, type: 'srt', isVot: true };
                    }
                } catch {
                    // not a caption payload - ignore
                }

                if (parsed && !state.votCaptions.find(v => v.name === parsed.name)) {
                    state.votCaptions.push(parsed);
                    votChangeHandler();
                }
            });
        }
        return originalCreateObjectURL.apply(this, arguments);
    };
}
