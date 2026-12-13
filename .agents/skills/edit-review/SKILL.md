---
name: edit-review
description: Edit a movie review or rating while keeping its URL and original prose.
---

# Edit review

Identify the review by its stable ID. Read relevant context and confirm substantial changes to the owner’s prose. Put requested field updates in a JSON file in `workspace/temporary/` and run `npm run content -- edit <id> temporary/<file>.json`. An existing public review stays live while the draft revision is reviewed. Show the diff and preview URL.
