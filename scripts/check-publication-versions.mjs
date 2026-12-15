import assert from "node:assert/strict";
import test from "node:test";
import { currentVersions } from "../app/data/publicationVersions.ts";

const draft = {
  title: "First title",
  kind: "preprint",
  url: "https://arxiv.org/abs/2506.02039v1",
  scholarArticleIds: { Dicky: "shared" },
};

test("final article wins regardless of order, changed title, or author order", () => {
  const article = {
    title: "Published title",
    url: "https://doi.org/10.0000/example",
    scholarArticleIds: { Shang: "other", Dicky: "shared" },
  };
  assert.deepEqual(currentVersions([draft, article]), [article]);
  assert.deepEqual(currentVersions([article, draft]), [article]);
});

test("a verified proceedings link supersedes a versioned arXiv preprint", () => {
  const published = {
    kind: "conference",
    url: "https://doi.org/10.21437/Interspeech.2025-1599",
    preprintUrl: "https://arxiv.org/abs/2506.02039",
  };
  assert.deepEqual(currentVersions([draft, published]), [published]);
});

test("Research Square versions of the same registered preprint match", () => {
  const posted = { ...draft, url: "https://doi.org/10.21203/rs.3.rs-11384026/v1" };
  const article = { url: "https://doi.org/10.0000/final", preprintUrl: "https://doi.org/10.21203/rs.3.rs-11384026/v2" };
  assert.deepEqual(currentVersions([posted, article]), [article]);
});

test("an author-local ID collision, similar title or conference abstract cannot retire a preprint", () => {
  const other = { title: draft.title, url: "https://example.org/other", scholarArticleIds: { Shang: "shared" } };
  const abstract = { ...draft, kind: "abstract", url: "https://example.org/abstract" };
  const entries = [draft, other, abstract];
  assert.deepEqual(currentVersions(entries), entries);
});
