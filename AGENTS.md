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

# JavaScript Dependency Status & Refresh Plan

Last checked on 2026-11-30.

Checked from `themes/hugo-bootstrap-bare/assets` with:
- `npm outdated` to identify direct dependency updates;
- `yarn install --check-files` to refresh `yarn.lock` and the committed `node_modules` tree after direct dependency spec bumps.

| Package   | Current | Latest | Needs Update? |
|-----------|---------|--------|---------------|
| bootstrap | 5.3.9   | 5.3.9  | No            |
| lunr      | 2.3.9   | 2.3.9  | No            |
| mermaid   | 12.4.0  | 12.4.0 | No            |
| katex     | 0.19.1  | 0.19.1 | No            |

The November refresh upgraded Bootstrap from `5.3.8` to `5.3.9`, KaTeX from `0.19.0` to `0.19.1`, and Mermaid from `12.2.0` to `12.4.0`. Mermaid 12.4 restricts the flowchart subgraph metadata delivered to custom layout loaders to `row`, `column`, `horizontalAlign`, `verticalAlign`, and `algorithm`. The blog uses the bundled layouts and needs no integration change. The Mermaid browser bundle is 5,756,654 bytes (gzip: 1,663,112 bytes). See the [Mermaid 12.4 release notes](https://github.com/mermaid-js/mermaid/releases/tag/mermaid@12.4.0).

The October refresh upgraded KaTeX from `0.18.7` to `0.19.0` and Mermaid from `11.17.2` to `12.2.0`. The maintainer approved Mermaid 12 after browser verification.

KaTeX `0.19.0` changes strict handling: missing character metrics use the `symbolNotInFont` strict diagnostic, and strict callbacks returning `undefined` or `null` now warn. See the [upstream release notes](https://github.com/KaTeX/KaTeX/releases/tag/v0.19.0). The site explicitly uses `strict: "warn"` without a callback, so no integration changes were needed.

Mermaid 12 changes the default layout to ELK and default appearance to `redux-color` / `neo`; the maintainer approved the new appearance. It requires ES2024-compatible browsers (Safari 17.4+) and Node 22.12+, which the CI Node 24 runtime satisfies. The existing `dist/mermaid.min.js` path, global `mermaid`, and `initialize`/`run` calls still work without integration changes. The bundled browser script grew from 3,572,661 to 5,494,801 bytes (gzip: 976,006 to 1,566,718 bytes). See the [Mermaid 12 release notes](https://github.com/mermaid-js/mermaid/releases/tag/mermaid@12.0.0). All ten diagrams across the four Mermaid posts rendered on a fresh preview server without console warnings or errors.

Mermaid still declares KaTeX `^0.18.0`, which the lockfile resolves to `0.18.11`. Upstream marked that version as accidentally published with breaking strict-mode changes. Hugo loads the site's separate KaTeX renderer at `0.19.1`.

The Hugo production build (`hugo --minify`) and browser smoke tests for math, Mermaid SVGs, Bootstrap navbar expansion, and Lunr search passed.

Goldmark passthrough is enabled in `config.yaml` for `\[...\]`, `\(...\)`, and `$$...$$`. It preserves TeX delimiters and content, including matrix row separators, for client-side KaTeX. This fixed the pre-existing loss of backslashes during Markdown rendering; the KaTeX test page now renders three inline and three display formulas. Single-dollar math remains a per-page JavaScript opt-in (`katex: true`), outside the global passthrough delimiters to avoid treating currency text as math. After changing math rendering configuration, run `python3 scripts/check-math-passthrough.py` to verify TeX preservation and ordinary Markdown/currency/code handling, then check the KaTeX test page in a browser.

Restart a running Hugo server after vendored dependency updates: its watcher does not watch `node_modules`, and the existing preview continued serving KaTeX `0.18.7` until a fresh server was used.

Should a new release appear, follow the plan below for each dependency that becomes outdated:

1. **Update version spec** in `themes/hugo-bootstrap-bare/assets/package.json` (e.g. bump `bootstrap` from 5.3.3 → 5.3.x or whatever the new tag is).
2. **Install dependencies** within `themes/hugo-bootstrap-bare/assets` using `yarn install --check-files` (preferred to keep `yarn.lock` in sync) or `npm install`.
3. **Verify vendored output**: ensure `themes/hugo-bootstrap-bare/assets/node_modules/...` reflects the new version (e.g. check `package.json` inside each module).
4. **Rebuild the Hugo asset pipeline** locally via `hugo serve -D -E -F` and watch the console for SASS/JS warnings caused by upstream changes.
5. **Smoke test search + bootstrap + mermaid + katex components** in the running site (Lunr index fetch, navbar, modals, Mermaid diagrams, KaTeX inline/display math, etc.).
6. **Commit** the updated `package.json`, `yarn.lock`, and the vendored `node_modules` subtree so GitHub Pages (which does not run npm install) continues to have the bundles available.

Document any breaking changes from upstream in `AGENTS.md` for the next maintainer.

## Known CI Warnings
- GitHub Actions run `26892040576` for commit `c8b018e60bb81cacb530230f84566d23408ea84d` succeeded. The visible deprecation warning was emitted by `actions/deploy-pages@v5` under Node (`DEP0040`, deprecated `punycode` module), not by Hugo or site code. Recheck after future `actions/deploy-pages` releases.
- Running Yarn v1 locally under Node 24 may print `DEP0169` about `url.parse()`. This is from Yarn v1 itself and does not affect the static Hugo build, which does not run Yarn in CI.

## Quick Start for Future Agents
1. Run `hugo serve -D -E -F` at the repo root for live previews; rebuild with `hugo` before pushing if you want to sanity-check the static output locally.
2. Leave `content/posts`, `content/assets`, and `static/uploads` untouched—coordinate with the human editors if you need data changes there.
3. Adjust styling in `assets/sass/` (not the theme’s copy) and JS in `assets/js/`; Hugo automatically takes care of bundling via the overridden partials.
4. Template changes belong under `layouts/` so they override the theme cleanly; if you don’t find a partial there, check the theme directory before adding duplicates.
5. Keep Git submodules (the theme) intact; if you update them, ensure `themes/hugo-bootstrap-bare` stays in sync and that GitHub Pages builds still run with submodules enabled.

## Writing Style (Observed in 2025-2026 Posts)

Use this as a style target when drafting or editing post copy.

### General
- Use proper language orthography. For German posts, write normal German with umlauts and `ß` where appropriate; do not transliterate to ASCII.
- When generating new posts, set the front matter `date` to early morning UTC on the intended publication day so Hugo does not treat the post as future content during same-day deploys. Use `01:02:03` for the first post of that day, `02:03:04` for the next one, and continue that pattern for additional same-day posts.
- Prefer direct, compact prose. Cut throat-clearing, filler, repetition, and meta-commentary.
- Headings should be short, explicit, and functional. Prefer concise section labels over chatty or playful phrasing unless the post itself clearly calls for it.
- If code blocks use line numbers, always use inline line numbers (`linenos=inline`), never table-style line numbers.
- Mark code fences with the actual language whenever possible. Even short snippets should use `python`, `bash`, `text`, etc. accurately.

### German (`lang_de`)
- Voice: very direct, opinionated, practical; prefer clear claims over hedged language and remove unnecessary setup sentences.
- Structure: start with context/problem, then reasoning, then conclusion or recommendation.
- Evidence: use concrete numbers, units, and real observations (`kWh`, `EUR/kWh`, temperatures, time windows).
- Paragraphing: short to medium paragraphs; one main idea per paragraph.
- Headings: explicit, informative, and usually terse section titles; use `#` / `##` to separate argument steps.
- Lists: use bullet lists for tradeoffs, setup facts, and actionable steps.
- Links and references: include source links inline when stating external facts.
- Tone details: plain-spoken technical German is preferred; occasional sharp phrasing is acceptable if content remains factual. Keep the text tighter rather than more conversational.
- Language mix: German body text can keep established technical English terms (for example `Capex`, `E/P Ratio`, `Home Assistant`).

### English (`lang_en`)
- Voice: explanatory and assertive, with a conversational first-person perspective.
- Structure: open with a concrete statement/question, then step through mechanics, then summarize implications.
- Evidence: anchor claims in measurements, code output, reproducible commands, or cited sources.
- Paragraphing: sentence-wrapped prose is common; keep paragraphs compact and readable in raw Markdown.
- Headings: use clear topical headings for each conceptual block (`#`, `##`).
- Code and commands: include runnable snippets and short interpretation text after each snippet.
- Lists: use bullets for constraints, pros/cons, and conclusions.
- Tone details: be pragmatic and specific; avoid marketing language and vague abstractions.
- Technical style: prefer precise terminology and concrete examples over generic best-practice phrasing.
