export const config = {
    format: GM_getValue('subFormat', 'txt'),
    placement: GM_getValue('subPlacement', 'middle'),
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
