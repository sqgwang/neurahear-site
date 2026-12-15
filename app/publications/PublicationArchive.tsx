"use client";

import { useState } from "react";
import { ArrowUpRight, RotateCcw, Search } from "lucide-react";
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

  return (
    <section aria-label="Publication archive" className={styles.archive}>
      <div className={styles.filters}>
        <label className={styles.search}>
          <Search aria-hidden size={18} />
          <input type="search" aria-label="Search publications" placeholder="Title, author, journal or DOI" value={query} onChange={event => setQuery(event.target.value)} />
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
        <span role="status">{matches.length} of {papers.length} results</span>
        {(query || author || kind || year) && <button type="button" onClick={() => {
          setQuery(""); setAuthor(""); setYear(""); setKind("");
        }}><RotateCcw aria-hidden size={15} />Clear filters</button>}
      </div>
      {!matches.length && <p className={styles.empty}>No matching publications.</p>}
      {years.map(value => {
        const group = matches.filter(paper => paper.year === value);
        if (!group.length) return null;
        return <section key={value} className={styles.year}>
          <h2>{value} <span>{group.length} {group.length === 1 ? "entry" : "entries"}</span></h2>
          <ol>
            {group.map(paper => <li key={paper.url}>
              <article>
                <div className={styles.record}>
                  <span className={paper.kind === "preprint" ? styles.preprint : undefined}>
                    {kinds[paper.kind ?? "article"]}{paper.kind === "preprint" && " · Not peer reviewed"}
                  </span>
                  <span>{paper.citations === null ? "Citations unavailable" : paper.citations + (paper.citations === 1 ? " citation" : " citations")}</span>
                </div>
                <h3><a href={paper.url} target="_blank" rel="noopener noreferrer">{paper.title}<ArrowUpRight aria-hidden size={19} /></a></h3>
                <p><AuthorText authors={paper.authors} /></p>
                <p className={styles.venue}>{paper.venue}</p>
              </article>
            </li>)}
          </ol>
        </section>;
      })}
    </section>
  );
}
