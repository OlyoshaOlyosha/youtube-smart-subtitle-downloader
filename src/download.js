import { config } from './settings.js';
import { t } from './i18n.js';
import { getTimedTextUrl, getTimedTextRequest, getTimedTextVideoIds, extractPot, getOriginalCreateObjectURL } from './intercept.js';
import { getCurrentVideoId } from './youtube.js';
import { parseJSON3, parseXML, parseVTT, cleanToTXT, linesToTXT, linesToSRT } from './parsers.js';
import { showToast } from './toast.js';
import { logLine } from './diagnostics.js';
import { fetchSegments, filterLines } from './sponsorblock.js';

const notify = (msg) => {
    showToast(msg);
    GM_notification({ text: msg, title: t('app.shortName'), timeout: 3000 });
};

// Always logged; mirrored on the page when developer mode is on.
const debug = (msg) => {
    logLine(msg);
    if (config.devMode) showToast('[dev] ' + msg);
};

// The player's CC button has changed markup across YouTube versions: try the
// known selector first, then fall back to its shortcut/aria label.
const findCaptionsButton = () =>
    document.querySelector('.ytp-subtitles-button') ||
    document.querySelector('button[aria-keyshortcuts="c"]') ||
    document.querySelector('button[aria-label*="убтитр" i]') ||
    document.querySelector('button[aria-label*="caption" i]');

const captionsOn = (btn) => {
    const pressed = btn.getAttribute('aria-pressed');
    if (pressed !== null) return pressed === 'true';
    return btn.classList.contains('ytp-button-active');
};

// After a 429, the whole endpoint is throttled for this session: stop sending
// requests for a while instead of making the limit worse on every click.
let rateLimitedUntil = 0;

