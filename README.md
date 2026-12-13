# Pai Gow House Way Trainer

Source for https://paigowhouseway.com/. This is a static React/Vite application.
All card evaluation, question generation, timing and scoring run in the browser.
Building and hosting require no Lovable account, API key, backend or saved bundle.

## Build and test

Use Node.js 24 or newer and npm. Dependency versions are pinned in
`package-lock.json`.

```sh
npm ci
npm test
npm run build
npm run preview
```

The complete deployable website is in `dist/`. For development, use `npm run dev`.

## Netlify publication

Use the existing Netlify project **paigowhouseway**, which owns the custom domain.
Its current workflow is manual Netlify Drop: open **Deploys**, choose a folder,
and select `dist/` (the directory containing `index.html` and `assets/`). Do not
upload the source directory. Netlify publishes the uploaded version when ready.

`netlify.toml` also supplies the build command and output directory if this
project is later connected to GitHub for automatic builds. Headers and SPA
fallbacks are tracked in `public/` and copied during every build. Fingerprinted
assets avoid stale code after deployment.

## Where to make changes

- `src/Trainer.jsx`: training screens, cards, timer, scoring, review and rule tables.
- `src/lib/paigow/engine-core.js`: card evaluation, House Way rules and scenario generation.
- `src/lib/paigow/engine.ts`: exported TypeScript models and engine entry point.
- `src/styles.css` and `src/assets/`: visual styling and original card artwork.
- `tests/`: regression tests and migration checks against an archived production engine.

Accuracy retains 100 questions, at most five wrong answers, a 40-minute limit,
a 10-minute warning and mistake review. Speed retains the banker and six players
dealt from one deck, mixed outcomes, dealer correction and casino-style spreads.
Each Speed hand has at most six seconds, capped by the 35-second set deadline.
Timeouts automatically skip the hand and count as errors. All six splits and
win/tie/lose calls must be correct to pass. If the first five hands consume six
seconds each, the sixth hand has only five seconds. Delayed background-tab timers
do not extend these deadlines.
The November 12 suit-swap correction and updated Golden Rule are included.

## Source recovery record

The full Lovable export downloaded on November 12, 2026 matched the older source
at commit `aeec03c`; it did not contain all features already live on Netlify.
Historical source at `0a159ed` recovered the earlier Accuracy implementation.
To preserve the newer behavior completely, the verified production release
`routes-houseway-ce0a9ec611.js` was also recovered into editable JSX and named
engine modules. `MIGRATION.json` records the original export and production hashes.
The result is ordinary source that builds directly; no runtime depends on a
downloaded release or a patching step. Some recovered function locals still use
short names; public engine functions and trainer state/handlers have meaningful names.

Unused original starter components and configuration are preserved under
`archive/lovable-template/` and are excluded from the app build. Existing Git
history is retained. The original Lovable project has not been deleted or
disconnected.

The older `scripts/package-netlify-hotfix.mjs` is retained only as a record of the
first emergency fix. Use the normal `npm run build` workflow for all future work.
