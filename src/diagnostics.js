// Ring buffer of the recent console lines, so a user can copy a bug report
// without opening the console. Tokens are masked before anything leaves the page.
import { config } from './settings.js';
import { state } from './state.js';

const MAX_LINES = 30;
const buffer = [];

const push = (msg) => {
    buffer.push(String(msg));
    if (buffer.length > MAX_LINES) buffer.shift();
};

// Buffered always (invisible); printed only in developer mode, so normal users
// get a quiet console while a report still carries the details.
export const logLine = (msg) => {
    if (config.devMode) console.log('[Sub]', msg);
    push(msg);
};

// Errors and warnings always reach the console, and the report buffer too -
// they are the most valuable part of a bug report.
export const logWarn = (msg) => {
    console.warn('[Sub]', msg);
    push('WARN ' + msg);
};

export const logError = (msg) => {
    console.error('[Sub]', msg);
    push('ERROR ' + msg);
};

const sanitize = (text) => text
    .replace(/([?&]pot=)[^&\s]+/g, '$1***')
    .replace(/([?&]signature=)[^&\s]+/g, '$1***');

// One compact line: which caption tracks the panel had (manual, auto, VOT).
const tracksLine = () => {
    const tracks = [
        ...state.votCaptions.map(caption => caption.shortName || 'VOT'),
        ...state.nativeCaptions.map(track => `${track.shortName}${track.isAuto ? ' (auto)' : ''}`)
    ];
    return `Captions: ${[...new Set(tracks)].join(', ') || 'none'}`;
};

export const getDiagnostics = () => sanitize([
    `${GM_info.script.name} ${GM_info.script.version}`,
    `${GM_info.scriptHandler} ${GM_info.scriptHandlerVersion || ''}`.trim(),
    navigator.userAgent,
    `Page: ${location.href}`,
    tracksLine(),
    '',
    ...buffer
].join('\n'));

export const copyDiagnostics = async () => {
    const text = getDiagnostics();
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch {
        const area = document.createElement('textarea');
        area.value = text;
        area.style.cssText = 'position: fixed; opacity: 0;';
        document.body.appendChild(area);
        area.select();
        const ok = document.execCommand('copy');
        area.remove();
        return ok;
    }
};
