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

export function parseXML(xmlText) {
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlText, "text/xml");
    const texts = xmlDoc.getElementsByTagName("text");
    let srt = "";
    let txt = "";
    for (let i = 0; i < texts.length; i++) {
        const start = parseFloat(texts[i].getAttribute("start"));
        const dur = parseFloat(texts[i].getAttribute("dur"));
        const content = texts[i].textContent.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
        if (!content.trim()) continue;
        srt += `${i + 1}\n${formatTimeSRT(start)} --> ${formatTimeSRT(start + dur)}\n${content}\n\n`;
        txt += `${content}\n`;
    }
    return { srt, txt };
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
