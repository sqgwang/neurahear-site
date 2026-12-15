import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronDown } from "lucide-react";
import { toolReleaseNotes } from "../../data/tools";
import { createPageMetadata } from "../../data/site";
import styles from "../directory.module.css";

export const metadata = createPageMetadata({
  title: "Tool version log",
  description: "Release notes and data handling for NeuraHear assessment tools.",
  path: "/tools/version-log/",
});

export default function ToolVersionLogPage() {
  return (
    <div className={styles.guide}>
      <Link href="/tools/" className="nh-back"><ArrowLeft size={17} aria-hidden />Assessment tools</Link>
      <header className="nh-heading">
        <h1>Tool version log</h1>
        <Link href="/tools/study-workflow/" className="nh-link">Study guide <ArrowRight size={17} aria-hidden /></Link>
      </header>
      <div className={styles.directory}>
        {toolReleaseNotes.map(note => (
          <details key={note.date + note.title} className={`nh-disclosure ${styles.entry}`}>
            <summary>
              <time dateTime={note.date}>{note.date}</time>
              <span>{note.title}</span>
              <ChevronDown size={19} aria-hidden />
            </summary>
            <div>
              <p className="nh-label">{note.status} · {note.version}</p>
              <p>{note.summary}</p>
              <ul>{note.changes.map(change => <li key={change}>{change}</li>)}</ul>
              <p>{note.dataBoundary}</p>
              {note.href && <a href={note.href} className="nh-link">{note.tool}<ArrowRight size={17} aria-hidden /></a>}
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
