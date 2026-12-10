export const config = {
    format: GM_getValue('subFormat', 'txt'),
    placement: GM_getValue('subPlacement', 'middle'),
    devMode: GM_getValue('devMode', false),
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
