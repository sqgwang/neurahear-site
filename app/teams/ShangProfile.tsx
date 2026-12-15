import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUp, ArrowUpRight, AudioLines, BrainCircuit, FileDown, Mail, MessagesSquare } from "lucide-react";
import { absoluteUrl } from "../data/site";
import { awards, education, featuredDois, personalPublications, profile, service, type ProfileEntry } from "../data/shang";
import { newsItems, sortNews } from "../data/news";
import { CopyAction, ProfileNav, PublicationsList } from "./ProfileControls";
import "@fontsource-variable/newsreader";
import styles from "./profile.module.css";

const canonical = absoluteUrl(profile.path);
const title = `${profile.name}, PhD | ${profile.title} at HKU`;
const description = `${profile.name} (${profile.chineseName}), ${profile.title} at ${profile.affiliation}. AI in hearing care, digital hearing assessment and cognitive hearing science.`;
const shareImage = absoluteUrl("/images/teams/shangqiguo-wang-profile.png");

export const profileMetadata: Metadata = {
  title,
  description,
  authors: [{ name: profile.name, url: canonical }],
  creator: profile.name,
  publisher: "NeuraHear",
  keywords: [profile.name, "Shang Wang", profile.chineseName, "HKU", "audiology", "AI in hearing care", "iDIN", "digital hearing assessment"],
  alternates: { canonical },
  openGraph: {
    type: "profile", firstName: "Shangqiguo", lastName: "Wang", url: canonical,
    siteName: "NeuraHear", title, description,
    images: [{ url: shareImage, width: 1200, height: 630, alt: title }],
  },
  twitter: { card: "summary_large_image", title, description, images: [shareImage] },
};

const schema = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: canonical,
  mainEntity: {
    "@type": "Person", "@id": `${canonical}#person`, url: canonical,
    name: profile.name, alternateName: ["Shang Wang", profile.chineseName, "王尚齐郭"],
    givenName: "Shangqiguo", familyName: "Wang", honorificSuffix: "PhD",
    jobTitle: profile.title, email: profile.email, image: absoluteUrl(profile.photo),
    description: profile.bio, worksFor: { "@type": "CollegeOrUniversity", name: profile.affiliation, url: "https://www.hku.hk/" },
    affiliation: { "@type": "ResearchOrganization", name: "Virtual Hearing Lab", url: "https://virtualhearinglab.org/" },
    alumniOf: education.map(([, name]) => ({ "@type": "CollegeOrUniversity", name })),
    sameAs: [profile.orcid, profile.googleScholar, profile.linkedin],
    knowsAbout: ["AI in hearing care", "Speech perception in noise", "Cognitive hearing science", "Digital hearing assessment"],
  },
};

const updates = sortNews(newsItems).filter(item => item.type === "Publication" &&
  personalPublications.some(paper => paper.url === item.href)).slice(0, 4);

function RecordList({ entries }: { entries: ProfileEntry[] }) {
  return <ul className={styles.records}>
    {entries.map(entry => (
      <li key={entry.title}>
        <span>{entry.date}</span>
        <div>
          {entry.url ? <a href={entry.url}>{entry.title}<ArrowUpRight aria-hidden size={16} /></a> : <strong>{entry.title}</strong>}
          <p>{entry.detail}</p>
        </div>
      </li>
    ))}
  </ul>;
}

