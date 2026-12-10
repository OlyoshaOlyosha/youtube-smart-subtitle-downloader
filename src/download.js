import { config } from './settings.js';
import { t } from './i18n.js';
import { getTimedTextUrl, extractPot, getOriginalCreateObjectURL } from './intercept.js';
import { getCurrentVideoId } from './youtube.js';
import { parseJSON3, parseXML, cleanToTXT, formatTimeSRT } from './parsers.js';
import { showToast } from './toast.js';

const notify = (msg) => {
    showToast(msg);
    GM_notification({ text: msg, title: t('app.shortName'), timeout: 3000 });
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

export async function processAndDownload(captionObj, btnElement) {
    const originalText = btnElement.textContent;
    btnElement.textContent = '⏳';
    btnElement.disabled = true;

    const resetBtn = () => {
        btnElement.textContent = originalText;
        btnElement.disabled = false;
    };

    const finishDownload = (text, type) => {
        try {
            let finalText = "";
            const ext = config.format;

            if (type === 'xml') {
                const { srt, txt } = parseXML(text);
                if (!srt) throw new Error("Empty subtitles");
                finalText = config.format === 'txt' ? txt : srt;
            }
            else if (type === 'vtt') {
                finalText = config.format === 'txt' ? cleanToTXT(text, 'vtt') : text;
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

                    if (config.format === 'txt') {
                        finalText = parsed.map(p => p.text).join('\n');
                    } else {
                        finalText = parsed.map((p, i) => `${i + 1}\n${formatTimeSRT(p.start)} --> ${formatTimeSRT(p.start + p.dur)}\n${p.text}`).join('\n\n');
                    }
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

    const videoId = getCurrentVideoId();
    let pot = videoId ? extractPot(getTimedTextUrl(videoId) || '') : null;

    if (!pot) {
        console.log('[Sub] PoToken missing. Attempting to auto-enable subtitles to capture it...');
        const ccBtn = findCaptionsButton();
        let clicked = false;
        if (ccBtn && !captionsOn(ccBtn)) {
            ccBtn.click();
            clicked = true;
        }

        // Wait up to 2s for the token to be intercepted (works for both regular and Shorts players)
        const start = Date.now();
        while (Date.now() - start < 2000) {
            pot = videoId ? extractPot(getTimedTextUrl(videoId) || '') : null;
            if (pot) break;
            await new Promise(r => setTimeout(r, 100));
        }

        if (clicked && ccBtn) {
            ccBtn.click();
        }

        if (!pot) {
            const reason = !ccBtn ? t('notify.noTokenNoButton')
                : captionsOn(ccBtn) ? t('notify.noTokenNotIntercepted')
                : t('notify.noTokenEnableFailed');
            console.warn('[Sub] PoToken not captured:', reason, 'CC button:', ccBtn);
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
        console.log('[Sub] Appended PoToken to URL:', pot.substring(0, 10) + '...');
    } else {
        console.warn('[Sub] PoToken still not found. Fetching baseUrl (may be empty).');
    }

    console.log('[Sub] Fetching URL:', fetchUrl);

    // Resolve instead of reject on failure: the caller always has to reset the button.
    const fetchCaptionText = (url) => new Promise((resolve) => {
        GM_xmlhttpRequest({
            method: "GET",
            url: url,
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
    console.log('[Sub] Response status:', result.status, 'Length:', result.text.length);

    // Empty 200 with a valid signed baseUrl+pot usually means the request
    // differs from what the player itself asks for. Retry with the exact
    // intercepted player URL to tell a script bug from an empty source.
    const playerUrl = videoId ? getTimedTextUrl(videoId) : null;
    if (result.status === 200 && !result.text.trim() && playerUrl) {
        const retryUrl = playerUrl.includes('fmt=')
            ? playerUrl.replace(/fmt=[^&]+/, 'fmt=json3')
            : playerUrl + '&fmt=json3';
        console.log('[Sub] Empty body. Retrying with the player\'s own URL:', retryUrl);
        result = await fetchCaptionText(retryUrl);
        console.log('[Sub] Retry status:', result.status, 'Length:', result.text.length);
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

        finishDownload(result.text, type);
    } else {
        notify(t('notify.httpError', { status: result.status }));
        resetBtn();
    }
}
