import test from 'node:test';
import assert from 'node:assert/strict';
import { parseJSON3, parseVTT, cleanToTXT, formatTimeSRT, linesToTXT, linesToSRT, stripAnnotations, applyRegexFilter } from '../src/parsers.js';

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

test('parseVTT turns cues into timed lines and drops the header', () => {
    const vtt = [
        'WEBVTT',
        '',
        '00:00:01.000 --> 00:00:03.500',
        '<c>Hello</c> world',
        '',
        '01:02:03.000 --> 01:02:04.000 align:start',
        'Second',
        ''
    ].join('\n');
    assert.deepEqual(parseVTT(vtt), [
        { start: 1, dur: 2.5, text: 'Hello world' },
        { start: 3723, dur: 1, text: 'Second' }
    ]);
});

test('line composers produce TXT and SRT', () => {
    const lines = [
        { start: 0, dur: 2, text: 'Hello' },
        { start: 2, dur: 1.5, text: 'world' }
    ];
    assert.equal(linesToTXT(lines), 'Hello\nworld');
    assert.equal(linesToSRT(lines), '1\n00:00:00,000 --> 00:00:02,000\nHello\n\n2\n00:00:02,000 --> 00:00:03,500\nworld');
});

test('stripAnnotations removes bracketed sounds and music notes', () => {
    assert.equal(stripAnnotations('[музыка]'), '');
    assert.equal(stripAnnotations('(аплодисменты) Hello'), 'Hello');
    assert.equal(stripAnnotations('Hello [door creaks] world'), 'Hello world');
    assert.equal(stripAnnotations('{static} Hello (laughs)'), 'Hello');
    assert.equal(stripAnnotations('♪ music ♪'), '');
    assert.equal(stripAnnotations('♪ la la ♪ Hello'), 'Hello');
});

test('stripAnnotations handles nesting and leaves unbalanced brackets alone', () => {
    assert.equal(stripAnnotations('((a) b)'), '');
    assert.equal(stripAnnotations('[music (soft)]'), '');
    assert.equal(stripAnnotations('[unclosed Hello'), '[unclosed Hello');
    assert.equal(stripAnnotations('Hello) world'), 'Hello) world');
    // A bracket never reaches into the next line: lines are cleaned one by one.
    assert.equal(stripAnnotations('(open at the end'), '(open at the end');
});

test('applyRegexFilter removes matches or whole lines', () => {
    assert.equal(applyRegexFilter('Hello um world', '\\bum\\s*', 'match'), 'Hello world');
    assert.equal(applyRegexFilter('Hello world', 'world', 'match'), 'Hello ');
    assert.equal(applyRegexFilter('Subscribe now!', '^Subscribe', 'line'), '');
    assert.equal(applyRegexFilter('Hello world', '^Subscribe', 'line'), 'Hello world');
    // An invalid pattern is ignored instead of throwing mid-download.
    assert.equal(applyRegexFilter('Hello', '([', 'match'), 'Hello');
    // An empty pattern changes nothing.
    assert.equal(applyRegexFilter('Hello', '', 'match'), 'Hello');
    // Every match is replaced, not just the first one.
    assert.equal(applyRegexFilter('a a a', 'a', 'match'), '  ');
});
