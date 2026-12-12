import test from 'node:test';
import assert from 'node:assert/strict';

// Browser/Tampermonkey globals the diagnostics module reads.
globalThis.GM_info = {
    script: { name: 'YouTube Smart Subtitle Downloader', version: '1.1.0' },
    scriptHandler: 'Tampermonkey',
    scriptHandlerVersion: '5.4.0'
};
globalThis.GM_getValue = (key, fallback) => fallback;
globalThis.location = { href: 'https://www.youtube.com/watch?v=abc' };

const { logLine, getDiagnostics } = await import('../src/diagnostics.js');

test('masks PoToken and signature values', () => {
    logLine('Fetching URL: https://www.youtube.com/api/timedtext?v=abc&pot=SECRET&signature=SIGVALUE&lang=ru');
    const out = getDiagnostics();

    assert.ok(!out.includes('SECRET'), 'PoToken value leaked');
    assert.ok(!out.includes('SIGVALUE'), 'signature value leaked');
    assert.ok(out.includes('pot=***'));
    assert.ok(out.includes('signature=***'));
    assert.ok(out.includes('lang=ru'), 'harmless parameters must stay');
    assert.ok(out.includes('1.1.0'), 'script version must be present');
});

test('keeps only the last 30 lines', () => {
    for (let i = 1; i <= 35; i++) logLine(`MARK${i}`);
    const out = getDiagnostics();

    assert.ok(!out.includes('MARK5'), 'oldest line should be dropped');
    assert.ok(out.includes('MARK6'));
    assert.ok(out.includes('MARK35'));
});
