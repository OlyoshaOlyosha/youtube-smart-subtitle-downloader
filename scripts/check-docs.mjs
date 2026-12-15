// Keeps the README translations honest: every UI language has a README, every
// switcher lists the same languages in the same order as src/i18n.js, and every
// switcher link points at a file that exists.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const i18n = readFileSync(join(root, 'src/i18n.js'), 'utf8');

const localesBlock = i18n.match(/export const locales = \{([^}]+)\};/);
if (!localesBlock) {
    console.error('check-docs: cannot read the locales order from src/i18n.js');
    process.exit(1);
}
const codes = localesBlock[1].split(',').map(s => s.trim()).filter(Boolean);

const namesBlock = i18n.match(/export const languageNames = \{([^}]+)\};/);
const names = {};
for (const line of (namesBlock?.[1] || '').split('\n')) {
    const m = line.match(/^\s*(\w+):\s*'([^']*)'/);
    if (m) names[m[1]] = m[2];
}

const readmePath = (code) => (code === 'en' ? 'README.md' : `docs/README.${code}.md`);
const expected = codes.map(c => names[c] || c);

const errors = [];
const switchers = {};

for (const code of codes) {
    const path = readmePath(code);
    if (!existsSync(join(root, path))) {
        errors.push(`missing README for "${code}": ${path}`);
        continue;
    }
    const text = readFileSync(join(root, path), 'utf8');
    const line = text.split('\n').find(l => l.includes('[English]'));
    if (!line) {
        errors.push(`${path}: no language switcher line`);
        continue;
    }
    const links = [...line.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)].map(m => ({ name: m[1], url: m[2] }));
    switchers[code] = links.map(l => l.name);
    for (const { name, url } of links) {
        const rel = url.includes('/blob/main/') ? url.split('/blob/main/')[1] : (url.endsWith('#readme') ? 'README.md' : null);
        if (!rel) {
            errors.push(`${path}: cannot resolve language link "${name}" -> ${url}`);
        } else if (!existsSync(join(root, rel))) {
            errors.push(`${path}: language link "${name}" points to a missing file: ${rel}`);
        }
    }
}

for (const code of codes) {
    const got = switchers[code];
    if (!got) continue;
    if (got.join('|') !== expected.join('|')) {
        errors.push(`${readmePath(code)}: switcher is [${got.join(', ')}], expected [${expected.join(', ')}] (same set and order)`);
    }
}

if (errors.length) {
    console.error(`check-docs: ${errors.length} problem(s)`);
    for (const e of errors) console.error('  - ' + e);
    process.exit(1);
}
console.log(`check-docs: ${codes.length} languages OK`);
