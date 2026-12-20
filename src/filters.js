import { stripAnnotations, applyRegexFilter } from './parsers.js';

// The filter list is one stored array. The annotations entry is a built-in
// (bracket/♪ parsing, not a regex), every other entry is a user regex.
export const ANNOTATIONS_ID = 'annotations';

export const defaultFilters = () => [{ id: ANNOTATIONS_ID, kind: 'annotations', enabled: false }];

// Accepts a stored array (or its JSON string). Anything unusable is dropped;
// on the first run after the upgrade the old single-filter keys are folded in.
export function normalizeFilters(raw, legacy = {}) {
    let list = raw;
    if (typeof list === 'string') {
        try {
            list = JSON.parse(list);
        } catch {
            list = null;
        }
    }
    if (!Array.isArray(list)) {
        const migrated = defaultFilters();
        migrated[0].enabled = !!legacy.cleanAnnotations;
        if (legacy.customFilter) {
            migrated.push({
                id: 'f1',
                kind: 'regex',
                pattern: String(legacy.customFilter),
                mode: legacy.customFilterMode === 'line' ? 'line' : 'match',
                enabled: true
            });
        }
        return migrated;
    }
    const ids = new Set();
    let hasAnnotations = false;
    return list
        .filter(entry => entry && typeof entry === 'object')
        .map(entry => ({
            id: String(entry.id || ''),
            kind: entry.kind === 'annotations' ? 'annotations' : 'regex',
            pattern: entry.kind === 'annotations' ? undefined : String(entry.pattern || ''),
            mode: entry.mode === 'line' ? 'line' : 'match',
            enabled: !!entry.enabled
        }))
        .filter(entry => {
            if (!entry.id || ids.has(entry.id)) return false;
            if (entry.kind === 'annotations') {
                if (hasAnnotations) return false;
                hasAnnotations = true;
            }
            ids.add(entry.id);
            return true;
        });
}

export const nextFilterId = (list) => {
    const max = list.reduce((acc, entry) => {
        const match = /^f(\d+)$/.exec(entry.id);
        return match ? Math.max(acc, Number(match[1])) : acc;
    }, 0);
    return 'f' + (max + 1);
};

export const filtersActive = (filters, regexEnabled = true) =>
    filters.some(entry => entry.enabled && (entry.kind === 'annotations' || regexEnabled));

// Enabled filters run in list order: annotations first if they are on top.
// regexEnabled is the card's master switch for user filters; annotations
// have their own toggle.
export function applyFilters(text, filters, regexEnabled = true) {
    let result = text;
    for (const entry of filters) {
        if (!entry.enabled) continue;
        if (entry.kind === 'regex' && !regexEnabled) continue;
        result = entry.kind === 'annotations'
            ? stripAnnotations(result)
            : applyRegexFilter(result, entry.pattern, entry.mode);
    }
    return result;
}
