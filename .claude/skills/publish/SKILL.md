---
name: publish
description: Review and publish approved diary updates to the owner’s GitHub Pages site.
disable-model-invocation: true
---

# Publish

Read [deployment](../../../docs/DEPLOYMENT.md). Inspect Git status, remote, branch and staged changes. Fetch the selected remote only with existing authorization. Compare with the exact target branch and inspect every outgoing commit, including changed paths and intermediate content. Stop and explain if there are unapproved outgoing commits, mixed staging, or an unexpected remote. Explain that pushing to main publishes the site and the source repository may be visible.

Show the candidate drafts and referenced images using dry-run promotion. Obtain approval before promoting the selected items. For approved translation drafts use `npm run content -- promote-translation <id> <language> --approved`. Run the content validator, type check, tests, build and output checker. Show the final path list and preview, then wait for explicit authorization to push to the stated destination. Stage only approved files, inspect the staged diff, create the commit and push the named branch. GitHub Actions status and the actual Pages URL are the evidence of publication.
