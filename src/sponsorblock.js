import { config } from './settings.js';
import { logLine } from './diagnostics.js';

// Segments are cached per video and category selection: the same video with a
// different selection needs a different server-side filter.
const cache = new Map();

const sha256Hex = async (text) => {
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, '0')).join('');
};

// SponsorBlock matches by the first characters of the SHA-256 of the video ID,
// so the server never learns which video is being watched.
export async function fetchSegments(videoId) {
    const categories = config.sbCategories;
    if (!videoId || categories.length === 0) return [];

    const cacheKey = `${videoId}|${categories.join(',')}`;
    if (cache.has(cacheKey)) return cache.get(cacheKey);

    const prefix = (await sha256Hex(videoId)).slice(0, 4);
    const params = new URLSearchParams({
        categories: JSON.stringify(categories),
        actionTypes: JSON.stringify(['skip', 'mute'])
    });
    const url = `https://sponsor.ajay.app/api/skipSegments/${prefix}?${params}`;

    const segments = await new Promise((resolve) => {
        GM_xmlhttpRequest({
            method: 'GET',
            url,
            onload: (response) => {
                try {
                    const videos = JSON.parse(response.responseText || '[]');
                    const own = videos.filter(video => video.videoID === videoId);
                    resolve(own.flatMap(video => video.segments.map(segment => ({
                        category: segment.category,
                        start: segment.segment[0],
                        end: segment.segment[1]
                    }))));
                } catch {
                    resolve([]);
                }
            },
            onerror: () => resolve([])
        });
    });

    cache.set(cacheKey, segments);
    logLine(`SponsorBlock: ${segments.length} segments for ${videoId} (${categories.join(',')})`);
    return segments;
}

// A caption line without a duration is a point in time, not an interval.
export const overlapsSegment = (line, segment) => line.dur
    ? line.start < segment.end && (line.start + line.dur) > segment.start
    : line.start >= segment.start && line.start <= segment.end;

export const filterLines = (lines, segments) => segments.length === 0
    ? lines
    : lines.filter(line => !segments.some(segment => overlapsSegment(line, segment)));
