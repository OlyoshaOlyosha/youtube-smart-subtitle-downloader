// Ring buffer of the recent console lines, so a user can copy a bug report
// without opening the console. Tokens are masked before anything leaves the page.
import { config } from './settings.js';

const MAX_LINES = 30;
const buffer = [];

// Buffered always (invisible); printed only in developer mode, so normal users
// get a quiet console while a report still carries the details.
export const logLine = (msg) => {
    if (config.devMode) console.log('[Sub]', msg);
    buffer.push(String(msg));
    if (buffer.length > MAX_LINES) buffer.shift();
};

const sanitize = (text) => text
    .replace(/([?&]pot=)[^&\s]+/g, '$1***')
    .replace(/([?&]signature=)[^&\s]+/g, '$1***');

export const getDiagnostics = () => sanitize([
    `${GM_info.script.name} ${GM_info.script.version}`,
    `${GM_info.scriptHandler} ${GM_info.scriptHandlerVersion || ''}`.trim(),
    navigator.userAgent,
    `Page: ${location.href}`,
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
