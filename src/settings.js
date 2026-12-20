// Categories SponsorBlock can mark as skippable ranges (poi_highlight and
// chapter are points/labels, not ranges, so they are left out).
export const SB_CATEGORIES = [
    'sponsor', 'selfpromo', 'exclusive_access', 'interaction', 'intro',
    'outro', 'preview', 'hook', 'filler', 'music_offtopic'
];

const DEFAULT_SB_CATEGORIES = ['sponsor', 'selfpromo', 'intro', 'outro'];

const readSbCategories = () => {
    try {
        const stored = JSON.parse(GM_getValue('sbCategories', 'null'));
        return Array.isArray(stored) ? stored : DEFAULT_SB_CATEGORIES;
    } catch {
        return DEFAULT_SB_CATEGORIES;
    }
};

import { normalizeFilters } from './filters.js';

// Every persistent key this script writes. Reset-all in the settings wipes them.
export const STORAGE_KEYS = [
    'subFormat', 'subPlacement', 'language', 'devMode', 'sbEnabled', 'sbCategories',
    'copyOnClick', 'multiSelect', 'cleanAnnotations', 'customFilter', 'customFilterMode', 'filters', 'regexFilters'
];

const readFilters = () => normalizeFilters(GM_getValue('filters', null), {
    cleanAnnotations: GM_getValue('cleanAnnotations', false),
    customFilter: GM_getValue('customFilter', ''),
    customFilterMode: GM_getValue('customFilterMode', 'match')
});

export const config = {
    format: GM_getValue('subFormat', 'txt'),
    placement: GM_getValue('subPlacement', 'likes'),
    devMode: GM_getValue('devMode', false),
    sbEnabled: GM_getValue('sbEnabled', false),
    sbCategories: readSbCategories(),
    copyOnClick: GM_getValue('copyOnClick', false),
    regexFilters: GM_getValue('regexFilters', false),
    multiSelect: GM_getValue('multiSelect', false),
    filters: readFilters(),
    expanded: false
};

export function saveFormat(value) {
    config.format = value;
    GM_setValue('subFormat', value);
}

export function savePlacement(value) {
    config.placement = value;
    GM_setValue('subPlacement', value);
}

export function saveDevMode(value) {
    config.devMode = value;
    GM_setValue('devMode', value);
}

export function saveSbEnabled(value) {
    config.sbEnabled = value;
    GM_setValue('sbEnabled', value);
}

export function saveSbCategories(list) {
    config.sbCategories = list;
    GM_setValue('sbCategories', JSON.stringify(list));
}

export function saveCopyOnClick(value) {
    config.copyOnClick = value;
    GM_setValue('copyOnClick', value);
}

export function saveFilters(list) {
    config.filters = list;
    GM_setValue('filters', JSON.stringify(list));
}

export function saveRegexFilters(value) {
    config.regexFilters = value;
    GM_setValue('regexFilters', value);
}

export function resetSettings() {
    for (const key of STORAGE_KEYS) GM_deleteValue(key);
}

export function saveMultiSelect(value) {
    config.multiSelect = value;
    GM_setValue('multiSelect', value);
}
