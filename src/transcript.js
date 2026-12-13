import { getTranscriptRequest } from './intercept.js';
import { logLine } from './diagnostics.js';

// Fallback for when /api/timedtext answers with an empty body (Firefox).
// The transcript panel uses an InnerTube endpoint instead, so we replay it.

// Walk any JSON shape: YouTube moves the payload around between player versions,
// but the segment objects themselves stay the same.
const collectSegments = (node, out = []) => {
    if (!node || typeof node !== 'object') return out;
    if (node.transcriptSegmentRenderer) out.push(node.transcriptSegmentRenderer);
    for (const value of Object.values(node)) collectSegments(value, out);
    return out;
};

const findParams = (root) => {
    if (!root || typeof root !== 'object') return null;
    if (root.getTranscriptEndpoint?.params) return root.getTranscriptEndpoint.params;
    for (const value of Object.values(root)) {
        const found = findParams(value);
        if (found) return found;
    }
    return null;
};

// Pull one inline JSON object out of an HTML document (ytInitialData = {...};).
// String-aware brace matching, because a regex breaks on braces inside captions.
export const extractJsonFromHtml = (html, marker) => {
    const markerIndex = html.indexOf(marker);
    if (markerIndex === -1) return null;
    const start = html.indexOf('{', markerIndex);
    if (start === -1) return null;

    let depth = 0;
    let inString = false;
    let escaped = false;
    for (let i = start; i < html.length; i++) {
        const char = html[i];
        if (inString) {
            if (escaped) escaped = false;
            else if (char === '\\') escaped = true;
            else if (char === '"') inString = false;
        } else if (char === '"') {
            inString = true;
        } else if (char === '{') {
            depth++;
        } else if (char === '}') {
            depth--;
            if (depth === 0) {
                try {
                    return JSON.parse(html.slice(start, i + 1));
                } catch {
                    return null;
                }
            }
        }
    }
    return null;
};

const fetchWatchPage = (videoId) => new Promise((resolve) => {
    GM_xmlhttpRequest({
        method: 'GET',
        url: `https://www.youtube.com/watch?v=${videoId}`,
        headers: { 'Accept-Language': 'en' },
        onload: (response) => resolve(response.responseText || ''),
        onerror: () => resolve('')
    });
});

const buildRequest = async (videoId) => {
    // Best source: the request YouTube itself made when the panel was opened.
    const captured = getTranscriptRequest();
    if (captured?.body) return captured;

    // Else read the params from the watch page HTML - the sandbox does not
    // expose the page's ytInitialData, but the same data arrives over HTTP.
    const html = await fetchWatchPage(videoId);
    const params = findParams(extractJsonFromHtml(html, 'ytInitialData'));
    // Reuse YouTube's own client context (visitorData, clientVersion, hl, gl ...);
    // a hand-built minimal context is rejected with HTTP 400.
    const context = extractJsonFromHtml(html, 'INNERTUBE_CONTEXT');
    if (!params || !context) {
        logLine(`Transcript fallback: no params (html ${html.length} bytes, params ${params ? 'yes' : 'no'}, context ${context ? 'yes' : 'no'})`);
        return null;
    }
    const visitorData = context?.client?.visitorData;
    return {
        url: 'https://www.youtube.com/youtubei/v1/get_transcript',
        method: 'POST',
        body: JSON.stringify({ context, params }),
        headers: {
            'Content-Type': 'application/json',
            ...(visitorData ? { 'X-Goog-Visitor-Id': visitorData } : {})
        }
    };
};

export async function fetchTranscriptLines(videoId) {
    const request = await buildRequest(videoId);
    if (!request) return [];

    const response = await new Promise((resolve) => {
        GM_xmlhttpRequest({
            method: request.method,
            url: request.url,
            data: request.body,
            headers: request.headers || { 'Content-Type': 'application/json' },
            onload: (result) => resolve({ status: result.status, text: result.responseText || '' }),
            onerror: () => resolve({ status: 0, text: '' })
        });
    });
    logLine(`Transcript fallback: HTTP ${response.status}, ${response.text.length} bytes`);

    try {
        const data = JSON.parse(response.text);
        const lines = collectSegments(data)
            .map(segment => ({
                start: Number(segment.startMs) / 1000,
                dur: Math.max(0, (Number(segment.endMs) - Number(segment.startMs)) / 1000),
                text: (segment.snippet?.runs || []).map(run => run.text).join('').trim()
            }))
            .filter(line => line.text);
        if (lines.length === 0) {
            const error = data.error ? `error ${data.error.code}: ${data.error.message}` : `keys ${Object.keys(data).join(',')}`;
            logLine('Transcript fallback: no segments, ' + error);
        }
        logLine(`Transcript fallback: ${lines.length} lines`);
        return lines;
    } catch {
        logLine('Transcript fallback: unparseable response');
        return [];
    }
}
