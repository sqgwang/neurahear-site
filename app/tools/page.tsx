import Link from "next/link";
import { ArrowRight, ArrowUpRight, ChevronDown } from "lucide-react";
import { toolItems } from "../data/tools";
import { createPageMetadata } from "../data/site";
import styles from "./directory.module.css";

export const metadata = createPageMetadata({
  title: "Assessment tools",
  description: "Hearing screening, integrated Digit-in-Noise Test, digit optimization and the HFEQ-Mandarin questionnaire.",
  path: "/tools/",
});

export default function Tools() {
  return <>
    <header className="nh-heading">
      <h1>Assessment tools</h1>
      <div className={styles.links}>
        <Link href="/tools/study-workflow/" className="nh-link">Study guide <ArrowRight size={16} aria-hidden /></Link>
        <Link href="/tools/version-log/" className="nh-link">Version log <ArrowRight size={16} aria-hidden /></Link>
      </div>
    </header>
    <div className={styles.directory}>
      {toolItems.filter(tool => tool.assessmentPathway).map(tool => (
        <article className={styles.tool} key={tool.title}>
          <div>
            <div className={tool.status === "Live" ? "nh-label" : styles.validation}>{tool.status}</div>
            <h2>{tool.title}</h2>
          </div>
          <div>
            <p>{tool.description}</p>
            <p className={styles.storage}>{tool.data}</p>
            <details className="nh-disclosure">
              <summary>Outputs and version <ChevronDown size={16} aria-hidden /></summary>
              <div><p>{tool.output}</p><p>{tool.version}</p></div>
            </details>
          </div>
          {tool.href && <a className="nh-button" href={tool.href} target="_blank" rel="noopener noreferrer">
            {tool.cta}<ArrowUpRight size={17} aria-hidden />
          </a>}
        </article>
      ))}
    </div>
    <div className={styles.links}>
      <Link href="/projects/ai-hearing-care/" className="nh-link">AI research <ArrowRight size={16} aria-hidden /></Link>
      <Link href="/contact/" className="nh-link">Research enquiries <ArrowRight size={16} aria-hidden /></Link>
    </div>
  </>;
}
