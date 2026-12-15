import test from 'node:test';
import assert from 'node:assert/strict';
import en from '../src/locales/en.js';
import ru from '../src/locales/ru.js';
import es from '../src/locales/es.js';
import pt from '../src/locales/pt.js';
import hi from '../src/locales/hi.js';
import id from '../src/locales/id.js';
import de from '../src/locales/de.js';
import fr from '../src/locales/fr.js';

const locales = { en, ru, es, pt, hi, id, de, fr };

// en is the source language: a key added there must be added everywhere,
// otherwise the fallback silently hides the gap.
test('every locale has exactly the same keys as en', () => {
    const reference = Object.keys(en).sort();
    for (const [code, dict] of Object.entries(locales)) {
        assert.deepEqual(Object.keys(dict).sort(), reference, `${code} keys differ from en`);
    }
});
