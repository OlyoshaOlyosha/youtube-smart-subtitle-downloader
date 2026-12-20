import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeFilters, nextFilterId, filtersActive, applyFilters, defaultFilters } from '../src/filters.js';

test('normalizeFilters migrates the old single-filter settings', () => {
    const list = normalizeFilters(null, { cleanAnnotations: true, customFilter: 'um', customFilterMode: 'line' });
    assert.equal(list.length, 2);
    assert.deepEqual(list[0], { id: 'annotations', kind: 'annotations', enabled: true });
    assert.equal(list[1].kind, 'regex');
    assert.equal(list[1].pattern, 'um');
    assert.equal(list[1].mode, 'line');
    assert.equal(list[1].enabled, true);
});

test('normalizeFilters migrates defaults when nothing was stored', () => {
    assert.deepEqual(normalizeFilters(undefined, {}), defaultFilters());
});

test('normalizeFilters keeps a stored list and drops broken entries', () => {
    const stored = JSON.stringify([
        { id: 'annotations', kind: 'annotations', enabled: true },
        { id: 'annotations', kind: 'annotations', enabled: false },
        { id: 'f1', kind: 'regex', pattern: 'x', mode: 'drop', enabled: 1 },
        { id: '', kind: 'regex', pattern: 'y' },
        null
    ]);
    const list = normalizeFilters(stored, { cleanAnnotations: false, customFilter: 'ignored' });
    assert.equal(list.length, 2);
    assert.equal(list[0].id, 'annotations');
    assert.equal(list[1].id, 'f1');
    assert.equal(list[1].mode, 'match', 'an unknown mode falls back to match');
    assert.equal(list[1].enabled, true);
});

test('normalizeFilters treats invalid JSON as not stored', () => {
    const list = normalizeFilters('{not json', { customFilter: 'um' });
    assert.equal(list.length, 2);
    assert.equal(list[1].pattern, 'um');
});

test('normalizeFilters keeps an explicitly emptied list', () => {
    assert.deepEqual(normalizeFilters('[]', { customFilter: 'um' }), []);
});

test('nextFilterId skips ids already in use', () => {
    assert.equal(nextFilterId([]), 'f1');
    assert.equal(nextFilterId([{ id: 'annotations' }, { id: 'f1' }, { id: 'f7' }]), 'f8');
});

test('filtersActive is true only when some entry is enabled', () => {
    assert.equal(filtersActive([{ id: 'a', kind: 'annotations', enabled: false }]), false);
    assert.equal(filtersActive([{ id: 'a', kind: 'annotations', enabled: true }]), true);
});

test('applyFilters runs the enabled entries in list order', () => {
    const filters = [
        { id: 'annotations', kind: 'annotations', enabled: true },
        { id: 'f1', kind: 'regex', pattern: 'um', mode: 'match', enabled: true },
        { id: 'f2', kind: 'regex', pattern: 'skip', mode: 'line', enabled: false }
    ];
    assert.equal(applyFilters('Hello um [music] world', filters), 'Hello  world');
});

test('applyFilters drops lines with the line mode and skips disabled entries', () => {
    const filters = [{ id: 'f1', kind: 'regex', pattern: 'skip', mode: 'line', enabled: true }];
    assert.equal(applyFilters('keep me', filters), 'keep me');
    assert.equal(applyFilters('please skip this', filters), '');
});

test('applyFilters ignores an invalid pattern', () => {
    const filters = [{ id: 'f1', kind: 'regex', pattern: '([', mode: 'match', enabled: true }];
    assert.equal(applyFilters('unchanged', filters), 'unchanged');
});

test('the regex master switch gates user filters but not annotations', () => {
    const filters = [
        { id: 'annotations', kind: 'annotations', enabled: true },
        { id: 'f1', kind: 'regex', pattern: 'um', mode: 'match', enabled: true }
    ];
    assert.equal(applyFilters('Hello um [music]', filters, false), 'Hello um');
    assert.equal(applyFilters('Hello um [music]', filters, true), 'Hello ');
    assert.equal(filtersActive(filters, false), true, 'annotations still active');
    assert.equal(filtersActive([filters[1]], false), false, 'only regex, master off');
});
