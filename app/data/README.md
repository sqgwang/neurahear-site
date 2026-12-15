# Content Maintenance

This folder keeps structured site content away from page layout code.

- `publications.ts`: group archive, Scholar metrics and topic counts. Keep one entry per work, newest first within each year. Record citation counts once for shared papers; use `null` for unverified counts. Profile metrics include all Scholar items, not only journal articles.
- `shang.ts`: personal bio, research, service, and selected DOIs. Both URLs use the same data. Set the title and email in `data/team.json`. English journal articles and preprints with a verified `scholarArticleIds.Shang` appear on the profile. For each author, use the part of Scholar's `citation_for_view` after the colon. Mark Chinese papers with `language: "zh"`.
- `publicationVersions.ts`: on confirmed journal or proceedings publication, replace the preprint in place. Set the final title, authors, DOI URL, venue and year, retain the Scholar IDs, keep the previous URL as `preprintUrl`, and remove `kind: "preprint"` (use `kind: "conference"` for full proceedings papers). If both records are present, only the confirmed publication is listed and counted. Do not use a matching title alone as evidence. Update linked news and verify with `node --experimental-strip-types --test scripts/check-publication-versions.mjs` (Node 22.6+).
- `news.ts`: dated homepage and archive news items. The homepage uses the most recent six months; the archive groups the same items by year and type.
- `tools.ts`: assessment tool registry, status legend, release notes, tool colors, and homepage tool stats.
- `studyWorkflow.ts`: research workflow phases, data collection modes, release checklist, and study-boundary notes.
- `contact.ts`: research contact channels, collaboration topics, email checklist, and platform credibility notes.
- `site.ts`: site-wide URL, SEO metadata defaults, sitemap routes, and page metadata helper.

When adding content, update the data file first and let the page components render from it.
