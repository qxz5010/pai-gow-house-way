# Welcome to your Lovable project

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Open your project in the [Lovable editor](https://lovable.dev) and keep building.

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: connect the project to GitHub and every change made in Lovable is committed straight to your repository.
- **Full ownership**: this code is yours. Push to your repository and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Built with

## Netlify production hotfix (2026-11-12)

`paigowhouseway.com` is manually deployed through Netlify Drop. Its production
bundle includes Accuracy mode and updated rules that are not present in `src/`.
Do not replace it with the regular build until those newer features are reconciled
into source.

The suit-swap fix is in `src/lib/paigow/engine.ts`. To preserve the newer site,
`scripts/package-netlify-hotfix.mjs` applies the same bounded fix to the verified
production snapshot. It verifies the baseline hash, reproduces the screenshot bug,
tests the patched production engine, preserves existing assets/features, and
renames changed bundles to avoid stale browser caches.

1. Download deploy `6abde94cbc31441b4367882d` from Netlify and extract it into `.release/baseline/`.
2. Install dependencies, then run `node scripts/package-netlify-hotfix.mjs`.
3. Upload the contents of `.release/netlify/` to the existing `paigowhouseway` project.

The script writes `.release/verification.json`. The baseline and release files
are local artifacts and are excluded from Git. Use a new output directory when
running the script again. This patch is specific to the baseline hash; it fails
instead of silently patching a different production version.

### Framework

- TanStack Start
- TypeScript
- React
- Tailwind CSS
