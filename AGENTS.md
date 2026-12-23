# AGENTS

## What This Repo Is
- Static blog for https://blog.koehntopp.info built with the Hugo static site generator using the vendored `hugo-bootstrap-bare` theme (see `themes/hugo-bootstrap-bare`).
- Local dev is done with `hugo serve -D -E -F` (per maintainer instructions);
- Production builds to github pages are gone using the `.github/workflows/gh-pages.yml` workflow. The workflow consumes the `main` branch and produce output that is checked into `gh-pages` and then deployed.
- Content authors manually maintain `content/posts`, `content/assets`, and `static/uploads`; never touch these paths when making code/theme changes.
- `resources/` holds Hugo’s cached/compiled pipeline outputs—treat it as build artefacts.

## Layout & Templates
- Site-specific layout overrides live under `layouts/`. Key templates: `_default/baseof.html` wires partials, `single.html`/`taxonomy.html`/`rss.xml`, and `_default/search.html` for the Lunr UI.
- Partial overrides in `layouts/partials/` customize CSS compilation, metadata (`head-meta.html` adds RSS feeds + social tags), footer, navbar, and JavaScript loading (`javascript.html`).
- Markdown rendering tweaks rely on the theme’s `_default/_markup/render-heading.html|render-link.html|render-image.html`.
- Only shortcode currently defined is `layouts/shortcodes/reveal.html` (a `<details>`/`<summary>` accordion fed via `question=` and inner Markdown).

## Styling (Sass/CSS)
- Hugo’s asset pipeline compiles `assets/sass/main.scss` via `layouts/partials/css.html`. It injects Bootstrap’s SCSS include path (`themes/hugo-bootstrap-bare/assets/node_modules/bootstrap/scss`) and fingerprints the result; dev builds keep source maps, production minifies. The same partial also publishes KaTeX CSS and vendored KaTeX fonts from `node_modules/katex/dist`.
- `assets/sass/main.scss` loads Bootstrap through `_bootstrap-sass2.scss`, a Dart Sass 2 polyfill (see Upstream Notes).
- `assets/sass/main.scss` overrides Bootstrap tokens (primary color, font stack) and imports `syntax.scss` (custom Chroma theme) plus `fonts.scss` (self-hosted Source Sans Pro pointing to `static/assets/fonts/...`).
- Keep Sass ASCII-only unless fonts require otherwise; additional partials belong in `assets/sass/` so Hugo picks them up automatically.

## JavaScript & Search
- Browser JS entrypoint is `assets/js/app.js`. Hugo treats it as a template (see `layouts/partials/javascript.html`), so it can use Go template expressions like `{{ "index.json" | absURL }}` when needed.
- Search is entirely client-side using Lunr: the JS fetches `/index.json`, debounces input, fuzzifies the query, and renders results into `#results`. Form markup is in `layouts/_default/search.html`.
- Search index source is `themes/hugo-bootstrap-bare/layouts/_default/index.json`, which iterates `Site.RegularPages` and emits title/tags/categories/content/href/date.
- Vendor scripts are pulled straight from the vendored `node_modules` directory via Hugo’s asset pipeline: Bootstrap (`/node_modules/bootstrap/dist/js/bootstrap.bundle.min.js`), Lunr (`/node_modules/lunr/lunr.js`), Mermaid (`/node_modules/mermaid/dist/mermaid.min.js`), and KaTeX (`/node_modules/katex/dist/katex.min.js` + `/node_modules/katex/dist/contrib/auto-render.min.js`) are concatenated/fingerprinted before being served.

## JavaScript/Sass Dependencies
- Theme-level `themes/hugo-bootstrap-bare/assets/package.json` lists the npm deps: `bootstrap`, `lunr`, `mermaid`, and `katex`; the repo already commits the corresponding `node_modules` and `yarn.lock`, so no package install step runs during build.
- When bumping dependencies you must manually run `yarn install` **inside** `themes/hugo-bootstrap-bare/assets` and commit the refreshed `node_modules` tree so Hugo’s `resources.Get` calls continue to work offline on CI.

## Static Assets
- `static/` is served verbatim; notable contents are `static/assets/img/*` hero/backdrop images, `static/assets/fonts` for Source Sans Pro, Bootstrap icons sprite (`bootstrap-icons.svg`), and `CNAME`.
- Anything new placed in `static/` bypasses the Hugo pipeline, so prefer `assets/` when you need fingerprinting or templating.

