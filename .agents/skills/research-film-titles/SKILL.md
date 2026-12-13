---
name: research-film-titles
description: Verify how a real movie is credited in Korean, Japanese, English, and Spanish before adding or translating a review.
---

# Verify film titles

1. Identify the film by title, release or production year, and director. Check that each source refers to the same film and edition, especially when there is a remake or a series with the same name.
2. Search the web in each target language. Prefer a local distributor or rights holder, an official release or festival listing, or a national film archive. Record one source URL and the territory or edition for each verified display title. Default to South Korea, Japan, an official English-language release, and Spain. If the owner specifies another market, use that market.
3. Copy the published spelling, script, punctuation, and subtitles. An English title used as the official Korean release title should stay in English. Different Spanish-speaking territories can have different titles. Identify the market when presenting alternatives.
4. If sources show only the original title or a local title cannot be verified, keep the original as the fallback. Ask the owner to choose only when the verified alternatives change which title they intend to show. Do not invent a literal translation.
5. Save the confirmed entries in the review's `localizedTitles` map. Each entry has `title` and `source`, with optional `region`. Use the original language title in `title` and optionally `originalTitle` when the primary display title differs. Translate the review text and excerpt separately.

Show the verified spellings with their sources. When web search is unavailable, use the original title and identify the entries that still need verification.
