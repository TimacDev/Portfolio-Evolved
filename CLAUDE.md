# CLAUDE.md

Bilingual (EN/PT) single-page portfolio with an ocean/coastline theme. React 18 + Vite 6, plain JavaScript (JSX), plain CSS. No router, state library, CSS framework or TypeScript.

## Commands

```bash
npm run dev       # dev server, at /Portfolio-Evolved/ (not /)
npm run build     # production build into dist/
npm run preview   # serve the build
```

There are no tests, linter or formatter. Check changes with `npm run build` and by looking at the page in both languages.

Every push to `main` deploys to GitHub Pages (`.github/workflows/deploy.yml`, Node 20, `npm ci`).

## Architecture

- `src/main.jsx` mounts `App` and imports the only stylesheet.
- `src/app.jsx` holds global state (language, active section, accent, tweaks panel), the top nav and the section order.
- `src/atoms.jsx` holds the shared pieces: `RichText`, `Reveal` (fade in on scroll), `WaveDivider`, `WaveMark`.
- `src/components/Coastline.jsx` is the side rail whose "water" rises with scroll progress. Hidden at 900px and below.
- `src/sections/` has one component per section. Each receives only `lang`.

### Language and content

All copy lives in the component that shows it. Each section has a top-level `content = { en, pt }` object and reads `content[lang]`. Both languages must keep the same shape, so change them together. PT copy is European Portuguese.

Section names appear twice: in `SECTION_META` in `app.jsx` (nav and rail) and as `kicker`/`num` in each section's `content`. `lang` is saved in `localStorage` under `lang`.

Text with inline emphasis is a token array rendered by `RichText`:

```js
["Three degrees, ", { em: "one current." }]   // also { hl: "…" } and { pin: "…" }
```

Not every field goes through `RichText`; many are rendered as plain strings, so check the JSX before using tokens.

### Navigation

Section `id`s (`shore`, `tides`, `currents`, `reefs`, `harbor`) link `SECTION_META`, the `<section id>` elements, the scroll tracking in `App` and `Coastline`. `SECTION_META` must be in page order: active-section tracking stops at the first section below the threshold. Above the first section `active` is `"top"`, which highlights the TM mark.

Each nav link carries the other language's label in `data-other`, rendered hidden by CSS so the nav is the same width in both languages.

To add a section: create the component with `className="sec"` and a matching `id`, add it to `SECTION_META` in both languages, and render it in `App` with a `WaveDivider`.

### Styling

- Everything is in `src/styles.css`, grouped by section under comment banners. Class names are global.
- Use the color variables in `:root`. The accent switcher overrides `--ocean`, `--ocean-2` and `--foam` at runtime, so hardcoded blues won't follow it. The default ocean values are duplicated in `app.jsx`.
- Fonts load from Google Fonts in `index.html`: Bricolage Grotesque (display), Instrument Sans (body), JetBrains Mono (labels).
- `.foot` is used both by the page footer (`footer.foot`) and by project cards (`.reef .foot`). Keep those selectors scoped.

### Assets

Files in `public/` are served under Vite's `base`, `/Portfolio-Evolved/`. In JSX, build paths with `import.meta.env.BASE_URL + "file.jpg"`; a hardcoded `/file.jpg` won't resolve there. In CSS `url()` and `index.html`, write `/file.jpg`; Vite adds the base itself. If the repo is renamed, update `base` in `vite.config.js`.

## Gotchas

- **`node_modules` is tracked in git** despite being in `.gitignore`, including macOS arm64 binaries. Installing packages will show up as changes; don't stage them by accident.
- **The Reefs filter is positional and matches text.** State holds an index into `filters`, so both languages must list filters in the same order, with "All" first. Filtering matches substrings of each project's translated `type`, so new types must contain the filter's wording. The grid renders `shown`, not the filter result directly: it lags behind while cards wipe out. `WIPE_MS` must match the `.reef-cell.leaving` duration in `styles.css`.

## Unfinished parts

- The contact form sends nothing: `onSubmit` in `Harbor.jsx` only shows an English `alert`.
- The "CV ↓" nav button has no action.
- The LinkedIn link in `Harbor.jsx` is `#`.
- Project thumbnails are CSS gradients with a made-up filename label, not images.
- The Tweaks button and panel, including its `postMessage` edit-mode hooks, are visible to every visitor.
