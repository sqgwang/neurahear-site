import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import styles from "../profile.module.css";
import Link from 'next/link'
import Image from 'next/image'
import type { Metadata } from 'next'
import { members, slugify } from '@/data/team'
import { notFound } from 'next/navigation'
import { createPageMetadata } from '@/app/data/site'
import { ShangProfile, profileMetadata } from '../ShangProfile'

export async function generateStaticParams() {
  return members
    .filter(m => !m.externalLink)  // Only generate pages for internal profiles
    .map((m) => ({ slug: m.slug ?? slugify(m.name) }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const resolvedParams = await params;
  const member = members.find((m) => (m.slug ?? slugify(m.name)) === resolvedParams.slug);

  if (!member || member.externalLink) {
    return createPageMetadata({
      title: "Team Member",
      description: "HK Audiology Group team member profile.",
      path: `/teams/${resolvedParams.slug}/`,
    });
  }

  if (resolvedParams.slug === 'shang-wang') return profileMetadata
  return createPageMetadata({
    title: member.name,
    description: `${member.name}${member.title ? `, ${member.title}` : ""}${member.affiliation ? ` at ${member.affiliation}` : ""}. HK Audiology Group team profile.`,
    path: `/teams/${resolvedParams.slug}/`,
  });
}

export default async function MemberPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params
  const member = members.find((m) => (m.slug ?? slugify(m.name)) === resolvedParams.slug)

  if (!member || member.externalLink) return notFound()

  if (resolvedParams.slug === 'shang-wang') return <ShangProfile />

  return (
    <article className={styles.profile} id="about">
      <Link href="/teams/" className="nh-back"><ArrowLeft aria-hidden size={16} />Team</Link>
      <header className={styles.intro}>
        <div className={styles.identity}>
          <h1>{member.name}</h1>
          {member.slug === "dicky-mo" && <p className={styles.chinese}>Changgeng Mo</p>}
        </div>
        {member.photo && <Image className={styles.portrait} src={`/images/teams/${member.photo}`}
          alt={member.name} width={360} height={400} priority />}
        <div className={styles.position}>
          <p>{member.title}</p>
          {member.affiliation}
        </div>
        {member.slug === "dicky-mo" && <p className={styles.lead} id="research">
          I study how language models can help audiologists make clinical decisions. I also evaluate hearing aids using both listening tests and people’s accounts of their experiences.
        </p>}
        <div className={styles.contacts}>
          {member.email && <a href={`mailto:${member.email}`}>{member.email}</a>}
          {member.googleScholar && <a href={member.googleScholar}>Google Scholar <ArrowUpRight size={16} aria-hidden /></a>}
          <Link href="/publications/">Group publications <ArrowRight aria-hidden size={16} /></Link>
        </div>
      </header>
      {member.slug === "dicky-mo" && <section id="background" className={`${styles.block} ${styles.split} ${styles.bio}`}>
        <h2>Biography</h2>
        <div className={styles.prose}>
          <p>I hold a PhD in Auditory Science and earned my BSc in Audiology at Hallym University in South Korea. I am a licensed audiologist in South Korea and conducted postdoctoral research in the Department of Otorhinolaryngology, Head and Neck Surgery at the Chinese University of Hong Kong.</p>
          <p>I have severe hearing loss in both ears. My experience as a hearing aid user shapes the questions I ask about how well these devices work in daily life.</p>
        </div>
      </section>}
    </article>
  )
}