export function ShangProfile() {
  return (
    <article id="about" className={styles.profile}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <header className={styles.intro}>
        <div className={styles.identity}>
          <h1>{profile.name}<span>, PhD</span></h1>
          <p className={styles.chinese} lang="zh-Hant">{profile.chineseName}</p>
        </div>
        <Image className={styles.portrait} src={profile.photo} alt={profile.name} width={1036} height={1089} priority />
        <div className={styles.position}>
          <p>{profile.title}</p>
          <a href={profile.facultyUrl}>{profile.faculty}</a>, <span>{profile.affiliation}</span>
        </div>
        <p className={styles.lead}>
          I’m an audiologist and hearing scientist. I study how AI can help clinicians interpret hearing tests and explain results to patients. I also develop digital tools to assess how people follow speech in noise and communicate in everyday life.
        </p>
        <div className={styles.contacts}>
          <a className={styles.mail} href={`mailto:${profile.email}`}><Mail size={17} aria-hidden />{profile.email}</a>
          <a href={profile.googleScholar}>Google Scholar<ArrowUpRight size={15} aria-hidden /></a>
          <a href={profile.orcid}>ORCID<ArrowUpRight size={15} aria-hidden /></a>
          <a href={profile.linkedin}>LinkedIn<ArrowUpRight size={15} aria-hidden /></a>
        </div>
      </header>

      <ProfileNav cv={profile.cv} url={profile.shortUrl} />

      <section className={styles.block} id="research">
        <h2>Research</h2>
        <div className={styles.research}>
          <div>
            <BrainCircuit size={30} strokeWidth={1.7} aria-hidden />
            <h3>AI in hearing care</h3>
            <p>Can a language model read an audiogram, notice missing information and explain its reasoning? My collaborators and I compare AI responses with audiologists’ judgments.</p>
            <Link href="/projects/ai-hearing-care/">Explore our AI research <ArrowRight size={16} aria-hidden /></Link>
          </div>
          <div>
            <AudioLines size={30} strokeWidth={1.7} aria-hidden />
            <h3>Digital hearing assessment</h3>
            <p>When someone misses a spoken digit, did they struggle to hear it or to remember it? I use the integrated Digit-in-Noise Test (iDIN) to study hearing and memory together.</p>
            <a href="/tools/digit-in-noise-test/">Explore iDIN <ArrowRight size={16} aria-hidden /></a>
          </div>
          <div>
            <MessagesSquare size={30} strokeWidth={1.7} aria-hidden />
            <h3>Everyday communication</h3>
            <p>Hearing difficulties can change who joins a conversation and who sits it out. I work on patient-reported measures of communication, participation and support in daily life.</p>
            <Link href="/tools/hfeq-mandarin/">Preview HFEQ-Mandarin <ArrowRight size={16} aria-hidden /></Link>
          </div>
        </div>
      </section>

      <section id="publications" className={styles.block}>
        <PublicationsList papers={personalPublications} featured={featuredDois} />
        <div className={styles.paperLinks}>
          <a href="https://hub.hku.hk/browse?type=author&value=Wang%2C+Shangqiguo">HKU Scholars Hub <ArrowUpRight size={16} aria-hidden /></a>
          <Link href="/publications/">Group publications <ArrowRight size={16} aria-hidden /></Link>
          <a href={profile.googleScholar}>Google Scholar <ArrowUpRight size={16} aria-hidden /></a>
        </div>
      </section>

      <section id="news" className={`${styles.block} ${styles.split}`}>
        <div><h2>Recent work</h2><Link className={styles.textLink} href="/news/">Group news <ArrowRight size={16} aria-hidden /></Link></div>
        <ul className={styles.records}>
          {updates.map(item => (
            <li key={item.id}>
              <time dateTime={item.date}>{new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(item.date))}</time>
              <a href={item.href}>{item.title} <ArrowUpRight size={16} aria-hidden /></a>
            </li>
          ))}
        </ul>
      </section>

      <section id="background" className={`${styles.block} ${styles.split}`}>
        <h2>Background</h2>
        <div className={styles.prose}>
          <p>I am a {profile.title} at {profile.affiliation}, where I also undertook postdoctoral research in the <a href={profile.unitUrl}>{profile.unit}</a>. I am an affiliate researcher with the <a href={profile.labUrl}>Virtual Hearing Lab</a>, a collaboration between the University of Colorado and the University of Pretoria.</p>
          <p>Before my PhD, I worked as a clinical audiologist in Singapore and Beijing. During my doctorate I spent six months at the <a href="https://www.deephearinglab.com/">Deep Hearing Lab</a> in the University of Cambridge’s MRC Cognition and Brain Sciences Unit. In 2025, I took part in the Johns Hopkins Cochlear Center Fellows Program in Aging, Hearing, and Public Health in Shanghai.</p>
          <dl className={styles.education}>
            {education.map(([degree, school]) => <div key={degree}><dt>{degree}</dt><dd>{school}</dd></div>)}
          </dl>
        </div>
      </section>

      <section className={`${styles.block} ${styles.split}`} id="awards">
        <h2>Awards &amp; funding</h2>
        <RecordList entries={awards} />
      </section>
      <section className={`${styles.block} ${styles.split}`} id="service">
        <h2>Professional service</h2>
        <RecordList entries={service} />
      </section>
      <section className={`${styles.block} ${styles.split}`} id="bio">
        <h2>Short bio</h2>
        <div className={styles.prose}>
          <p>{profile.bio}</p>
          <div className={styles.bioActions}>
            <CopyAction text={profile.bio} label="Copy bio" />
            <a href={profile.cv} download="Shangqiguo-Wang-Short-CV.pdf"><FileDown size={17} aria-hidden />Short CV (PDF)</a>
          </div>
        </div>
      </section>
      <footer className={styles.end}>
        <p>Personal academic profile maintained by {profile.name}.</p>
        <a href="#about">Back to top <ArrowUp size={16} aria-hidden /></a>
      </footer>
    </article>
  );
}
