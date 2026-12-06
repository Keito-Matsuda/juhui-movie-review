---
name: add-review
description: Create a private movie review from the owner’s text or notes.
---

# Add review

Use the title and body supplied by the owner. Ask for any missing required text and preserve the owner’s wording. Use the language of the review body when it is clear. For a real film, follow [Verify film titles](../research-film-titles/SKILL.md) before entering display titles. Omit unknown film metadata. When adding an image, use the [review artwork policy](../manage-images/SKILL.md). Save an input JSON with `title`, `body`, `language` and any supplied optional fields under `workspace/temporary/`. Run `npm run content -- add temporary/<file>.json`. Report the stable ID and offer a private preview.
