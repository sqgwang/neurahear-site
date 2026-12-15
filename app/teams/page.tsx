import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { members, slugify, initials } from "@/data/team";
import { createPageMetadata } from "../data/site";
import styles from "./people.module.css";

export const metadata = createPageMetadata({
  title: "Team",
  description: "Meet the researchers at HK Audiology Group.",
  path: "/teams/",
});

export default function TeamsPage() {
  return <>
    <header className="nh-heading"><h1>Our team</h1></header>
    <ul className={styles.people}>
      {members.map(member => {
        const slug = member.slug ?? slugify(member.name);
        return <li key={slug}>
          <a href={member.externalLink || `/teams/${slug}/`}>
            {member.photo ?
              <Image src={`/images/teams/${member.photo}`} alt="" width={340} height={360} priority /> :
              <span className={styles.initials}>{initials(member.name)}</span>}
            <div>
              <h2>{member.name}</h2>
              <p className={styles.role}>{member.title}</p>
              <p>{member.affiliation}</p>
              <span className="nh-link">View profile <ArrowRight aria-hidden size={17} /></span>
            </div>
          </a>
        </li>;
      })}
    </ul>
  </>;
}
