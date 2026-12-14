# Contributing

Thanks for helping. This is a small Tampermonkey userscript, so the process is short.

## Setup

```bash
npm install
npm run watch   # rebuild on change, or: npm run build
```

The userscript is built from `src/` ES modules into one file in `dist/`. Never edit `dist/` by hand.

## Before opening a PR

```bash
npm test
npm run lint
npm run build
```

- Keep the change small and focused: one logical change per PR.
- Open the PR against `dev`, not `main`: `main` only receives verified, released code.
- Rebuild and commit `dist/` with your source change (`npm run build`) - CI fails if the committed bundle differs from `src/`.
- Code, comments and commit messages in English; commits follow Conventional Commits (`fix:`, `feat:`, `docs:` ...).
- A fixed bug gets a regression test when it can be reproduced in one.

## Reporting bugs

Use the issue template and include the `[Sub]` console log. The developer mode in the script settings shows the same diagnostics on the page.

## Conduct

Be respectful and constructive. Harassment or personal attacks are not welcome and will be removed.
