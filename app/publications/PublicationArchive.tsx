"use client";

import { useState } from "react";
import { ArrowUpRight, ChevronDown, RotateCcw, Search } from "lucide-react";
import type { ProfileKey, Publication } from "../data/publications";
import styles from "./publications.module.css";

const kinds = {
  article: "Journal article",
  preprint: "Preprint",
  conference: "Conference paper",
  abstract: "Conference abstract",
  thesis: "PhD thesis",
  patent: "Patent application",
} satisfies Record<NonNullable<Publication["kind"]> | "article", string>;

function AuthorText({ authors }: { authors: string }) {
  return authors.split(/(\bS(?:QG)? Wang\b|\bW Shangqiguo\b|\bC Mo\b)/g).map((part, index) =>
    index % 2 ? <strong key={index}>{part}</strong> : part
  );
}

type Props = { papers: Publication[]; authors: { key: ProfileKey; name: string }[] };

export function PublicationArchive({ papers, authors }: Props) {
  const [query, setQuery] = useState("");
  const [author, setAuthor] = useState("");
  const [year, setYear] = useState("");
  const [kind, setKind] = useState("");
  const [expanded, setExpanded] = useState(false);
  const years = Array.from(new Set(papers.map(paper => paper.year))).sort((a, b) => b - a);
  const terms = query.trim().toLowerCase().split(/\s+/);
  const matches = papers.filter(paper => {
    if (author && !paper.profiles.some(key => key === author)) return false;
    if (year && String(paper.year) !== year) return false;
    if (kind && (paper.kind ?? "article") !== kind) return false;
    const names = authors.filter(({ key }) => paper.profiles.includes(key)).map(({ key, name }) => key + " " + name);
    const content = [paper.title, paper.venue, paper.authors, paper.year, paper.url, kinds[paper.kind ?? "article"], ...names].join(" ").toLowerCase();
    return terms.every(term => content.includes(term));
  });

  const filtering = Boolean(query.trim() || author || year || kind);
  const limit = 8;
  const compact = !filtering && !expanded && papers.length > limit;

  return (
    <section aria-label="Publication archive" className={styles.archive}>
      <div className={styles.filters}>
        <label className={styles.search}>
          <Search aria-hidden size={18} />
          <input type="search" aria-label="Search publications" placeholder="Search publications" value={query} onChange={event => setQuery(event.target.value)} />
        </label>
        <select aria-label="Author" value={author} onChange={event => setAuthor(event.target.value)}>
          <option value="">All authors</option>
          {authors.map(({ key, name }) => <option key={key} value={key}>{name}</option>)}
        </select>
        <select aria-label="Year" value={year} onChange={event => setYear(event.target.value)}>
          <option value="">All years</option>
          {years.map(value => <option key={value}>{value}</option>)}
        </select>
        <select aria-label="Publication type" value={kind} onChange={event => setKind(event.target.value)}>
          <option value="">All types</option>
          {Object.entries(kinds).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </div>
      <div className={styles.results}>
        <span role="status">{compact ? `Latest ${limit} of ${papers.length}` : filtering ? `${matches.length} of ${papers.length} results` : `${papers.length} publications`}</span>
        {filtering && <button type="button" onClick={() => {
          setQuery(""); setAuthor(""); setYear(""); setKind("");
        }}><RotateCcw aria-hidden size={15} />Clear filters</button>}
      </div>
      {!matches.length && <p className={styles.empty}>No matching publications.</p>}
      <ol id="publication-results" className={styles.papers}>
        {matches.map((paper, index) => <li key={paper.url} hidden={compact && index >= limit}>
          <article>
            <div className={styles.record}>
              <span>{paper.year}</span>
              <span className={paper.kind === "preprint" ? styles.preprint : undefined}>
                {kinds[paper.kind ?? "article"]}
              </span>
              {paper.citations !== null && paper.citations > 0 &&
                <span>{paper.citations} {paper.citations === 1 ? "citation" : "citations"}</span>}
            </div>
            <h2><a href={paper.url} target="_blank" rel="noopener noreferrer">{paper.title}<ArrowUpRight aria-hidden size={19} /></a></h2>
            <p><AuthorText authors={paper.authors} /></p>
            <p className={styles.venue}>{paper.venue}</p>
          </article>
        </li>)}
      </ol>
      {compact && <button type="button" className="nh-link" onClick={() => {
        setExpanded(true);
        const nextPaper = document.getElementById("publication-results")?.children[limit];
        requestAnimationFrame(() => nextPaper?.querySelector("a")?.focus({ preventScroll: true }));
      }}>Show all {papers.length} publications <ChevronDown size={17} aria-hidden /></button>}
    </section>
  );
}
