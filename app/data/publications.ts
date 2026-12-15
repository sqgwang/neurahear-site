import { shang } from "@/data/team";

export type ProfileKey = "Shang" | "Dicky";

export type Publication = {
  title: string;
  authors: string;
  venue: string;
  year: number;
  citations: number | null;
  profiles: ProfileKey[];
  // Profile-specific Google Scholar IDs for verified English journal articles.
  scholarArticleIds?: Partial<Record<ProfileKey, string>>;
  url?: string;
  kind?: "preprint" | "abstract" | "thesis";
  corresponding?: ProfileKey[];
};

export const PUBLICATIONS_LAST_UPDATED = "December 15, 2026";
export const SCHOLAR_METRICS_LAST_UPDATED = "September 4, 2026";

export const scholarProfiles: Array<{
  key: ProfileKey;
  name: string;
  role: string;
  citations: number;
  listed: number;
  url: string;
}> = [
  {
    key: "Shang",
    name: shang.name,
    role: `${shang.title}, ${shang.affiliation}`,
    citations: 142,
    listed: 23,
    url: shang.googleScholar,
  },
  {
    key: "Dicky",
    name: "Changgeng Mo",
    role: "Orka Labs Inc",
    citations: 53,
    listed: 16,
    url: "https://scholar.google.com/citations?user=R_Gt36wAAAAJ&hl=en",
  },
];

export const publicationSignals = [
  {
    key: "ai",
    label: "AI-enabled hearing care",
    description: "AI, chatbots, speech foundation models, speech enhancement, and model-evaluation work.",
    pattern: /(artificial intelligence|generative|chatgpt|chatbots|ai\b|large language model|llm\b|machine learning|foundation model|neural|asr|speech enhancers|intelligibility prediction)/i,
  },
  {
    key: "assessment",
    label: "Digital assessment",
    description: "Hearing screening, DIN/iDIN, speech-in-noise, cognitive screening, monitoring, and PROM-related assessment.",
    pattern: /(digit|idin|screening|assessment|measure|monitor|speech perception|speech recognition|speech-in-noise|audible contrast threshold|reading span|functioning|questionnaire)/i,
  },
  {
    key: "health-services",
    label: "Hearing-care systems",
    description: "Audiology education, workforce, professional identity, service roles, and hearing-health access.",
    pattern: /(education|audiologists|professional identity|clinical role|hospitals|hearing care|health|workforce|resource gap)/i,
  },
];

