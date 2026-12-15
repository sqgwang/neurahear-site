import type { Publication } from "./publications";

function sourceKey(url: string) {
  const { hostname, pathname } = new URL(url);
  const path = pathname.replace(/\/$/, "");
  if (hostname === "arxiv.org") return hostname + path.replace(/v\d+$/, "");
  if (hostname === "doi.org") {
    const doi = path.toLowerCase();
    return hostname + (doi.startsWith("/10.21203/rs.") ? doi.replace(/\/v\d+$/, "") : doi);
  }
  return hostname + path;
}

// Titles can change on publication. Match a verified source link or a
// Scholar record on the same author's profile, never just a similar title.
export function currentVersions(records: Publication[]): Publication[] {
  const replaced = new Set<string>();
  const publishedIds = new Set<string>();
  for (const paper of records) {
    if (paper.kind && paper.kind !== "conference") continue;
    if (paper.preprintUrl) replaced.add(sourceKey(paper.preprintUrl));
    for (const [author, id] of Object.entries(paper.scholarArticleIds ?? {})) {
      publishedIds.add(author + ":" + id);
    }
  }
  return records.filter(paper => {
    if (paper.kind !== "preprint") return true;
    if (replaced.has(sourceKey(paper.url))) return false;
    return !Object.entries(paper.scholarArticleIds ?? {}).some(([author, id]) =>
      publishedIds.has(author + ":" + id)
    );
  });
}