export async function processAndDownload(captionObj, btnElement) {
    const originalText = btnElement.textContent;
    btnElement.textContent = '⏳';
    btnElement.disabled = true;

    const resetBtn = () => {
        btnElement.textContent = originalText;
        btnElement.disabled = false;
    };

    const finishDownload = (text, type, segments = []) => {
        try {
            let finalText = "";
            const ext = config.format;

            if (type === 'xml') {
                const kept = filterLines(parseXML(text), segments);
                if (kept.length === 0) throw new Error("Empty subtitles");
                finalText = config.format === 'txt' ? linesToTXT(kept) : linesToSRT(kept);
            }
            else if (type === 'vtt') {
                if (segments.length) {
                    const kept = filterLines(parseVTT(text), segments);
                    if (kept.length === 0) throw new Error("Empty subtitles");
                    finalText = config.format === 'txt' ? linesToTXT(kept) : linesToSRT(kept);
                } else {
                    finalText = config.format === 'txt' ? cleanToTXT(text, 'vtt') : text;
                }
            }
            else if (type === 'json') {
                if (typeof captionObj.data === 'object' && captionObj.data.subtitles) {
                    // VOT format
                    const parsed = captionObj.data.subtitles;
                    if (config.format === 'txt') {
                        finalText = parsed.map(p => p.text).join('\n');
                    } else {
                        finalText = parsed.map((p, i) => `${i + 1}\n00:00:00,000 --> 00:00:05,000\n${p.text}`).join('\n\n');
                    }
                } else {
                    // YouTube JSON3 format
                    const parsed = parseJSON3(text);
                    if (parsed.length === 0) throw new Error("Empty subtitles");
                    const kept = filterLines(parsed, segments);
                    if (kept.length === 0) throw new Error("Empty subtitles");

                    finalText = config.format === 'txt' ? linesToTXT(kept) : linesToSRT(kept);
                }
            }
            else {
                finalText = text;
            }

            const blob = new Blob([finalText], { type: 'text/plain;charset=utf-8' });
            // Use the original createObjectURL so the VOT interceptor does not
            // re-read our own download blob as a caption source.
            const url = getOriginalCreateObjectURL().call(URL, blob);

            const videoTitle = document.title.replace(' - YouTube', '').trim();
            const safeTitle = videoTitle.replace(/[\\/:*?"<>|]/g, '_');
            const langLabel = captionObj.shortName || 'unknown';

            const a = document.createElement('a');
            a.href = url;
            a.download = `${safeTitle} - ${langLabel}.${ext}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            setTimeout(() => URL.revokeObjectURL(url), 2000);

            notify(t('notify.saved', { ext }));
        } catch (e) {
            console.error(e);
            notify(t('notify.fileError', { message: e.message }));
        } finally {
            resetBtn();
        }
    };

    if (captionObj.isVot) {
        finishDownload(captionObj.data, captionObj.type);
        return;
    }

    if (Date.now() < rateLimitedUntil) {
        notify(t('notify.rateLimited', { seconds: Math.ceil((rateLimitedUntil - Date.now()) / 1000) }));
        resetBtn();
        return;
    }

    const videoId = getCurrentVideoId();
    const playerRequest = videoId ? getTimedTextRequest(videoId) : null;
    let pot = playerRequest ? extractPot(playerRequest.url) : null;
    debug(`Video: ${videoId}, timedtext ids: ${getTimedTextVideoIds().join(', ') || 'none'}, pot: ${pot ? pot.substring(0, 10) + '...' : 'none'}, player method: ${playerRequest ? playerRequest.method : 'none'}`);

    if (!pot) {
        logLine('PoToken missing. Attempting to auto-enable subtitles to capture it...');
        const ccBtn = findCaptionsButton();
        const wasOn = ccBtn ? captionsOn(ccBtn) : false;
        const ccLabel = ccBtn ? (ccBtn.getAttribute('aria-label') || '') : '';
        const unavailable = /недоступн|unavailable/i.test(ccLabel);

        if (ccBtn) {
            if (wasOn) {
                // The player requests a track only once; toggle to force a fresh request.
                ccBtn.click();
                await new Promise(r => setTimeout(r, 500));
            }
            ccBtn.click();

            // Wait up to 2s for the token to be intercepted (works for both regular and Shorts players)
            const start = Date.now();
            while (Date.now() - start < 2000) {
                pot = videoId ? extractPot(getTimedTextUrl(videoId) || '') : null;
                if (pot) break;
                await new Promise(r => setTimeout(r, 100));
            }

            // Restore the user's original caption state.
            if (!wasOn) ccBtn.click();
        }

        if (!pot) {
            const reason = !ccBtn ? t('notify.noTokenNoButton')
                : unavailable ? t('notify.captionsUnavailable')
                : t('notify.noTokenNotIntercepted');
            console.warn('[Sub] PoToken not captured:', reason, 'CC button:', ccBtn, 'label:', ccLabel);
            notify(t('notify.noToken', { reason }));
        }
    }

    let fetchUrl = captionObj.url;
    if (fetchUrl.includes('fmt=')) {
        fetchUrl = fetchUrl.replace(/fmt=[^&]+/, 'fmt=json3');
    } else {
        fetchUrl += '&fmt=json3';
    }

    if (fetchUrl.includes('pot=')) {
        fetchUrl = fetchUrl.replace(/pot=[^&]+/, `pot=${pot}`);
    } else if (pot) {
        fetchUrl += `&pot=${pot}`;
    }

    if (!fetchUrl.includes('fromExt=')) fetchUrl += '&fromExt=true';
    if (!fetchUrl.includes('c=WEB')) fetchUrl += '&c=WEB';

    if (pot) {
        logLine('Appended PoToken to URL: ' + pot.substring(0, 10) + '...');
    } else {
        console.warn('[Sub] PoToken still not found. Fetching baseUrl (may be empty).');
    }

    logLine('Fetching URL: ' + fetchUrl);

    // Resolve instead of reject on failure: the caller always has to reset the button.
    const fetchCaptionText = (url, method = 'GET', body = null) => new Promise((resolve) => {
        GM_xmlhttpRequest({
            method: method,
            url: url,
            ...(typeof body === 'string' && body ? { data: body } : {}),
            headers: {
                "Referer": "https://www.youtube.com/",
                "Origin": "https://www.youtube.com"
            },
            onload: (response) => resolve({ status: response.status, text: response.responseText || '' }),
            onerror: (err) => {
                console.error('[Sub] Network error:', err);
                resolve({ status: 0, text: '' });
            }
        });
    });

    let result = await fetchCaptionText(fetchUrl);
    debug(`Response: ${result.status}, length ${result.text.length}`);

    // Empty 200 with a valid signed baseUrl+pot usually means the request
    // differs from what the player itself asks for. Retry exactly like the
    // player (same URL, method and body) to tell a script bug from an empty source.
    if (result.status === 200 && !result.text.trim() && playerRequest) {
        logLine('Empty body. Retrying exactly like the player: ' + playerRequest.method + ' ' + playerRequest.url);
        result = await fetchCaptionText(playerRequest.url, playerRequest.method, playerRequest.body);
        debug(`Retry like the player: ${result.status}, length ${result.text.length}`);
    }

    if (result.status === 429) {
        rateLimitedUntil = Date.now() + 60_000;
        notify(t('notify.rateLimited', { seconds: 60 }));
        resetBtn();
        return;
    }

    if (result.status === 200) {
        if (!result.text.trim()) {
            notify(t('notify.empty'));
            resetBtn();
            return;
        }

        let type = 'xml';
        if (result.text.trim().startsWith('WEBVTT')) type = 'vtt';
        else if (result.text.trim().startsWith('{')) type = 'json';

        // Only native tracks have timings to filter; VOT captions are handled above.
        const segments = config.sbEnabled ? await fetchSegments(videoId) : [];
        finishDownload(result.text, type, segments);
    } else {
        notify(t('notify.httpError', { status: result.status }));
        resetBtn();
    }
}
