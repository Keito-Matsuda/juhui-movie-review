# Your first film diary

Open the diary on your Mac, write your first review, and publish it from your own GitHub account. You can ask the assistant to handle the installation and work with the files.

## 1. Open your diary

1. Sign in with your GitHub account. If the diary is already in a repository you own, use it. If you received a template, choose **Use this template → Create a new repository** and select your account as **Owner**. Choose **Private** if you want to review the files before making them public. If the template button is missing, ask the person who shared the diary to enable it or send you the address of your own copy. [GitHub template guide](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-repository-from-a-template)
2. On your repository's page, choose **Code → Open with GitHub Desktop**. Sign in to GitHub Desktop with the same account, choose where to save the folder on your Mac, and click **Clone**. [GitHub Desktop guide](https://docs.github.com/en/desktop/adding-and-cloning-repositories/cloning-and-forking-repositories-from-github-desktop)
3. Open the new folder as a local project in **Codex desktop** or **Claude Desktop's Code mode**. Read and complete account sign-in and macOS permission prompts yourself. [Codex desktop guide](https://learn.chatgpt.com/docs/app) · [Claude Code desktop guide](https://code.claude.com/docs/en/desktop)
4. Ask “Set up my film diary, verify that the folder is connected to my GitHub repository, and open the preview.” The assistant checks the tools and folder. Open the address it gives you. An address starting with `127.0.0.1` is a preview on your Mac.

## 2. Write your first review

1. Ask “Show me the Titanic review example in the private English preview.” You can see how the poster, rating, and text appear. Switch languages at the top of the site.
2. Say “I want to write a review” and give the film title, your impressions, and a rating from 0 to 5 stars in half-star steps. Read the proposed text in chat and approve it. Then check the poster, text, and translations in your private preview. You can leave the rating blank.
3. Each film uses one official poster with its original-language title across all languages. Give the assistant the source link for a new image or attach the file. If the assistant cannot read the attachment, save it to `workspace/temporary/` in the cloned folder and give its filename. [Image guide](../IMAGE_MANAGEMENT.md)

## 3. Publish to your own address

1. Ask “Prepare this review for publication and show me the files and GitHub repository address.” Check the text, translations, images, and repository owner. GitHub Free requires a **Public** repository for Pages, so its source files will also be visible on GitHub. [GitHub Pages guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
2. In your repository, go to **Settings → Pages** and set **Source** to **GitHub Actions**. Once you have reviewed the files and destination, tell the assistant it can push to GitHub.
3. Check **Actions** in GitHub for the deployment and public address. If the first deployment has not started, open **Deploy movie diary to GitHub Pages → Run workflow** and select `main`. Open the public address to confirm your review appears. [Deployment guide](../DEPLOYMENT.md)

## What you can do next

- Ask “Rename my site” or “Hide the sample reviews on the site.” The five included sample reviews are there for practice.
- To bring in Notion reviews, sign in to the official Notion MCP connection from your app and give the assistant the exact link. Start with five drafts and check them. If the connection is unavailable, export **Markdown & CSV** and save the ZIP or folder in `workspace/imports/`. [Notion import guide](../NOTION_IMPORT.md)
- If something goes wrong, share the error text with the assistant. When editing or deleting, give the film title and check which files are affected and how to recover them before approving deletion. Back up `workspace/`, which holds drafts and original images, before switching Macs. [Operations and recovery](../OPERATIONS.md)
