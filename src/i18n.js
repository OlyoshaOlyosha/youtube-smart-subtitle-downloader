import en from './locales/en.js';
import ru from './locales/ru.js';
import es from './locales/es.js';
import pt from './locales/pt.js';
import hi from './locales/hi.js';
import id from './locales/id.js';
import de from './locales/de.js';
import fr from './locales/fr.js';

export const locales = { en, ru, es, pt, hi, id, de, fr };

// Native names, shown in the settings select instead of bare codes.
export const languageNames = {
    en: 'English',
    ru: 'Русский',
    es: 'Español',
    pt: 'Português (BR)',
    hi: 'हिन्दी',
    id: 'Bahasa Indonesia',
    de: 'Deutsch',
    fr: 'Français'
};

function detectLanguage() {
    const nav = (navigator.language || 'en').slice(0, 2).toLowerCase();
    return locales[nav] ? nav : 'en';
}

// A stored value can outlive a removed locale: fall back instead of showing nothing.
const storedLanguage = GM_getValue('language', '');
let language = locales[storedLanguage] ? storedLanguage : detectLanguage();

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
