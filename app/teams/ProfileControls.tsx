"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Copy, FileDown, Link2, Search } from "lucide-react";
import type { Publication } from "../data/publications";
import styles from "./profile.module.css";

const sections = [
  ["research", "Research"], ["publications", "Publications"], ["news", "Recent work"],
  ["background", "Background"], ["awards", "Awards"], ["service", "Service"], ["bio", "Short bio"],
];

export function CopyAction({ label, text, url = false }: { label: string; text: string; url?: boolean }) {
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");
  const field = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (status === "manual") {
      field.current?.select();
    } else if (status === "copied") {
      const timer = setTimeout(() => setStatus("idle"), 2200);
      return () => clearTimeout(timer);
    }
  }, [status]);
  const Icon = status === "copied" ? Check : url ? Link2 : Copy;

  return (
    <div className={styles.copy}>
      <button type="button" onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setStatus("copied");
        } catch {
          setStatus(status === "manual" ? "idle" : "manual");
        }
      }}>
        <Icon size={17} aria-hidden />
        <span aria-live="polite">{status === "copied" ? "Copied" : status === "manual" ? "Close" : label}</span>
      </button>
      {status === "manual" && (
        <textarea aria-label={url ? "Profile link" : "Short biography"} ref={field} readOnly value={text} rows={url ? 2 : 7} onFocus={e => e.target.select()} />
      )}
    </div>
  );
}

export function ProfileNav({ cv, url }: { cv: string; url: string }) {
  const [active, setActive] = useState("");
  useEffect(() => {
    const targets = sections.map(([id]) => document.getElementById(id));
    const update = () => {
      const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      const current = targets.filter(section => section && section.getBoundingClientRect().top <= 160).pop();
      setActive(bottom ? "bio" : current?.id ?? "");
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return (
    <nav className={styles.nav} aria-label="Profile sections">
      <div className={styles.anchors}>
        {sections.map(([id, label]) => <a key={id} href={`#${id}`} aria-current={id === active ? "location" : undefined}>{label}</a>)}
      </div>
      <select value={active} aria-label="Jump to section" onChange={e => {
        const id = e.target.value || "about";
        if (window.location.hash === "#" + id) document.getElementById(id)?.scrollIntoView();
        else window.location.hash = id;
      }}>
        <option value="">Overview</option>
        {sections.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
      </select>
      <div className={styles.resources}>
        <a href={cv} download="Shangqiguo-Wang-Short-CV.pdf"><FileDown size={17} aria-hidden />Short CV</a>
        <CopyAction text={url} label="Copy link" url />
      </div>
    </nav>
  );
}

const labels = { preprint: "Preprint · not peer reviewed", abstract: "Conference abstract", thesis: "PhD thesis" };

export function PublicationsList({ papers, featured }: { papers: Publication[]; featured: string[] }) {
  const [all, setAll] = useState(false);
  const [query, setQuery] = useState("");
  const [year, setYear] = useState("");
  const years = Array.from(new Set(papers.map(paper => paper.year))).sort((a, b) => b - a);
  const selected = featured.map(doi => papers.find(paper => paper.url === "https://doi.org/" + doi)).filter(p => p !== undefined);
  const terms = query.toLowerCase().trim().split(/\s+/);
  const visible = all ? papers.filter(paper => {
    const entry = [paper.title, paper.authors, paper.venue, paper.url, paper.year, paper.kind && labels[paper.kind]].join(" ").toLowerCase();
    return (!year || String(paper.year) === year) && terms.every(term => entry.includes(term));
  }) : selected;

  return (
    <>
      <div className={styles.publicationsHead}>
        <h2>Publications</h2>
        <div role="group" aria-label="Publication selection" className={styles.switch}>
          <button type="button" aria-pressed={!all} onClick={() => setAll(false)}>Selected</button>
          <button type="button" aria-pressed={all} onClick={() => setAll(true)}>All ({papers.length})</button>
        </div>
      </div>
      {all && <div className={styles.filters}>
        <label><Search size={17} aria-hidden />
          <input type="search" placeholder="Search title, author or journal" aria-label="Search publications" value={query} onChange={e => setQuery(e.target.value)} />
        </label>
        <select aria-label="Publication year" value={year} onChange={e => setYear(e.target.value)}>
          <option value="">All years</option>
          {years.map(y => <option key={y} value={y}>{y}</option>)}
        </select>
        <span role="status">{visible.length} of {papers.length}</span>
      </div>}
      <p className={styles.legend}>* Corresponding or co-corresponding author</p>
      <ol className={styles.papers}>
        {visible.map(paper => <li key={paper.url ?? paper.title}>
          <span>{paper.year}</span>
          <div>
            {paper.kind && <p className={styles.kind}>{labels[paper.kind]}</p>}
            <h3>{paper.url ? <a href={paper.url} target="_blank" rel="noopener noreferrer">{paper.title}<ArrowUpRight size={19} aria-hidden /></a> : paper.title}</h3>
            <p className={styles.authors}>{paper.authors.split(/(\bS(?:QG)? Wang\b|\bW Shangqiguo\b)/g).map((author, index) =>
              author === "S Wang" || author === "SQG Wang" || author === "W Shangqiguo" ?
                <strong key={index}>{author}{paper.corresponding?.includes("Shang") ? "*" : ""}</strong> : author)}</p>
            <p className={styles.venue}>{paper.venue}</p>
          </div>
        </li>)}
      </ol>
      {all && !visible.length && <div className={styles.empty}>
        No matching publications. <button type="button" onClick={() => { setQuery(""); setYear(""); }}>Clear filters</button>
      </div>}
    </>
  );
}
