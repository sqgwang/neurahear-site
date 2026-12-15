import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { PUBLICATIONS_LAST_UPDATED, publications, scholarProfiles } from "../data/publications";
import { createPageMetadata } from "../data/site";
import { PublicationArchive } from "./PublicationArchive";
import styles from "./publications.module.css";

export const metadata = createPageMetadata({
  title: "Publications",
  description: "Journal articles, conference papers and preprints by Shangqiguo Wang and Changgeng Mo on AI in hearing care, hearing assessment and clinical audiology.",
  path: "/publications/",
});

export default function Publications() {
  return (
    <>
      <header className="nh-heading">
        <h1>Publications</h1>
        <span className={styles.date}>Updated {PUBLICATIONS_LAST_UPDATED}</span>
      </header>
      <div className={styles.columns}>
        <PublicationArchive papers={publications} authors={scholarProfiles.map(({ key, name }) => ({ key, name }))} />
        <aside className={styles.sidebar}>
          <h2>Google Scholar</h2>
          {scholarProfiles.map(profile => (
            <a key={profile.key} href={profile.url} target="_blank" rel="noopener noreferrer" className={styles.scholar}>
              <Image src={profile.photo} width={48} height={48} alt="" />
              <div>
                <h3>{profile.name}<ArrowUpRight aria-hidden size={16} /></h3>
                <span>{profile.citations} citations · h-index {profile.hIndex}</span>
              </div>
            </a>
          ))}
        </aside>
      </div>
    </>
  );
}
