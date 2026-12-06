# Import Notion reviews

## Start with a sample

1. Ask the desktop assistant to import three to five items and share the exact Notion page or database link.
2. Connect to the official Notion MCP server at `https://mcp.notion.com/mcp` in the desktop client and authenticate yourself. Use available read tools on your specified target. The server's OAuth permissions may include writes. [Notion MCP connection guide](https://developers.notion.com/guides/mcp/get-started) · [Claude Desktop guide](https://code.claude.com/docs/en/desktop) · [Codex MCP guide](https://learn.chatgpt.com/docs/extend/mcp)
3. Let the assistant inspect the property names, map them, and show the imported drafts in the private preview. Review dates, genres, ratings, language, lists, quotes, links and images. Ask the assistant to continue after accepting the sample.
4. Import in batches. If the available MCP tools offer cursors, save the last completed cursor and the source batch filename under `workspace/checkpoints/`. When rate-limited, respect the retry interval before resuming. Use an export when the available MCP tools cannot reliably enumerate every review or fetch images.

The assistant saves received source records and unsupported blocks privately and only applies them as data. It should preserve the text, headings, lists, quotes and links that the MCP tool returns. If a feature cannot be represented faithfully, list it in the batch's `unsupported` field. The conversion script makes no network requests.

## Import an export instead

In Notion, export the selected area as Markdown & CSV and include files when the option is available. Save the ZIP or its extracted folder under `workspace/imports/`. Single Markdown and CSV files also work. CSV needs a recognizable title and review column, or a unique matching Markdown entry with the body. You can paste a review into the app and ask it to create a draft if export is unavailable. [Notion export help](https://www.notion.com/help/export-your-content)

## Commands for the assistant

```sh
npm run import:notion -- imports/sample.json --limit=5 --dry-run
npm run import:notion -- imports/sample.json --limit=5 --language=ko
npm run import:notion -- imports/export.zip --limit=20 --start=5 --mapping=imports/columns.json
```

An MCP batch is a local JSON array. Use the real stable page ID and keep uncommon properties and original blocks in the raw data. Optional image files are workspace-relative. URLs can be recorded as source metadata. The converter never follows them. Only a local file explicitly mapped as the film’s poster is prepared for the draft. Other images stay in the source export and are noted in the report.

```json
[
  {
    "sourceId": "example-page-id",
    "fields": {"Movie": "Blue Hour", "Language": "ko", "Score": 4.5},
    "body": "A personal review in Markdown.",
    "images": [{"file": "imports/example.jpg", "kind": "poster", "alt": "Moon above blue mountains"}],
    "unsupported": []
  }
]
```

A mapping JSON file for these columns can contain `{"title":"Movie","rating":"Score","language":"Language"}`. Supported fields include `title`, `originalTitle`, `rating`, `releaseYear`, `watchedDate`, `publishedDate`, `directors`, `genres`, `tags`, `language`, `body`, `favorite` and `spoiler`. Use ISO dates, ratings from 0 to 5 in half steps, and language codes `ko`, `ja`, `en`, or `es`. Missing or unsupported fields are flagged in the report.

The report contains the next offset for the same file, results for each record, and image and duplicate counts. Check `workspace/migration-reports/` and review any changed source alongside its existing draft. A missing Notion image can be added later from a local copy. Review the exact articles and images you want to publish before using the publishing workflow.
