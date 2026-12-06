# Your first film diary

1. Make a GitHub account and sign in to GitHub Desktop. Choose **Use this template** on the starter repository. Create your own repository and clone it to your Mac.
2. Open the local folder in **Codex desktop** or **Claude Desktop's Code mode**. Ask “Set up my film diary and show me the preview.” Open the address the assistant reports. Check and complete any sign-in, installation, or macOS prompt yourself.
3. Try “Rename my site,” “Set a warm beige background,” or “Add this to my bio.” Claude Code may also offer `/setup` and `/preview`. [Codex desktop guide](https://learn.chatgpt.com/docs/app) · [Claude Code desktop guide](https://code.claude.com/docs/en/desktop)

## Manage reviews

Give the title and your review and ask to save a draft. To edit or delete it, name the film and the requested change. Check the affected files and recovery method before allowing deletion. Attach an image or save it into `workspace/temporary/` in Finder and tell the assistant the filename. Ask for a translation or local preview in any of the four supported languages. Open the address to see your draft.

## Import from Notion

Connect to the official Notion MCP server from the desktop app and sign in yourself. Give the exact link and ask to import five reviews. Review the drafts before continuing. If the connector cannot access the content, export as **Markdown & CSV** and save the ZIP or extracted folder in `workspace/imports/`. [Import guide](../NOTION_IMPORT.md)

## Publish and recover

In your GitHub repository, go to **Settings → Pages** and select **GitHub Actions**. Ask what will go public. Review the files and destination, approve the push, and check the resulting public URL. Repeat for future updates. If something fails, tell the assistant what you see or share the error text. Ask to restore a specific change if needed. Back up `workspace/` before switching Macs. [Deployment guide](../DEPLOYMENT.md) · [Operations and recovery](../OPERATIONS.md)
