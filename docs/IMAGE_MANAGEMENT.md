# Images

Use the Claude Desktop Code prompt’s **+** button or drag a screenshot into the prompt when asking for visual feedback. Codex desktop accepts image attachments in chat. To include a poster or screenshot in a review, give the assistant access to the actual file. If the chat attachment has a readable local path, the assistant can copy it into the private workspace. Otherwise, save the image with Finder temporarily under `workspace/temporary/` and tell the assistant its filename. Both paths feed the same private preview and approval process. [Claude Desktop](https://code.claude.com/docs/en/desktop) · [Codex image inputs](https://learn.chatgpt.com/docs/image-inputs?surface=app)

## Adding a film poster

Use one official poster bearing the film's original-language title. Verify the film, edition, artwork and language using a studio catalogue, press gallery or documented theatrical one-sheet. Record the source page, rights holder and known terms in `posterCredit`. Check site publication and repository redistribution rights separately.

Reuse the poster path for subsequent reviews with the same movie ID. For a new poster, save a temporary input in `workspace/temporary/`. Run `npm run images -- prepare temporary/poster.jpg poster <movie-id>` and attach the returned reference to the draft. After verifying the WebP, remove the temporary download you created. Preserve files supplied by the owner at their original location. The preparation tool keeps the full image proportions, strips metadata and stages one WebP. Promotion moves the poster into the public image collection. Home, archive and detail pages in every language use that file directly.

When replacing a poster, use a fresh filename for the draft, update all reviews of that movie together, and remove the superseded file with the owner's approval. Keep source and permission records as text. Profile images have a separate workflow using `npm run images -- promote-profile <reference> --approved`.
