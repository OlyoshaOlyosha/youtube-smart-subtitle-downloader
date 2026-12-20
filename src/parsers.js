export function parseJSON3(text) {
    try {
        const data = JSON.parse(text);
        const events = data.events || [];
        const lines = [];
        events.forEach(e => {
            if (e.segs) {
                const str = e.segs.map(s => s.utf8).join('').replace(/\n/g, ' ').trim();
                if (str) {
                    lines.push({ start: (e.tStartMs || 0) / 1000, dur: (e.dDurationMs || 0) / 1000, text: str });
                }
            }
        });
        return lines;
    } catch (err) {
        console.error('JSON3 parse error', err);
        return [];
    }
}

export function formatTimeSRT(seconds) {
    const date = new Date(seconds * 1000);
    const h = String(Math.floor(seconds / 3600)).padStart(2, '0');
    const m = String(date.getUTCMinutes()).padStart(2, '0');
    const s = String(date.getUTCSeconds()).padStart(2, '0');
    const ms = String(date.getUTCMilliseconds()).padStart(3, '0');
    return `${h}:${m}:${s},${ms}`;
}

const parseTimestamp = (value) => {
    const parts = value.split(':').map(parseFloat);
    while (parts.length < 3) parts.unshift(0);
    const [h, m, s] = parts;
    return h * 3600 + m * 60 + s;
};

// Every parser returns the same shape - { start, dur, text } in seconds - so
// SponsorBlock filtering works on any caption format.
export function parseXML(xmlText) {
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlText, "text/xml");
    const texts = xmlDoc.getElementsByTagName("text");
    const lines = [];
    for (let i = 0; i < texts.length; i++) {
        const start = parseFloat(texts[i].getAttribute("start"));
        const dur = parseFloat(texts[i].getAttribute("dur")) || 0;
        const content = texts[i].textContent.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
        if (!content.trim()) continue;
        lines.push({ start, dur, text: content });
    }
    return lines;
}

export function parseVTT(text) {
    const lines = [];
    const blocks = text.replace(/\r/g, '').split(/\n{2,}/);
    for (const block of blocks) {
        const rows = block.split('\n').filter(row => row.trim());
        const timeIndex = rows.findIndex(row => row.includes('-->'));
        if (timeIndex === -1) continue;
        const [from, to] = rows[timeIndex].split('-->').map(part => part.trim().split(/\s+/)[0]);
        const start = parseTimestamp(from);
        const end = parseTimestamp(to);
        const content = rows.slice(timeIndex + 1).join(' ').replace(/<[^>]+>/g, '').trim();
        if (content) lines.push({ start, dur: Math.max(0, end - start), text: content });
    }
    return lines;
}

export const linesToTXT = (lines) => lines.map(line => line.text).join('\n');

export const linesToSRT = (lines) => lines
    .map((line, i) => `${i + 1}\n${formatTimeSRT(line.start)} --> ${formatTimeSRT(line.start + line.dur)}\n${line.text}`)
    .join('\n\n');

// Remove non-speech annotations like [музыка], (applause), {static}, ♪ music ♪.
// Pairs are matched innermost-first within ONE line, so an unbalanced or
// cross-line bracket is left untouched instead of swallowing real dialogue.
export function stripAnnotations(text) {
    let result = text;
    let previous;
    do {
        previous = result;
        result = result.replace(/\([^()]*\)|\[[^[\]]*\]|\{[^{}]*\}/g, '');
        result = result.replace(/♪[^♪]*♪/g, '');
    } while (result !== previous);
    return result.replace(/\s+/g, ' ').trim();
}

export function applyRegexFilter(text, pattern, mode = 'match') {
    if (!pattern) return text;
    try {
        if (mode === 'line') return new RegExp(pattern).test(text) ? '' : text;
        return text.replace(new RegExp(pattern, 'g'), '');
    } catch {
        // An invalid pattern is ignored rather than breaking the whole download.
        return text;
    }
}

export function cleanToTXT(text, type) {
    let rawLines = [];
    if (type === 'vtt' || type === 'srt') {
        rawLines = text.split('\n').filter(line => {
            const t = line.trim();
            if (t === '') return false;
            if (/^\d+$/.test(t)) return false;
            if (/^\d{2}:\d{2}:\d{2}[,.]\d{3}\s*-->/.test(t)) return false;
            if (t.startsWith('WEBVTT')) return false;
            return true;
        });
    }

    const cleanLines = rawLines.map(line => line.replace(/<[^>]+>/g, '').trim()).filter(Boolean);
    const result = [];
    for (let i = 0; i < cleanLines.length; i++) {
        if (i === 0 || cleanLines[i] !== cleanLines[i - 1]) result.push(cleanLines[i]);
    }
    return result.join('\n');
}
