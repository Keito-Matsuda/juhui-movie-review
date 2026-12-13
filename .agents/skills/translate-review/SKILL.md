---
name: translate-review
description: Translate a movie review to Korean, Japanese, English, or Spanish for approval.
---

# Translate review

Identify the source review and requested language. Preserve the source and the owner's voice. For a real film, follow [Verify film titles](../research-film-titles/SKILL.md) and update the parent review’s `localizedTitles` through a private edit. Save the translated Markdown body in `workspace/temporary/` and run `npm run content -- translate <id> <language> temporary/<file>.md`. Use `--title` only for an owner-approved editorial title, such as a fictional example. Include `--excerpt="Translated excerpt"` when the source has a custom excerpt. Show a private preview and ask the owner to review the translation. Translation has its own promotion and approval step.
