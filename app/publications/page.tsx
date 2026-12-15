import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import {
  PUBLICATIONS_LAST_UPDATED,
  SCHOLAR_METRICS_LAST_UPDATED,
  getPublicationSignalStats,
  getPublicationStats,
  publications,
  scholarProfiles,
} from "../data/publications";
import { createPageMetadata } from "../data/site";
import { PublicationArchive } from "./PublicationArchive";
import styles from "./publications.module.css";

export const metadata = createPageMetadata({
  title: "Publications",
  description: "Journal articles, conference papers and preprints by Shangqiguo Wang and Changgeng Mo on AI in hearing care, hearing assessment and clinical audiology.",
  path: "/publications/",
});

export default function Publications() {
  const stats = getPublicationStats();
  const metrics = [
    ["Research outputs", stats.total],
    ["Journal articles", stats.articles],
    ["Preprints", stats.preprints],
    ["Citations", stats.citationTotal],
  ];

  return (
    <div className={styles.library}>
      <header className={styles.intro}>
        <div>
          <h1>Publications</h1>
          <p><Link href="/teams/shang-wang/">Shangqiguo Wang</Link> and <Link href="/teams/dicky-mo/">Changgeng Mo</Link></p>
        </div>
        <span>Updated {PUBLICATIONS_LAST_UPDATED}</span>
      </header>
      <dl className={styles.metrics}>
        {metrics.map(([label, count]) => <div key={label}><dt>{label}</dt><dd>{count}</dd></div>)}
      </dl>
      <div className={styles.columns}>
        <PublicationArchive papers={publications} authors={scholarProfiles.map(({ key, name }) => ({ key, name }))} />
        <aside className={styles.sidebar}>
          <h2>Google Scholar</h2>
          {scholarProfiles.map(profile => (
            <a key={profile.key} href={profile.url} target="_blank" rel="noopener noreferrer" className={styles.scholar}>
              <div className={styles.identity}>
                <Image src={profile.photo} width={48} height={48} alt="" />
                <h3>{profile.name}<ArrowUpRight aria-hidden size={16} /></h3>
              </div>
              <p>{profile.role}</p>
              <dl>
                <div><dt>Citations</dt><dd>{profile.citations}</dd></div>
                <div><dt>h-index</dt><dd>{profile.hIndex}</dd></div>
                <div><dt>Items</dt><dd>{profile.listed}</dd></div>
              </dl>
            </a>
          ))}
          <p className={styles.note}>Scholar counts as of {SCHOLAR_METRICS_LAST_UPDATED}. The group total counts shared work once and excludes records without verified citation data.</p>
          <h2>Research topics</h2>
          <dl className={styles.topics}>
            {getPublicationSignalStats().map(topic => <div key={topic.key}><dt>{topic.label}</dt><dd>{topic.count}</dd></div>)}
          </dl>
          <p className={styles.note}>Topics are based on keywords and may overlap.</p>
        </aside>
      </div>
    </div>
  );
}
