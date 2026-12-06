# My Film Diary

A static film review site and starter template for a personal cinema journal. Browse reviews in Korean, Japanese, English, and Spanish. Use the Codex desktop app or Claude Desktop's Code mode to write reviews, manage images, import Notion entries, and publish approved changes.

## Start on a Mac

1. Create a personal copy with GitHub's **Use this template** and clone it with GitHub Desktop.
2. Open the cloned folder as a local project in Codex desktop or Claude Desktop's Code mode.
3. Ask “Set up my movie diary and show me the preview.” The assistant runs the commands and gives you a local URL.

[한국어](docs/guides/USER_GUIDE.ko.md) · [日本語](docs/guides/USER_GUIDE.ja.md) · [English](docs/guides/USER_GUIDE.en.md) · [Español](docs/guides/USER_GUIDE.es.md)

## Project files

- `src/pages/`, `src/components/` and `src/styles/` hold the Astro interface.
- `src/content/` holds Markdown reviews and translations approved for publication. `src/assets/images/` holds approved WebP artwork.
- `src/config/site.ts` holds the site name, profile, page size, theme preference, and sample visibility.
- `workspace/` is the ignored local area. Keep backups of your exports, drafts, and original artwork.
- `.claude/skills/` provides twelve workflows. See the [desktop operations table](docs/OPERATIONS.md) for the skill names and the equivalent Codex prompts.

Each movie uses one official poster in its original language. Reuse the same file across reviews, pages and interface languages. See [image management](docs/IMAGE_MANAGEMENT.md).

## Develop and verify

Use Node.js 24 LTS for local work, as in the GitHub Actions workflow. The lockfile pins dependencies.

```sh
npm ci
npm run content -- init
npm run dev
npm run check
npm run content -- validate
npm test
npm run build
npm run check:dist
npm run test:e2e
```

Playwright browser tests use Chromium. Install its browser with `npm exec playwright install chromium` when needed, then rerun the test.

[Requirements](docs/REQUIREMENTS.md) · [Design](docs/DESIGN.md) · [Notion import](docs/NOTION_IMPORT.md) · [Image management](docs/IMAGE_MANAGEMENT.md) · [Deployment](docs/DEPLOYMENT.md)
