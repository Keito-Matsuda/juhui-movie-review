---
name: delete-review
description: Dry-run deletion of a movie review and remove it only after approval.
disable-model-invocation: true
---

# Delete review

Run `npm run content -- delete <id>` for a draft or `npm run content -- delete <id> --published` for a public review. Show the exact review and its translations, and explain that public Git history and caches can retain earlier versions. Wait for explicit approval before repeating the command with `--approved`. The script saves private backups and leaves shared image files available. Preview a public deletion locally and use a separate publishing review before it goes live.
