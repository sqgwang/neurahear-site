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

  // Dicky Mo's detailed personal page
  if (resolvedParams.slug === 'dicky-mo') {
    return (
      <div className="max-w-5xl mx-auto">
        {/* Header with photo */}
        <div className="flex flex-col md:flex-row gap-8 mb-12 p-8 bg-gradient-to-br from-slate-50 to-white rounded-lg border border-slate-200 shadow-lg relative overflow-hidden">
          
          <div className="relative">
            <Image
              src="/images/teams/dicky_mo.jpg"
              alt="Dicky Mo"
              width={256}
              height={256}
              priority
              className="h-64 w-64 rounded-lg object-cover shadow-xl ring-4 ring-white"
            />
          </div>
          <div className="flex-1 relative z-10">
            <h1 className="text-5xl mb-3 font-bold text-slate-900">Dicky Mo</h1>
            <p className="text-xl text-blue-600 font-bold mb-2 uppercase tracking-wide">Audiology Researcher</p>
            <p className="text-lg text-slate-600 mb-6 leading-relaxed font-medium">
              Orka Labs
            </p>
            
            {/* Social Links with Icons */}
            <div className="flex flex-wrap gap-3">
              {member.googleScholar && (
                <a
                  href={member.googleScholar}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-white text-slate-700 border border-slate-200 rounded-lg hover:border-blue-300 hover:text-blue-600 transition text-sm font-medium shadow-sm"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M5.242 13.769L0 9.5 12 0l12 9.5-5.242 4.269C17.548 11.249 14.978 9.5 12 9.5c-2.977 0-5.548 1.748-6.758 4.269zM12 10a7 7 0 1 0 0 14 7 7 0 0 0 0-14z"/>
                  </svg>
                  Google Scholar
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Table of Contents Navigation */}
        <nav className="mb-12 p-4 bg-white rounded-lg border border-slate-200 shadow-sm sticky top-4 z-50 backdrop-blur-md bg-white/90">
          <div className="flex flex-wrap gap-2 justify-center md:justify-start">
            <a href="#about" className="px-4 py-2 rounded-md text-slate-600 hover:bg-blue-50 hover:text-blue-700 transition-all duration-300 text-sm font-bold">
              About
            </a>
            <a href="#research" className="px-4 py-2 rounded-md text-slate-600 hover:bg-blue-50 hover:text-blue-700 transition-all duration-300 text-sm font-bold">
              Research
            </a>
            <a href="#background" className="px-4 py-2 rounded-md text-slate-600 hover:bg-blue-50 hover:text-blue-700 transition-all duration-300 text-sm font-bold">
              Background
            </a>
          </div>
        </nav>

        {/* About */}
        <section id="about" className="mb-12 scroll-mt-24 p-8 bg-white rounded-lg border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
          <h2 className="text-2xl font-bold mb-6 pb-4 border-b border-slate-100 flex items-center gap-3 text-slate-900">
            <span className="w-2 h-8 bg-blue-500 rounded-full"></span>
            About Me
          </h2>
          <p className="text-lg leading-relaxed mb-4 text-slate-700">
            I am an audiology researcher at Orka Labs, where my work bridges the gap between artificial intelligence and clinical audiology. My research focuses on three core areas: developing and evaluating large language model (LLM) applications for audiological practice, assessing AI-driven clinical decision support systems, and advancing methodologies for both subjective and objective hearing aid evaluation.
          </p>
        </section>

        {/* Research */}
        <section id="research" className="mb-12 scroll-mt-24 p-8 bg-white rounded-lg border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
          <h2 className="text-2xl font-bold mb-6 pb-4 border-b border-slate-100 flex items-center gap-3 text-slate-900">
            <span className="w-2 h-8 bg-blue-500 rounded-full"></span>
            Current Research
          </h2>
          <p className="text-lg leading-relaxed text-slate-700">
            My current research investigates the integration of AI technologies into audiological practice. I develop and evaluate LLM-based tools for clinical audiology, exploring how these technologies can enhance diagnostic accuracy and clinical decision-making. Additionally, I work on comprehensive evaluation frameworks for AI applications in hearing healthcare, examining both their clinical validity and practical utility in real-world settings.
          </p>
        </section>

        {/* Background */}
        <section id="background" className="mb-12 scroll-mt-24 p-8 bg-white rounded-lg border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
          <h2 className="text-2xl font-bold mb-6 pb-4 border-b border-slate-100 flex items-center gap-3 text-slate-900">
            <span className="w-2 h-8 bg-blue-500 rounded-full"></span>
            Background
          </h2>
          <p className="text-lg leading-relaxed mb-4 text-slate-700">
            I hold a PhD in Auditory Science from the Faculty of Education at the University of Hong Kong, and earned my BSc in Audiology from Hallym University in South Korea. I am a licensed audiologist in South Korea and conducted postdoctoral research in the Department of Otorhinolaryngology, Head and Neck Surgery at the Chinese University of Hong Kong.
          </p>
          <p className="text-lg leading-relaxed text-slate-700">
            As someone with bilateral severe hearing loss and extensive personal experience as a hearing aid user, I bring both professional expertise and lived experience to my research, informing a more nuanced and patient-centered approach to audiology innovation.
          </p>
        </section>

        <div className="mt-12 pt-8 border-t border-slate-200">
          <Link href="/teams" className="inline-flex items-center gap-2 text-slate-500 hover:text-blue-600 transition-colors font-medium">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
            Back to team
          </Link>
        </div>
      </div>
    )
  }

  // Default page for other members
  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-4xl font-bold mb-4">{member.name}</h1>
      {member.title && <p className="text-xl text-gray-600 mb-2">{member.title}</p>}
      {member.affiliation && <p className="text-lg text-gray-700 mb-6">{member.affiliation}</p>}
      {member.email && (
        <a href={`mailto:${member.email}`} className="text-blue-600 hover:underline">
          {member.email}
        </a>
      )}
      <div className="mt-8">
        <Link href="/teams" className="text-blue-600 hover:underline">← Back to team</Link>
      </div>
    </div>
  )
}
