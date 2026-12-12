import test from 'node:test';
import assert from 'node:assert/strict';

// settings.js reads Tampermonkey storage at import time.
globalThis.GM_getValue = (key, fallback) => fallback;

const { overlapsSegment, filterLines } = await import('../src/sponsorblock.js');

const segment = (start, end) => ({ start, end, category: 'sponsor' });

test('a line fully inside a segment overlaps', () => {
    assert.equal(overlapsSegment({ start: 12, dur: 3, text: 'x' }, segment(10, 20)), true);
});

test('partial overlaps on both edges count', () => {
    assert.equal(overlapsSegment({ start: 8, dur: 4, text: 'x' }, segment(10, 20)), true);
    assert.equal(overlapsSegment({ start: 18, dur: 4, text: 'x' }, segment(10, 20)), true);
});

test('a line ending exactly at the segment start does not overlap', () => {
    assert.equal(overlapsSegment({ start: 7, dur: 3, text: 'x' }, segment(10, 20)), false);
});

test('a line without duration is treated as a point in time', () => {
    assert.equal(overlapsSegment({ start: 15, dur: 0, text: 'x' }, segment(10, 20)), true);
    assert.equal(overlapsSegment({ start: 25, dur: 0, text: 'x' }, segment(10, 20)), false);
});

test('no segments keeps every line', () => {
    const lines = [{ start: 1, dur: 1, text: 'a' }];
    assert.equal(filterLines(lines, []), lines);
});

test('filterLines drops only the overlapping lines', () => {
    const lines = [
        { start: 1, dur: 2, text: 'keep' },
        { start: 11, dur: 2, text: 'drop' },
        { start: 30, dur: 2, text: 'keep2' }
    ];
    assert.deepEqual(filterLines(lines, [segment(10, 20)]).map(line => line.text), ['keep', 'keep2']);
});