## Configuration Notes
- Global settings live in `config.yaml` (permalinks, menus, taxonomy, pagination, output formats). Home outputs include JSON specifically for search.
- Authors are enumerated under `params.author`. `head-meta.html` expects `feature-img`, `description`, and `author` front matter values for social meta tags.
- Goldmark configuration enables `unsafe: true`, so shortcodes/Markdown can emit raw HTML; be cautious when editing Markdown render hooks or adding user-generated content.
- Goldmark passthrough (`config.yaml`) hands `\[...\]`, `\(...\)` and `$$...$$` to client-side KaTeX unchanged. Single-dollar math is a per-page opt-in (`katex: true`), so currency amounts stay text. After changing math configuration, run `python3 scripts/check-math-passthrough.py` and check the KaTeX test page in a browser.

# JavaScript Dependencies: Status and Refresh

Last checked 2026-12-19 (`npm outdated` in `themes/hugo-bootstrap-bare/assets`): Bootstrap 5.3.9, Lunr 2.3.9, Mermaid 13.0.0, KaTeX 0.19.1.

## Refresh Steps
For each outdated dependency, inside `themes/hugo-bootstrap-bare/assets`:
1. Bump the version spec in `package.json`.
2. Run `yarn install --check-files` and confirm `node_modules/<pkg>/package.json` shows the new version.
3. Restart any running Hugo server: its watcher ignores `node_modules` and keeps serving the old bundle. Then run `hugo serve -D -E -F` and watch for Sass/JS warnings.
4. Smoke test in the browser: Lunr search, navbar expansion, Mermaid diagrams (four posts, ten diagrams), KaTeX inline and display math. Run `hugo --minify` once.
5. Commit `package.json`, `yarn.lock` and the vendored `node_modules` tree; CI runs no package install.
6. Record breaking changes in the Upstream Notes below, replacing notes that no longer apply.

## Upstream Notes
- Mermaid 13 (maintainer-approved 2026-12-19) is a ground-up rewrite: DOM-free `@mermaid-js/core`, per-diagram plugin packages, `mermaid` / `mermaid-base` / `mermaid-max` tiers. Major bumps need maintainer approval.
- The integration still works unchanged: `dist/mermaid.min.js` is self-contained (no dynamic imports), sets global `mermaid`, and keeps `initialize`/`run`. Each rendered diagram gets an extra inner `div.mermaid`; layout is unaffected. The bundle is about 2.7 MB (0.94 MB gzip), down from 5.8 MB in Mermaid 12. Minimum browser versions for 13 were not rechecked.
- Mermaid 13 depends on KaTeX `^0.19.1`, so the lockfile holds a single KaTeX copy shared with the site's math renderer.
- KaTeX 0.19 tightened strict mode. The site sets `strict: "warn"` without a callback and needs no change.
- Dart Sass 2.0 removed the global `red()`/`green()`/`blue()` functions, which Bootstrap 5.3.9 still calls; the build then fails with `Undefined operation "red(#337ab7) > 0"`. `assets/sass/_bootstrap-sass2.scss` polyfills them on top of `color.channel()` and `@import`s Bootstrap; `main.scss` loads it instead of `bootstrap`. Added 2026-12-19, when local Homebrew had Sass 2.2.0 and CI pinned 1.98.0. Output matches the Sass 1 build apart from colour formatting and ±1 rounding. It does not cover Bootstrap's `@import`/`if()` deprecations, which Sass 3 will remove. **Recheck by 2027-06:** if a Bootstrap release compiles under Sass 2 on its own, delete the polyfill, load `bootstrap` directly again, and drop this note.

## Known CI Warnings
- `DEP0040` (`punycode`) in GitHub Actions comes from `actions/deploy-pages@v5`, not from Hugo or site code (seen in run `26892040576`). Recheck after `deploy-pages` releases.
- Local Yarn v1 under Node 24 prints `DEP0169` (`url.parse()`); harmless, CI does not run Yarn.

## Quick Start for Future Agents
1. Run `hugo serve -D -E -F` at the repo root for live previews; rebuild with `hugo` before pushing if you want to sanity-check the static output locally.
2. During code and theme changes, leave `content/posts`, `content/assets`, and `static/uploads` untouched; coordinate with the human editors if you need data changes there.
3. Adjust styling in `assets/sass/` (not the theme’s copy) and JS in `assets/js/`; Hugo automatically takes care of bundling via the overridden partials.
4. Template changes belong under `layouts/` so they override the theme cleanly; if you don’t find a partial there, check the theme directory before adding duplicates.
5. Keep Git submodules (the theme) intact; if you update them, ensure `themes/hugo-bootstrap-bare` stays in sync and that GitHub Pages builds still run with submodules enabled.

## Writing Style
- Drafting, editing or reviewing post copy in `content/posts`: read `WRITING-STYLE.md` first (front matter, source layout, German and English voice).
- Turning a Mastodon thread into a post: follow `MASTODON-THREADS.md` (collecting with `scripts/mastodon-thread.py`, source file, drafting, landing).
