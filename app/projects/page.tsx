import { ArrowRight, ArrowUpRight } from "lucide-react";
import { researchAreas } from "../data/research";
import { createPageMetadata } from "../data/site";
import styles from "./research.module.css";

export const metadata = createPageMetadata({
  title: "Research",
  description: "Research on AI in hearing care, hearing and cognition, communication in daily life and hearing services in China.",
  path: "/projects/",
});

export default function Projects() {
  return (
    <>
      <header className="nh-heading"><h1>Research</h1></header>
      {researchAreas.map(({ title, description, id, icon: Icon, action, href, paper }) => (
        <section className={styles.area} id={id} key={id}>
          <div>
            <Icon aria-hidden size={29} strokeWidth={1.6} />
            <h2>{title}</h2>
          </div>
          <div>
            <p>{description}</p>
            <div className={styles.links}>
              <a href={href} className="nh-link">{action}<ArrowRight size={17} aria-hidden /></a>
              <a href={`https://doi.org/${paper}`} className="nh-link" target="_blank" rel="noopener noreferrer"
                aria-label={`Related paper: ${title}`}>Related paper <ArrowUpRight size={17} aria-hidden /></a>
            </div>
          </div>
        </section>
      ))}
    </>
  );
}
