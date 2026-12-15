export type NewsType = "Publication" | "Tool" | "Conference" | "Seminar" | "Group update";

export type NewsItem = {
  id: string;
  date: string;
  dateLabel?: string;
  type: NewsType;
  title: string;
  summary: string;
  href?: string;
};

export const RECENT_NEWS_MONTHS = 6;

export const newsItems: NewsItem[] = [
  {
    id: "shangqiguo-wang-profile",
    date: "2026-12-15",
    type: "Group update",
    title: "Shangqiguo Wang’s academic profile is now on NeuraHear",
    summary: "Explore Shang’s work on AI in hearing care, hearing and cognition, and digital assessment at The University of Hong Kong.",
    href: "/teams/shang-wang/",
  },
  {
    id: "audible-contrast-threshold",
    date: "2026-12-08",
    type: "Publication",
    title: "How does auditory contrast sensitivity vary with age and hearing?",
    summary: "A study in Trends in Hearing evaluates the Audible Contrast Threshold test across a range of ages and hearing thresholds.",
    href: "https://doi.org/10.1177/23312165261515556",
  },
  {
    id: "tinnitus-mindfulness",
    date: "2026-11-16",
    type: "Publication",
    title: "Mindfulness and tinnitus distress",
    summary: "A systematic review in JSLHR examines the evidence for mindfulness interventions and how clearly studies describe them.",
    href: "https://doi.org/10.1044/2026_JSLHR-26-00341",
  },
  {
    id: "extended-high-frequency-speech",
    date: "2026-11-11",
    type: "Publication",
    title: "What can extended high frequencies tell us about listening in noise?",
    summary: "A Hearing Research study asks what extended high-frequency audiometry adds to conventional hearing tests.",
    href: "https://doi.org/10.1016/j.heares.2026.109868",
  },
  {
    id: "hearing-aid-fitting-trial",
    date: "2026-10-19",
    type: "Publication",
    title: "Support for older adults fitting over-the-counter hearing aids",
    summary: "A randomized trial in Nature Communications compares self-fitting with support from primary care physicians or remote audiologists.",
    href: "https://doi.org/10.1038/s41467-026-78833-x",
  },
  {
    id: "large-language-models-hearing-care-preprint",
    date: "2026-10-18",
    type: "Publication",
    title: "Preprint: Large Language Models in Hearing Care",
    summary: "A scoping review of how large language models are being evaluated in hearing care. Posted on Research Square, not peer reviewed.",
    href: "https://doi.org/10.21203/rs.3.rs-11384026/v1",
  },
  {
    id: "multimodal-ai-audiometry-reporting",
    date: "2026-10-01",
    type: "Publication",
    title: "Audiologist-guided multimodal AI for audiometry and tympanometry reporting",
    summary:
      "Published in Journal of Medical Systems: evaluation of AI-assisted audiometric image transcription, clinical interpretation, and reporting.",
    href: "https://doi.org/10.1007/s10916-026-02463-5",
  },
  {
    id: "bilingual-ai-audiologist-preprint",
    date: "2026-09-26",
    type: "Publication",
    title: "Preprint: a bilingual AI audiologist evaluated in simulated consultations",
    summary:
      "An arXiv preprint on a bilingual AI audiologist evaluated in simulated consultations. Version 2 was posted on October 13, 2026. This work has not been peer reviewed.",
    href: "https://arxiv.org/abs/2609.32220",
  },
  {
    id: "audiologybench-jmir",
    date: "2026-09-11",
    type: "Publication",
    title: "AUDIOLOGYBENCH published in Journal of Medical Internet Research",
    summary:
      "A benchmark development and validation study evaluating large language models on clinical audiology knowledge, research evidence, and multimodal cases.",
    href: "https://doi.org/10.2196/94755",
  },
  {
    id: "wca-2026-seoul",
    date: "2026-05-24",
    dateLabel: "May 24-27, 2026",
    type: "Conference",
    title: "HK Audiology Group will attend WCA 2026 Seoul",
    summary:
      "We will join the 37th World Congress of Audiology in Seoul, Korea, a global meeting focused on the future of audiology.",
    href: "https://www.wca2026seoul.com/",
  },
  {
    id: "hfeq-mandarin-preview",
    date: "2026-05-06",
    type: "Tool",
    title: "HFEQ-Mandarin research preview added to the assessment platform",
    summary:
      "A browser-based research-preview workflow now supports HFEQ-Mandarin item entry, raw domain profiling, and JSON/CSV export.",
    href: "/tools/hfeq-mandarin/",
  },
  {
    id: "platform-reframe",
    date: "2026-05-06",
    type: "Group update",
    title: "Research group theme updated: AI-enabled hearing care and digital assessment",
    summary:
      "The website now presents iDIN, PROMs, and future tools as part of a broader AI-enabled hearing-care assessment platform.",
    href: "/tools/",
  },
  {
    id: "language-audio-expansion",
    date: "2026-05-05",
    type: "Tool",
    title: "New DIN language audio tracks and digit optimization workflows added",
    summary:
      "Taiwanese and American English audio tracks were added, with American English correction levels prepared for sequence synthesis.",
    href: "/tools/digit-in-noise-test/",
  },
  {
    id: "democratizing-audiology-education",
    date: "2026-05-02",
    type: "Publication",
    title: "Democratizing Audiology Education: How Generative Artificial Intelligence Can Bridge the Global Resource Gap",
    summary:
      "A Hearing Journal article by Changgeng Mo and Shangqiguo Wang on how generative AI may broaden access to audiology education.",
    href: "/publications/",
  },
  {
    id: "ai-audiologists-china",
    date: "2026-04-23",
    dateLabel: "Apr 2026",
    type: "Publication",
    title: "Perspectives of audiologists in China on artificial intelligence in clinical practice and professional identity",
    summary:
      "A qualitative study on how audiologists in China view AI in clinical practice, professional identity, and future hearing-care work.",
    href: "/publications/",
  },
  {
    id: "second-language-exposure-idin",
    date: "2026-04-02",
    dateLabel: "Apr 2026",
    type: "Publication",
    title: "Effects of second language exposure on the integrated digits-in-noise test in Cantonese non-native speakers",
    summary:
      "An International Journal of Audiology article examining second-language exposure effects on iDIN performance.",
    href: "/publications/",
  },
  {
    id: "chatbot-timeliness-prompt",
    date: "2026-01-10",
    dateLabel: "2026",
    type: "Publication",
    title: "Evaluation of AI chatbots in hearing health: model timeliness and prompt design matter",
    summary:
      "A publication highlighting practical considerations for using AI chatbots in hearing-health information and support.",
    href: "/publications/",
  },
  {
    id: "reference-aware-sfm-layers",
    date: "2026-01-08",
    dateLabel: "2026",
    type: "Publication",
    title: "Reference-aware SFM layers for intrusive intelligibility prediction",
    summary:
      "An ICASSP 2026 contribution on speech foundation model layers for intelligibility prediction.",
    href: "/publications/",
  },
  {
    id: "multiple-speech-enhancers",
    date: "2026-01-07",
    dateLabel: "2026",
    type: "Publication",
    title: "Leveraging multiple speech enhancers for non-intrusive intelligibility prediction for hearing-impaired listeners",
    summary:
      "An ICASSP 2026 contribution on non-intrusive intelligibility prediction using multiple speech enhancers.",
    href: "/publications/",
  },
  {
    id: "monitor-hearing-era",
    date: "2026-02-01",
    dateLabel: "2026 Feb",
    type: "Publication",
    title: "Now Is the Era When Everyone Can Easily Measure and Monitor Hearing",
    summary:
      "A Hearing Journal article framing accessible hearing measurement and monitoring as a practical opportunity for hearing care.",
    href: "/publications/",
  },
];

export function sortNews(items: NewsItem[] = newsItems) {
  return [...items].sort((a, b) => b.date.localeCompare(a.date));
}

export function getRecentNews(referenceDate = new Date(), months = RECENT_NEWS_MONTHS) {
  const cutoff = new Date(referenceDate);
  cutoff.setMonth(cutoff.getMonth() - months);
  return sortNews().filter((item) => new Date(`${item.date}T00:00:00`) >= cutoff);
}

export function getNewsTypeCounts(items: NewsItem[] = newsItems) {
  return sortNews(items).reduce(
    (counts, item) => {
      counts[item.type] += 1;
      return counts;
    },
    {
      Publication: 0,
      Tool: 0,
      Conference: 0,
      Seminar: 0,
      "Group update": 0,
    } satisfies Record<NewsType, number>,
  );
}

export function groupNewsByYear(items: NewsItem[] = newsItems) {
  const groups = new Map<string, NewsItem[]>();

  sortNews(items).forEach((item) => {
    const year = item.date.slice(0, 4);
    groups.set(year, [...(groups.get(year) || []), item]);
  });

  return Array.from(groups.entries()).map(([year, entries]) => ({ year, entries }));
}
