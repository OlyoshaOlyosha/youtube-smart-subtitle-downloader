import { config } from './settings.js';
import { t } from './i18n.js';
import { getTimedTextUrl, getTimedTextRequest, getTimedTextVideoIds, extractPot, getOriginalCreateObjectURL } from './intercept.js';
import { getCurrentVideoId, getPlayerElement } from './youtube.js';
import { parseJSON3, parseXML, parseVTT, cleanToTXT, linesToTXT, linesToSRT, stripAnnotations, applyRegexFilter } from './parsers.js';
import { showToast } from './toast.js';
import { logLine, logWarn, logError } from './diagnostics.js';
import { fetchSegments, filterLines } from './sponsorblock.js';
import { fetchTranscriptLines } from './transcript.js';

const notify = (msg) => {
    showToast(msg);
    // The in-page toast is enough while the tab is visible; the system
    // notification only adds value in the background.
    if (document.hidden) GM_notification({ text: msg, title: t('app.shortName'), timeout: 3000 });
};

// Always logged; mirrored on the page when developer mode is on, once per message.
const devShown = new Map();
const debug = (msg) => {
    logLine(msg);
    if (!config.devMode) return;
    const videoId = getCurrentVideoId() || '';
    const shown = devShown.get(videoId) || new Set();
    if (shown.has(msg)) return;
    shown.add(msg);
    devShown.set(videoId, shown);
    showToast('[dev] ' + msg);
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

// Copy the text to the clipboard. GM_setClipboard is synchronous and works
// without a user gesture, which matters because the fetch happens first;
// navigator.clipboard is the fallback when the grant is missing.
export const copyToClipboard = async (text) => {
    try {
        if (typeof GM_setClipboard === 'function') {
            GM_setClipboard(text, 'text');
            return true;
        }
        await navigator.clipboard.writeText(text);
        return true;
    } catch (e) {
        logError('Clipboard: ' + e.message);
        return false;
    }
};

// With the annotation cleanup on, bracketed sounds are stripped per line and
// lines that become empty are dropped (an SRT block with no text is invalid).
// The custom regex filter runs after it, on the same per-line text.
const cleaningActive = () => config.cleanAnnotations || config.customFilter;
const cleanLine = (text) => {
    let result = config.cleanAnnotations ? stripAnnotations(text) : text;
    if (config.customFilter) result = applyRegexFilter(result, config.customFilter, config.customFilterMode);
    return result.trim();
};
const cleanLines = (lines) => cleaningActive()
    ? lines.map(line => ({ ...line, text: cleanLine(line.text) })).filter(line => line.text)
    : lines;
const cleanText = (text) => cleaningActive()
    ? text.split('\n').map(cleanLine).filter(Boolean).join('\n')
    : text;

// Turn a raw caption response into the final TXT/SRT text. Shared by the
// download and copy actions so both always produce exactly the same output.
export function buildCaptionText(captionObj, text, type, segments = []) {
    if (type === 'xml') {
        const kept = cleanLines(filterLines(parseXML(text), segments));
        if (kept.length === 0) throw new Error("Empty subtitles");
        return config.format === 'txt' ? linesToTXT(kept) : linesToSRT(kept);
    }
    if (type === 'vtt') {
        if (segments.length) {
            const kept = cleanLines(filterLines(parseVTT(text), segments));
            if (kept.length === 0) throw new Error("Empty subtitles");
            return config.format === 'txt' ? linesToTXT(kept) : linesToSRT(kept);
        }
        const plain = config.format === 'txt' ? cleanToTXT(text, 'vtt') : text;
        return cleanText(plain);
    }
    if (type === 'json') {
        if (typeof captionObj.data === 'object' && captionObj.data.subtitles) {
            // VOT format
            const parsed = captionObj.data.subtitles
                .map(p => ({ text: cleaningActive() ? cleanLine(p.text) : p.text }))
                .filter(p => p.text);
            if (config.format === 'txt') return parsed.map(p => p.text).join('\n');
            return parsed.map((p, i) => `${i + 1}\n00:00:00,000 --> 00:00:05,000\n${p.text}`).join('\n\n');
        }
        // YouTube JSON3 format
        const parsed = parseJSON3(text);
        if (parsed.length === 0) throw new Error("Empty subtitles");
        const kept = cleanLines(filterLines(parsed, segments));
        if (kept.length === 0) throw new Error("Empty subtitles");
        return config.format === 'txt' ? linesToTXT(kept) : linesToSRT(kept);
    }
    return cleanText(text);
}

export async function processAndDownload(captionObj, btnElement, collect = null) {
    const originalText = btnElement.textContent;
    btnElement.textContent = '⏳';
    btnElement.disabled = true;

    const resetBtn = () => {
        btnElement.textContent = originalText;
        btnElement.disabled = false;
    };

    const finishDownload = (text, type, segments = []) => {
        try {
            const finalText = buildCaptionText(captionObj, text, type, segments);
            const ext = config.format;
            const langLabel = captionObj.shortName || 'unknown';

            // A multi-select run collects the texts and delivers them once.
            if (collect) {
                collect.push({ lang: langLabel, text: finalText });
                return;
            }

            if (config.copyOnClick) {
                copyToClipboard(finalText).then(ok => notify(t(ok ? 'notify.copiedSubs' : 'notify.copySubsFailed')));
                return;
            }

            const blob = new Blob([finalText], { type: 'text/plain;charset=utf-8' });
            // Use the original createObjectURL so the VOT interceptor does not
            // re-read our own download blob as a caption source.
            const url = getOriginalCreateObjectURL().call(URL, blob);

            const videoTitle = document.title.replace(' - YouTube', '').trim();
            const safeTitle = videoTitle.replace(/[\\/:*?"<>|]/g, '_');

            const a = document.createElement('a');
            a.href = url;
            a.download = `${safeTitle} - ${langLabel}.${ext}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            setTimeout(() => URL.revokeObjectURL(url), 2000);

            notify(t('notify.saved', { ext }));
        } catch (e) {
            logError('File processing: ' + e.message);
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
    let capturedRequest = playerRequest;
    debug(`Video: ${videoId}, timedtext ids: ${getTimedTextVideoIds().join(', ') || 'none'}, pot: ${pot ? pot.substring(0, 10) + '...' : 'none'}, player method: ${playerRequest ? playerRequest.method : 'none'}`);

    // Ask the player for the clicked track: its own request then carries the
    // matching PoToken, and we can replay that exact request later.
    const player = getPlayerElement();
    const hasLang = (url, code) => new RegExp(`[?&]lang=${code}(&|$)`).test(url);
    let previousTrack;
    try {
        previousTrack = player?.getOption?.('captions', 'track') || null;
    } catch {
        previousTrack = null;
    }
    if (player?.setOption && captionObj.langCode) {
        try {
            player.setOption('captions', 'track', {
                languageCode: captionObj.langCode,
                kind: captionObj.isAuto ? 'asr' : ''
            });
            const start = Date.now();
            while (Date.now() - start < 1500) {
                const request = videoId ? getTimedTextRequest(videoId) : null;
                if (request && hasLang(request.url, captionObj.langCode)) {
                    capturedRequest = request;
                    pot = extractPot(request.url);
                    break;
                }
                await new Promise(r => setTimeout(r, 50));
            }
        } catch (e) {
            logLine('Track switch failed: ' + e.message);
        } finally {
            // Put the player back the way the user had it.
            try {
                player.setOption('captions', 'track', previousTrack?.languageCode ? previousTrack : {});
                // setOption with an empty track can mean "default track". If captions
                // were off before, make sure they are off again.
                if (!previousTrack?.languageCode) {
                    const ccButton = findCaptionsButton();
                    if (ccButton && captionsOn(ccButton)) ccButton.click();
                }
            } catch (e) {
                logLine('Track restore failed: ' + e.message);
            }
        }
    }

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
            logWarn(`PoToken not captured: ${reason} (CC button: ${ccBtn ? 'found' : 'missing'}, label: ${ccLabel})`);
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
        logWarn('PoToken still not found. Fetching baseUrl (may be empty).');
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
                logError('Network error: ' + (err?.error || err));
                resolve({ status: 0, text: '' });
            }
        });
    });

    let result = await fetchCaptionText(fetchUrl);
    debug(`Response: ${result.status}, length ${result.text.length}`);

    // Empty 200 with a valid signed baseUrl+pot usually means the request
    // differs from what the player itself asks for. Retry exactly like the
    // player (same URL, method and body) to tell a script bug from an empty source.
    // Re-read the intercepted request: it may have appeared only after captions
    // were auto-enabled above, so the one captured at the start can be stale.
    const currentPlayerRequest = capturedRequest || (videoId ? getTimedTextRequest(videoId) : null);
    if (result.status === 200 && !result.text.trim() && currentPlayerRequest) {
        logLine('Empty body. Retrying exactly like the player: ' + currentPlayerRequest.method + ' ' + currentPlayerRequest.url);
        result = await fetchCaptionText(currentPlayerRequest.url, currentPlayerRequest.method, currentPlayerRequest.body);
        debug(`Retry like the player: ${result.status}, length ${result.text.length}`);
    }

    // Firefox can answer json3 with an empty body even for the player's own URL.
    // Try the other caption formats before giving up.
    if (result.status === 200 && !result.text.trim()) {
        for (const fmt of ['srv3', 'vtt']) {
            const alternative = fetchUrl.replace('fmt=json3', `fmt=${fmt}`);
            const attempt = await fetchCaptionText(alternative);
            logLine(`Trying fmt=${fmt}: ${attempt.status}, length ${attempt.text.length}`);
            if (attempt.status === 200 && attempt.text.trim()) {
                result = attempt;
                break;
            }
        }
    }

    if (result.status === 429) {
        rateLimitedUntil = Date.now() + 60_000;
        notify(t('notify.rateLimited', { seconds: 60 }));
        resetBtn();
        return;
    }

    if (result.status === 200) {
        if (!result.text.trim()) {
            // timedtext answered empty (Firefox): try the transcript panel's endpoint.
            const lines = await fetchTranscriptLines(videoId);
            if (lines.length) {
                finishDownload(config.format === 'txt' ? linesToTXT(lines) : linesToSRT(lines), 'plain');
                return;
            }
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
