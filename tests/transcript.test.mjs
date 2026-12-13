import test from 'node:test';
import assert from 'node:assert/strict';

// The module graph reads Tampermonkey storage at import time.
globalThis.GM_getValue = (key, fallback) => fallback;

const { extractJsonFromHtml } = await import('../src/transcript.js');

test('extracts ytInitialData and ignores braces inside strings', () => {
    const html = '<script>var ytInitialData = {"a":{"b":"x}y{"},"c":[1,2]};</script><script>var other = {"z":1};</script>';
    assert.deepEqual(extractJsonFromHtml(html, 'ytInitialData'), { a: { b: 'x}y{' }, c: [1, 2] });
});

test('returns null when the marker is missing', () => {
    assert.equal(extractJsonFromHtml('<html></html>', 'ytInitialData'), null);
});

test('returns null on broken JSON instead of throwing', () => {
    assert.equal(extractJsonFromHtml('var ytInitialData = {"a": }', 'ytInitialData'), null);
});
