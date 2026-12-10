import en from './locales/en.js';
import ru from './locales/ru.js';

export const locales = { en, ru };

function detectLanguage() {
    const nav = (navigator.language || 'en').slice(0, 2).toLowerCase();
    return locales[nav] ? nav : 'en';
}

let language = GM_getValue('language', '') || detectLanguage();

export const getLanguage = () => language;

export function setLanguage(value) {
    language = locales[value] ? value : 'en';
    GM_setValue('language', language);
}

// Missing key in a translation falls back to English, then to the key itself,
// so a half-translated locale never shows blanks.
export function t(key, vars) {
    const dict = locales[language] || en;
    let text = dict[key] ?? en[key] ?? key;
    if (vars) {
        for (const [name, value] of Object.entries(vars)) {
            text = text.split(`{${name}}`).join(String(value));
        }
    }
    return text;
}
