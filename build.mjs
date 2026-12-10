import { build } from 'esbuild';
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));
const header = readFileSync(new URL('./src/header.txt', import.meta.url), 'utf8')
    .replaceAll('{{version}}', pkg.version)
    .trimEnd();

const watch = process.argv.includes('--watch');

const result = await build({
    entryPoints: ['src/main.js'],
    bundle: true,
    format: 'iife',
    platform: 'browser',
    target: 'es2020',
    charset: 'utf8',
    legalComments: 'none',
    outfile: 'dist/youtube-smart-subtitle-downloader.user.js',
    banner: { js: header },
    logLevel: 'info',
    ...(watch ? { watch: {} } : {})
});

if (!watch && result.errors.length) process.exit(1);
