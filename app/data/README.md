# Content Maintenance

This folder keeps structured site content away from page layout code.

- `publications.ts`: Google Scholar-derived publication records, profile metadata, publication stats, recent-output helpers, and research-signal summaries.
- `shang.ts`: personal bio, research, service, and selected DOIs. The canonical profile and the short link share this content. Edit title and contact details in `data/team.json`. For the personal publication list, verify an English journal article against Shang's Google Scholar page and set `scholarArticleIds.Shang` to the part of `citation_for_view` after the colon. Other research outputs stay in the group archive.
- `news.ts`: dated homepage and archive news items. The homepage uses the most recent six months; the archive groups the same items by year and type.
- `tools.ts`: assessment tool registry, status legend, release notes, tool colors, and homepage tool stats.
- `studyWorkflow.ts`: research workflow phases, data collection modes, release checklist, and study-boundary notes.
- `contact.ts`: research contact channels, collaboration topics, email checklist, and platform credibility notes.
- `site.ts`: site-wide URL, SEO metadata defaults, sitemap routes, and page metadata helper.

When adding content, update the data file first and let the page components render from it.
