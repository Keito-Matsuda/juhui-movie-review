# GitHub Pages

## Create your copy

If the repository already belongs to your GitHub account, clone it with GitHub Desktop. To create your own repository from a template, choose **Use this template** and select your account as the owner. When that button is missing, the maintainer can enable the template in repository settings or provide the address of your own repository. For a GitHub Free personal account, use a public repository for Pages. Public repositories expose the committed source and history. Back up `workspace/` independently. [GitHub template instructions](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-repository-from-a-template) · [GitHub Pages availability](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)

## First deployment

1. In your own GitHub repository, open **Settings → Pages**. Under **Build and deployment**, select **GitHub Actions** as the source.
2. Ask the desktop assistant to show the changes and exact destination before the first push. Verify the source contains only files you are happy to share.
3. Approve publication explicitly. A push to `main` starts the workflow. You can also go to **Actions**, choose the deployment workflow, and run it from `main`.
4. Check the workflow and open the URL shown by the deployment job. GitHub Pages typically serves a project beneath its repository name. A repository named `<account>.github.io` uses the root path. [GitHub publishing source instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Troubleshooting

Read the failed Actions step. Check Pages source, branch, permissions, and successful locked install before retrying. Share the relevant error with the assistant. For rollback, restore the approved content in a new commit and approve that push.

For local verification, run these from the project root:

```sh
PAGES_SITE_URL=https://example.github.io PAGES_BASE_PATH=/another-repo npm run build
PAGES_BASE_PATH=/another-repo npm run check:dist
```

The workflow derives the origin and base path from GitHub Pages. It publishes only the checked `dist/` artifact.
