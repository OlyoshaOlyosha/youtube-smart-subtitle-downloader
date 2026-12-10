import test from 'node:test';
import assert from 'node:assert/strict';
import { parseJSON3, cleanToTXT, formatTimeSRT } from '../src/parsers.js';

test('parseJSON3 keeps segments with timing and strips line breaks', () => {
    const json3 = JSON.stringify({
        events: [
            { tStartMs: 0, dDurationMs: 2000, segs: [{ utf8: 'Hello' }] },
            { tStartMs: 2000, dDurationMs: 1500, segs: [{ utf8: 'world\n' }] },
            { tStartMs: 4000, segs: [] }
        ]
    });
    assert.deepEqual(parseJSON3(json3), [
        { start: 0, dur: 2, text: 'Hello' },
        { start: 2, dur: 1.5, text: 'world' }
    ]);
});

test('parseJSON3 returns [] on invalid JSON', () => {
    assert.deepEqual(parseJSON3('<not json>'), []);
});

test('cleanToTXT drops VTT cues and duplicates consecutive lines', () => {
    const vtt = [
        'WEBVTT',
        '',
        '1',
        '00:00:01.000 --> 00:00:02.000',
        '<v Speaker>Hello</v>',
        '',
        '00:00:02.000 --> 00:00:03.000',
        'Hello',
        ''
    ].join('\n');
    assert.equal(cleanToTXT(vtt, 'vtt'), 'Hello');
});

test('formatTimeSRT formats hours, minutes, seconds and milliseconds', () => {
    assert.equal(formatTimeSRT(3661.5), '01:01:01,500');
    assert.equal(formatTimeSRT(0), '00:00:00,000');
});
