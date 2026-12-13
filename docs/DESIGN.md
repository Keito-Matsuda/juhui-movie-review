# Design

The Astro static build renders a review list and review details for each enabled locale. The root opens the list in the configured default language, and each language root opens its own list. Review IDs are stable and reused in every locale, which preserves context when switching site language. UI text comes from separate locale modules. A review body uses its source language unless a matching translation exists.

## Data and publishing

```mermaid
flowchart LR
  A["Desktop chat or approved Notion export"] --> B["Private workspace"]
  B --> C["Local draft preview"]
  C --> D["Explicit approval"]
  D --> E["Public Markdown and WebP"]
  E --> F["Static Astro build"]
  F --> G["Approved Git push"]
  G --> H["GitHub Pages"]
```

Astro Content Collections use the shared Zod schemas in `src/lib/schema.ts`. Reviews contain an ID, title, language, publication date and body, with optional movie identity, watched date, rating, credit, genre, spoilers and artwork. A watched date can be retained in the review data for imports and existing entries. The detail page displays the publication date using the UI locale and UTC to preserve the calendar day. Draft creation fills internal fields automatically. A translation is a separate Markdown file with the parent ID, language, and optional localized title and excerpt. The list and detail pages use the selected language when a translation is available. Verified theatrical or catalog titles live in the review’s `localizedTitles` with their source URL and market, independent of the review text.

The archive renders lightweight cards and filters the entire collection using a short local script. The first page shows 12 results after enhancement. With JavaScript off, the full static list and core navigation are available. Search folds accents and Unicode variants. Spoiler excerpts are omitted and the full body is collapsed behind a native disclosure.

Public images resolve to imported local assets and are resized by Astro. Private image previews use a dev-only route bound to the desktop's loopback address. Raw HTML and inline remote images from Markdown are excluded from rendering. Markdown links allow HTTP(S) or same-page anchors. Imported source, draft text, unapproved images, migration reports and checkpoints stay under ignored `workspace/`. Backed-up revisions also stay there.

The Notion connector is operated by the desktop assistant in the owner's account. TypeScript scripts consume bounded local files, record batch progress and check existing IDs without overwriting drafts or published text. Export fallbacks handle local Markdown, CSV and ZIP files. Notion media URLs are never fetched by the script. The owner or desktop client can obtain an authorized local copy.

GitHub Actions uses a reproducible install and validates types, content, tests and build paths. Publication is a separate job with Pages and OIDC permissions. The repository template and any real deployment are owner operations.

## Initial choices

- The visible examples are real films with sample commentary. Fictional test reviews use temporary solid-color images created at test time. The photo-free placeholder is a CSS background.
- Search, filtering by genre, rating and release year, sorting by publication date or rating, full-poster artwork, spoiler handling and manual translations are implemented. Counts by year, genre charts and rating distributions remain future additions, as do the Phase 2 integrations in the requirements.
- Codex desktop uses natural-language requests routed through `AGENTS.md`. Claude Desktop Code loads the twelve skills under `.claude/skills/`. Both follow the same workflow definitions.
- Test the actual desktop sessions, Notion OAuth and connector scope, and first GitHub Pages deployment with the owner. Test export mappings against the owner's actual Notion schema before bulk migration.

### Film posters

Each film uses one official poster in its original language. The same local WebP is served at every viewport and in every UI language. The review records the source and credit.
