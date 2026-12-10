# Maintenance guide

## Development and deployment

Run `npm install` and `npm run dev` from the repository root. The local URL is typically `http://localhost:4321/Archive/`.

Run `npm run build` followed by `node scripts/verify-build.mjs` to check that the generated HTML contains the latest source data. GitHub Actions builds, validates, and deploys the site from `main`. The site and base path are configured in `astro.config.mjs`.

## Content

- `public/data/papers.json`: paper metadata, collections, tags, source links, reading status, and optional notes. New papers should use `To read`; a research summary is not a personal reading note.
- `public/data/entries.json`: entries with `module`, `category`, `title`, `date`, `summary`, and `body`; optional `tags`, `refs` (label/url pairs), and `organ` for lexicon entries.
- `src/scripts/cancer-atlas.js`: register new organ modules with unique IDs, bilingual labels, a renderer, and an event binder. Existing modules are `breast-atlas.js` and `lung-atlas.js`. Cancer knowledge notes should have bilingual titles and topic tags. Slide resources are links and ordinary image previews, not an SVS/DICOM viewer.
- See `templates/` for entry examples.

The six main sections are Literature, Cancer Atlas, Lexicon, Insights, Life, and Toolkit. Legacy knowledge/research/collections links are retained; gallery is integrated into Insights. Do not publish confidential research or private journal entries.

## Legacy literature migration

```bash
git clone https://github.com/zhangye-zoe/PathOmics-Literature.git ../PathOmics-Literature
npm run migrate -- ../PathOmics-Literature
```

Only run migration against a trusted source. Back up `papers.json` first, as migration overwrites it. The script deduplicates by normalized title, retains metadata, classifications, tags and notes, copies notes, and saves legacy topics. Old homepage reading queues, recent acceptance lists, and browser-local drafts are not included. The full legacy source has not been end-to-end tested; verify counts, duplicate titles, categories and PDF paths after migration.

The site supports static browsing, filtering, details, and locally stored theme preference. Online editing, Zotero import, cross-device synchronization, global full-text indexing, flashcards, and knowledge graphs are not implemented.
