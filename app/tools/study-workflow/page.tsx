import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronDown } from "lucide-react";
import { createPageMetadata } from "../../data/site";
import { dataCollectionModes, studyReleaseChecklist, workflowPhases } from "../../data/studyWorkflow";
import styles from "../directory.module.css";

export const metadata = createPageMetadata({
  title: "Study guide",
  description: "Study planning, calibration, data collection and export for NeuraHear hearing assessments.",
  path: "/tools/study-workflow/",
});

export default function StudyWorkflowPage() {
  return (
    <div className={styles.guide}>
      <Link href="/tools/" className="nh-back"><ArrowLeft size={17} aria-hidden />Assessment tools</Link>
      <header className="nh-heading">
        <h1>Study guide</h1>
        <Link href="/tools/version-log/" className="nh-link">Version log <ArrowRight size={17} aria-hidden /></Link>
      </header>
      <ol className={styles.directory}>
        {workflowPhases.map(phase => <li key={phase.step} className={styles.phase}>
          <h2><span>{phase.step}</span> {phase.label}</h2>
          <p>{phase.text}</p>
        </li>)}
      </ol>
      <details className="nh-disclosure">
        <summary>Data collection options <ChevronDown size={18} aria-hidden /></summary>
        <div>
          {dataCollectionModes.map(mode => <section key={mode.label}>
            <h3>{mode.label}</h3>
            <p>{mode.data}</p>
            <ul>{mode.safeguards.map(item => <li key={item}>{item}</li>)}</ul>
          </section>)}
        </div>
      </details>
      <details className="nh-disclosure">
        <summary>Before recruitment <ChevronDown size={18} aria-hidden /></summary>
        <ul>{studyReleaseChecklist.map(item => <li key={item}>{item}</li>)}</ul>
      </details>
    </div>
  );
}
