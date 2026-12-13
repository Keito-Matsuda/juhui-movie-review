# Desktop operations

Open the cloned repository on the Mac where the review workspace lives.

| Ask for | Claude Code skill | Result |
| --- | --- | --- |
| “Set up my movie diary and show me the preview” | `/setup` | Checks tools, installs locked dependencies, starts a preview |
| “I want to write a review” | `/add-review` | Asks for the film, impressions, and rating (0–5 stars in half-star steps). After the owner confirms the edited text in chat, opens the private review with its official poster and translations |
| “Change the rating on … to 4.5” | `/edit-review` | Updates a private draft or makes a private revision |
| “Remove the review of …” | `/delete-review` | Shows the affected files and waits for approval |
| “Use this photo as the poster for …” | `/manage-images` | Prepares a WebP copy and attaches it to a draft |
| “Check how this film was released in each language” | `/research-film-titles` | Verifies local titles and saves sources |
| “Translate this review into Spanish for my approval” | `/translate-review` | Creates a private translation alongside the original |
| “Rename the diary and make the accent burgundy” | `/customize` | Updates the site's settings and shows a preview |
| “Preview my draft in Japanese” | `/preview` | Starts a loopback preview and opens the review |
| “Import five reviews from this Notion database” | `/import-notion` | Previews a small sample before continuing |
| “Show exactly what would go live and help me publish” | `/publish` | Reviews the changes and waits for approval before pushing |
| “Explain how to undo my last edit” | `/guide` | Finds and explains the recovery procedure |

Send the quoted requests in Codex desktop. In Claude Desktop, open Code in a local session and use the skill if it appears, or send the same request in chat. Your assistant runs the project commands and gives you the local URL. If a built-in preview is unavailable, open that URL in your browser. See the [Codex desktop guide](https://learn.chatgpt.com/docs/app), [Claude Code desktop guide](https://code.claude.com/docs/en/desktop), and [Claude Code skills guide](https://code.claude.com/docs/en/skills).

Titanic is the reference for new review pages. Ask the assistant to open `/<language>/review-template/titanic/` on the private preview server. A fresh copy uses the included sample. Switch the site language in the header to see the localized template.

## Approval and recovery

1. Drafts, source exports, original images, pending translations, and backups live under `workspace/`. Back it up locally before switching computers or deleting a clone. Each Mac has its own private workspace.
2. Actions such as deletion and promotion start as a dry run. Show the exact review and images first. After approval, use `--approved` for the named operation. A promotion prepares files in the local public tree. The owner separately approves the eventual push.
3. After deletion or promotion, `workspace/backups/` contains the previous version. Ask the assistant to compare a backup and restore only the selected file. For already published edits, make a new Git commit to undo the selected changes and approve publishing it. Previous commits and caches can retain public content.
4. Set `showSamples: false` in `src/config/site.ts` to hide the sample review pages. The source files and poster assets remain part of the repository, and the Titanic example stays available in the private preview. To remove samples from the repository, preview the affected files and use the approved deletion flow.