export const publications: Publication[] = [
  {
    title: "Clinical Evaluation of the Audible Contrast Threshold Test Across Age and Hearing Sensitivity",
    authors: "W Jiang, C Shen, Y Wang, X Lai, M Chen, J Qiu, W Lan, L Dai, MA Wang, Z Yan, W Liu, S Santurette, S Wang",
    venue: "Trends in Hearing 30, 23312165261515556",
    year: 2026,
    citations: null,
    profiles: ["Shang"],
    url: "https://doi.org/10.1177/23312165261515556",
    scholarArticleIds: { Shang: "_kc_bZDykSQC" },
  },
  {
    title: "Mindfulness-Based Interventions for Tinnitus Distress: A Systematic Review, Meta-Analysis, and Appraisal of Intervention Reporting",
    authors: "S Wang, X Dai, S Huang, Y Chen",
    venue: "Journal of Speech, Language, and Hearing Research 69(12), 6471-6491",
    year: 2026,
    citations: null,
    profiles: ["Shang"],
    corresponding: ["Shang"],
    url: "https://doi.org/10.1044/2026_JSLHR-26-00341",
    scholarArticleIds: { Shang: "ULOm3_A8WrAC" },
  },
  {
    title: "The incremental contribution of extended high-frequency thresholds to speech-in-noise performance",
    authors: "S Wang, C Shen, Y Wang, X Lai, M Chen, J Qiu, W Lan, L Dai, W Liu, W Jiang",
    venue: "Hearing Research 483, 109868 (online 2026, January 2027 issue)",
    year: 2026,
    citations: null,
    profiles: ["Shang"],
    url: "https://doi.org/10.1016/j.heares.2026.109868",
    scholarArticleIds: { Shang: "Zph67rFs4hoC" },
  },
  {
    title: "A randomized trial of supported versus self-fitting over-the-counter hearing aids in older adults",
    authors: "F Jiang, S Chen, A Dayimu, B Gopinath, Q Dong, DMP Jayakody, S Wang, Y Jia, AS Ssemata, C Opondo, Q Louw, S Shang, Y Yao, X Fu, H Wang, J Feng, H Zhang, L Xu",
    venue: "Nature Communications 17, 12100",
    year: 2026,
    citations: null,
    profiles: ["Shang"],
    url: "https://doi.org/10.1038/s41467-026-78833-x",
    scholarArticleIds: { Shang: "kNdYIx-mwKoC" },
  },
  {
    title: "Audiologist-Guided Multimodal AI for Pure-Tone Audiometry and Tympanometry Interpretation and Reporting",
    authors: "X Wu, X Shen, C Mo, S Shao, J Wang, S Wang",
    venue: "Journal of Medical Systems 50, 140",
    year: 2026,
    citations: null,
    profiles: ["Shang", "Dicky"],
    corresponding: ["Shang"],
    url: "https://doi.org/10.1007/s10916-026-02463-5",
    scholarArticleIds: { Shang: "3fE2CSJIrl8C" },
  },
  {
    title: "A bilingual AI audiologist built through rubric-guided playbook induction outperforms human audiologists in a blinded evaluation of simulated cases",
    authors: "L Li, C Mo, H Yu, C Lu, S Wang, MB Fitzgerald, SX Wang",
    venue: "arXiv preprint arXiv:2609.32220 (not peer reviewed)",
    year: 2026,
    citations: null,
    profiles: ["Shang", "Dicky"],
    url: "https://arxiv.org/abs/2609.32220",
    kind: "preprint",
  },
  {
    title: "Evaluating Large Language Models in Clinical Audiology (AUDIOLOGYBENCH): Benchmark Development and Validation Study",
    authors: "L Li, C Mo, H Zhou, H Yu, C Lu, S Wang, VM Athreya, MB Fitzgerald, SX Wang",
    venue: "Journal of Medical Internet Research 28, e94755",
    year: 2026,
    citations: null,
    profiles: ["Shang", "Dicky"],
    url: "https://doi.org/10.2196/94755",
    scholarArticleIds: { Shang: "5nxA0vEk-isC" },
  },
  {
    title: "From policy debate to empirical evidence: a proof-of-concept bibliometric and LLM-assisted abstract-level content analysis of OTC hearing aid research before and after FDA regulation",
    authors: "C Mo, V Manchaiah, JWA Wasmann, S Wang",
    venue: "International Journal of Audiology, 1-16",
    year: 2026,
    citations: 0,
    profiles: ["Shang", "Dicky"],
    corresponding: ["Shang"],
    url: "https://doi.org/10.1080/14992027.2026.2720841",
    scholarArticleIds: { Shang: "0EnyYjriUFMC" },
  },
  {
    title: "Development of the Mandarin Version of the Hearing and Functioning in Everyday Life Questionnaire",
    authors: "S Wang, Z Zheng, L Zhang, C Pang, H Zhao, W Jiang, Q Meng, Y Chen, LLN Wong, E Karlsson",
    venue: "Journal of Speech, Language, and Hearing Research 69(10), 5109-5125",
    year: 2026,
    citations: 0,
    profiles: ["Shang"],
    corresponding: ["Shang"],
    url: "https://doi.org/10.1044/2026_JSLHR-25-00604",
    scholarArticleIds: { Shang: "hqOjcs7Dif8C" },
  },
  {
    title: "Integrated digit-in-noise testing for hearing and cognitive screening",
    authors: "S Wang, LLN Wong, J Tung",
    venue: "Alzheimer's & Dementia 22(8), e71787",
    year: 2026,
    citations: 0,
    profiles: ["Shang"],
    corresponding: ["Shang"],
    url: "https://doi.org/10.1002/alz.71787",
    scholarArticleIds: { Shang: "UebtZRa9Y70C" },
  },
  {
    title: "Family needs of preschool children with hearing loss in a multi-provincial service-connected sample in China: a cross-sectional survey",
    authors: "C Mo, X Zheng",
    venue: "International Journal of Audiology, 1-12",
    year: 2026,
    citations: 0,
    profiles: ["Dicky"],
    url: "https://doi.org/10.1080/14992027.2026.2713965",
  },
  {
    title: "Quantifying What Better-Ear PTA4 Does Not Capture: High-Frequency and Asymmetric Classification Discordance in Two Independent Adult Population Samples from Germany and the United States",
    authors: "P Wang, C Mo, S Wang",
    venue: "Audiology Research 16(4), 111",
    year: 2026,
    citations: 0,
    profiles: ["Shang", "Dicky"],
    corresponding: ["Shang", "Dicky"],
    url: "https://doi.org/10.3390/audiolres16040111",
    scholarArticleIds: { Shang: "Se3iqnhoufwC" },
  },
  {
    title: "Democratizing Audiology Education: How Generative Artificial Intelligence Can Bridge the Global Resource Gap",
    authors: "C Mo, S Wang",
    venue: "The Hearing Journal 79(5), 1-4",
    year: 2026,
    citations: 0,
    profiles: ["Shang", "Dicky"],
    corresponding: ["Shang"],
    url: "https://doi.org/10.1097/01.HJ.0001193528.25979.17",
    scholarArticleIds: { Shang: "roLk4NBRz8UC" },
  },
  {
    title: "Perspectives of audiologists in China on artificial intelligence in clinical practice and professional identity: a qualitative study",
    authors: "S Wang, K Mou, J Wang, C Mo, X Shen, J Wang, W Zuo, Y Chen",
    venue: "BMC Medical Education 26(1), 916",
    year: 2026,
    citations: 0,
    profiles: ["Shang", "Dicky"],
    url: "https://doi.org/10.1186/s12909-026-09223-6",
    scholarArticleIds: { Shang: "LkGwnXOMwfcC" },
  },
  {
    title: "Effects of second language exposure on the integrated digits-in-noise test in Cantonese non-native speakers with normal hearing",
    authors: "S Wang, LLN Wong, A Li",
    venue: "International Journal of Audiology, 1-13",
    year: 2026,
    citations: 1,
    profiles: ["Shang"],
    url: "https://doi.org/10.1080/14992027.2026.2650507",
    scholarArticleIds: { Shang: "_FxGoFyzp5QC" },
  },
  {
    title: "Now Is the Era When Everyone Can Easily Measure and Monitor Hearing",
    authors: "S Wang, HE Cullington, NS Reed",
    venue: "The Hearing Journal 79(2), 1-3",
    year: 2026,
    citations: 0,
    profiles: ["Shang"],
    corresponding: ["Shang"],
    url: "https://doi.org/10.1097/01.HJ.0001180728.99038.a7",
    scholarArticleIds: { Shang: "ufrVoPGSRksC" },
  },
  {
    title: "Evaluation of AI chatbots in hearing health: model timeliness and prompt design matter",
    authors: "S Wang, C Mo",
    venue: "International Journal of Audiology 65(8), 992-995",
    year: 2026,
    citations: 1,
    profiles: ["Shang", "Dicky"],
    corresponding: ["Shang"],
    url: "https://doi.org/10.1080/14992027.2025.2606193",
    scholarArticleIds: { Shang: "eQOLeE2rZwMC" },
  },
  {
    title: "Reference-aware SFM layers for intrusive intelligibility prediction",
    authors: "H Yu, H Zhou, B Cao, C Mo, L Li, SX Wang",
    venue: "ICASSP 2026 - IEEE International Conference on Acoustics, Speech and Signal Processing",
    year: 2026,
    citations: 0,
    profiles: ["Dicky"],
  },
  {
    title: "Leveraging multiple speech enhancers for non-intrusive intelligibility prediction for hearing-impaired listeners",
    authors: "B Cao, L Li, H Yu, C Mo, H Zhou, SX Wang",
    venue: "ICASSP 2026 - IEEE International Conference on Acoustics, Speech and Signal Processing",
    year: 2026,
    citations: 0,
    profiles: ["Dicky"],
  },
  {
    title: "A preliminary comparison of 2-digit and 3-digit digit-in-noise tests in hearing screening",
    authors: "XL Shen, SQG Wang, LN Wong, X Wu, X Wang",
    venue: "Chinese Journal of Otorhinolaryngology Head and Neck Surgery 60(12), 1586-1592 (in Chinese)",
    year: 2025,
    citations: null,
    profiles: ["Shang"],
    url: "https://pubmed.ncbi.nlm.nih.gov/41429490/",
  },
  {
    title: "Integrated digit in noise test (iDIN) for rapid hearing and cognitive screening: a preliminary exploration",
    authors: "S Wang, LLN Wong, TY Pan",
    venue: "Age and Ageing 54(1), afaf009",
    year: 2025,
    citations: 5,
    profiles: ["Shang"],
    url: "https://doi.org/10.1093/ageing/afaf009",
    scholarArticleIds: { Shang: "Tyk-4Ss8FVUC" },
  },
  {
    title: "The effect of dialect and accent on digit perception in noise in young listeners with normal hearing",
    authors: "S Wang, LLN Wong, X Shen",
    venue: "Journal of Speech, Language, and Hearing Research 68(5), 2584-2596",
    year: 2025,
    citations: 3,
    profiles: ["Shang"],
    url: "https://doi.org/10.1044/2025_JSLHR-24-00472",
    scholarArticleIds: { Shang: "W7OEmFMy1HYC" },
  },
  {
    title: "Evaluating psychometric properties of the Cantonese integrated Digit-in-Noise Test: perhaps the 2-digit sequence can also be used for hearing screening",
    authors: "LLN Wong, S Wang, AIC Ieong, CMY Man, TY Pan",
    venue: "International Journal of Audiology 64(9), 952-957",
    year: 2025,
    citations: 2,
    profiles: ["Shang"],
    corresponding: ["Shang"],
    url: "https://doi.org/10.1080/14992027.2024.2424877",
    scholarArticleIds: { Shang: "zYLM7Y9cAGgC" },
  },
  {
    title: "Effects of speaker voice and digit optimization on the recognition of digits in noise by normal hearing and cochlear implant listeners",
    authors: "T Goehring, TN Dang, C Gaultier, S Wang",
    venue: "OSF",
    year: 2025,
    citations: 1,
    profiles: ["Shang"],
    url: "https://osf.io/preprints/osf/r4ejx_v1",
    kind: "preprint",
  },
  {
    title: "Integrated Digit-in-Noise Test: A Rapid Screening Tool for Hearing and Cognitive Function",
    authors: "L Wong, J Tung, S Wang",
    venue: "Innovation in Aging 9(Supplement_2), igaf122.4334",
    kind: "abstract",
    url: "https://doi.org/10.1093/geroni/igaf122.4334",
    year: 2025,
    citations: 0,
    profiles: ["Shang"],
  },
  {
    title: "Exploring the potential of using the integrated Digit-in-Noise Test as a measure of speech recognition in older hearing aid users",
    authors: "S Wang, LLN Wong",
    venue: "American Journal of Audiology 34(3), 581-594",
    year: 2025,
    citations: 0,
    profiles: ["Shang"],
    corresponding: ["Shang"],
    url: "https://doi.org/10.1044/2025_AJA-24-00264",
    scholarArticleIds: { Shang: "YsMSGLbcyi4C" },
  },
  {
    title: "Unveiling the best practices for applying speech foundation models to speech intelligibility prediction for hearing-impaired people",
    authors: "H Zhou, B Cao, C Mo, L Li, SX Wang",
    venue: "2025 IEEE Workshop on Applications of Signal Processing to Audio and Acoustics",
    year: 2025,
    citations: 7,
    profiles: ["Dicky"],
  },
  {
    title: "Intrusive Intelligibility Prediction with ASR Encoders",
    authors: "H Yu, H Zhou, B Cao, C Mo, L Li, SX Wang",
    venue: "Clarity-2025: The 6th Clarity Workshop on Improving Speech-in-Noise",
    year: 2025,
    citations: 4,
    profiles: ["Dicky"],
  },
  {
    title: "No audiogram: Leveraging existing scores for personalized speech intelligibility prediction",
    authors: "H Zhou, C Mo, B Cao, L Li, SX Wang",
    venue: "arXiv preprint arXiv:2506.02039",
    year: 2025,
    citations: 1,
    profiles: ["Dicky"],
    url: "https://arxiv.org/abs/2506.02039",
    kind: "preprint",
  },
  {
    title: "AECRN: A Unified Neural-Network for Improving Hearing Aid Speech Enhancement",
    authors: "B Cao, L Li, C Mo, H Zhou, SX Wang",
    venue: "2025 IEEE Workshop on Signal Processing Systems (SiPS), 1-5",
    year: 2025,
    citations: 0,
    profiles: ["Dicky"],
  },
  {
    title: "Exploring the performance of ChatGPT-4 in the Taiwan audiologist qualification examination: preliminary observational study highlighting the potential of AI chatbots in hearing care",
    authors: "S Wang, C Mo, Y Chen, X Dai, H Wang, X Shen",
    venue: "JMIR Medical Education 10(1), e55595",
    year: 2024,
    citations: 28,
    profiles: ["Shang", "Dicky"],
    url: "https://doi.org/10.2196/55595",
    scholarArticleIds: { Shang: "qjMakFHDy7sC" },
  },
  {
    title: "Development of the Mandarin digit-in-noise test and examination of the effect of the number of digits used in the test",
    authors: "S Wang, LLN Wong",
    venue: "Ear and Hearing 45(3), 572-582",
    year: 2024,
    citations: 19,
    profiles: ["Shang"],
    url: "https://doi.org/10.1097/AUD.0000000000001447",
    scholarArticleIds: { Shang: "u-x6o8ySG0sC" },
  },
  {
    title: "An exploration of the memory performance in older adult hearing aid users on the integrated digit-in-noise test",
    authors: "S Wang, LLN Wong",
    venue: "Trends in Hearing 28, 23312165241253653",
    year: 2024,
    citations: 6,
    profiles: ["Shang"],
    url: "https://doi.org/10.1177/23312165241253653",
    scholarArticleIds: { Shang: "UeHWp8X0CEIC" },
  },
  {
    title: "Development of the Mandarin reading span test and confirmation of its relationship with speech perception in noise",
    authors: "S Wang, LLN Wong, Y Chen",
    venue: "International Journal of Audiology 63(12), 1009-1018",
    year: 2024,
    citations: 4,
    profiles: ["Shang"],
    corresponding: ["Shang"],
    url: "https://doi.org/10.1080/14992027.2024.2305685",
    scholarArticleIds: { Shang: "9yKSN-GCB0IC" },
  },
  {
    title: "Recommendations for expanding the clinical role of audiologists in hospitals in Mainland China: insights from a survey-based study",
    authors: "S Wang, C Mo, C Zhao, X Shen, Y Chen",
    venue: "Perspectives of the ASHA Special Interest Groups 9(4), 1033-1038",
    year: 2024,
    citations: 5,
    profiles: ["Shang", "Dicky"],
    corresponding: ["Shang"],
    url: "https://doi.org/10.1044/2024_PERSP-24-00080",
    scholarArticleIds: { Shang: "IjCSPb-OGe4C" },
  },
  {
    title: "ABO blood group and cochlear function: evidence from a large sample size study",
    authors: "C Mo, TF Ma, B McPherson",
    venue: "International Journal of Audiology 63(2), 106-116",
    year: 2024,
    citations: 4,
    profiles: ["Dicky"],
  },
  {
    title: "Development and Validation of a Ningbo Dialect-Based Digit Triplet Test",
    authors: "X Shen, L Wong, L Yang, Y Shao, S Wang",
    venue: "Chinese Journal of Otology 21(3), 430-435 (in Chinese)",
    year: 2023,
    citations: null,
    profiles: ["Shang"],
    url: "https://hub.hku.hk/handle/10722/341809",
  },
  {
    title: "Development and validation of a Mandarin digit-in-noise test for screening hearing and cognitive function",
    authors: "S Wang",
    venue: "HKU Theses Online (HKUTO)",
    kind: "thesis",
    year: 2023,
    citations: 1,
    profiles: ["Shang"],
    url: "https://hub.hku.hk/handle/10722/341541",
  },
  {
    title: "Cochlear function in individuals with and without spontaneous otoacoustic emissions",
    authors: "C Mo, B McPherson, TF Ma",
    venue: "Audiology Research 13(5), 686-699",
    year: 2023,
    citations: 2,
    profiles: ["Dicky"],
  },
  {
    title: "ABO blood group: Does it impact on auditory function?",
    authors: "B McPherson, C Mo",
    venue: "Journal of Hearing Science 12(1)",
    year: 2022,
    citations: 1,
    profiles: ["Dicky"],
  },
  {
    title: "Can dual compression offer better Mandarin speech intelligibility and sound quality than fast-acting compression?",
    authors: "Y Chen, LLN Wong, V Kuehnel, J Qian, SC Voss, W Shangqiguo",
    venue: "Trends in Hearing 25, 2331216521997610",
    year: 2021,
    citations: 22,
    profiles: ["Shang"],
    url: "https://doi.org/10.1177/2331216521997610",
    scholarArticleIds: { Shang: "d1gkVwhDpl0C" },
  },
  {
    title: "Auditory inspired machine learning techniques can improve speech intelligibility and quality for hearing-impaired listeners",
    authors: "JJM Monaghan, T Goehring, X Yang, F Bolner, S Wang, MCM Wright, S Bleeck",
    venue: "The Journal of the Acoustical Society of America 141(3), 1985-1998",
    year: 2017,
    citations: 44,
    profiles: ["Shang"],
    url: "https://doi.org/10.1121/1.4977197",
    scholarArticleIds: { Shang: "u5HHmVD_uO8C" },
  },
];

export function getPublicationYears(items: Publication[] = publications) {
  return Array.from(new Set(items.map((publication) => publication.year))).sort((a, b) => b - a);
}

export function getPublicationStats(items: Publication[] = publications) {
  return {
    total: items.length,
    recentCount: items.filter((publication) => publication.year >= 2025).length,
    citationTotal: items.reduce((sum, publication) => sum + (publication.citations ?? 0), 0),
  };
}

export function getRecentPublications(limit = 6, items: Publication[] = publications) {
  return items
    .map((publication, index) => ({ publication, index }))
    .sort((a, b) => b.publication.year - a.publication.year || a.index - b.index)
    .slice(0, limit)
    .map(({ publication }) => publication);
}

export function getPublicationSignalStats(items: Publication[] = publications) {
  return publicationSignals.map((signal) => ({
    ...signal,
    count: items.filter((publication) => signal.pattern.test(`${publication.title} ${publication.venue}`)).length,
  }));
}

export function getProfilePublicationCounts(items: Publication[] = publications) {
  return scholarProfiles.map((profile) => ({
    key: profile.key,
    name: profile.name,
    count: items.filter((publication) => publication.profiles.includes(profile.key)).length,
  }));
}
