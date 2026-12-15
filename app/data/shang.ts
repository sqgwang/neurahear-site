import { shang } from "@/data/team";
import { publications } from "./publications";
import { absoluteUrl } from "./site";

export const profile = {
  ...shang,
  chineseName: "王尚齊郭",
  orcid: "https://orcid.org/0009-0008-6356-9604",
  faculty: "Faculty of Education",
  facultyUrl: "https://web.edu.hku.hk/",
  unit: "Academic Unit of Human Communication, Learning, and Development",
  unitUrl: "https://web.edu.hku.hk/unit/human-communication-learning-and-development",
  labUrl: "https://virtualhearinglab.org/people/",
  photo: `/images/teams/${shang.photo}`,
  path: `/teams/${shang.slug}/`,
  shortUrl: absoluteUrl("/sqgwang/"),
  cv: "/files/shang_wang_cv.pdf",
  bio: `Shangqiguo (Shang) Wang, PhD, is a ${shang.title} in the Faculty of Education at ${shang.affiliation}. A clinical audiologist by training, he studies how artificial intelligence can support hearing care and how digital tests can measure listening difficulties in everyday life. His work includes the integrated Digit-in-Noise Test (iDIN), the Mandarin Hearing and Functioning in Everyday Life Questionnaire, and the evaluation of large language models in clinical audiology. He serves on the Executive Board of the Computational Audiology Network.`,
};

export const personalPublications = publications.filter(paper => paper.profiles.includes("Shang"));
export const featuredDois = [
  "10.1007/s10916-026-02463-5",
  "10.1002/alz.71787",
  "10.2196/94755",
  "10.1044/2026_JSLHR-25-00604",
  "10.1038/s41467-026-78833-x",
];

export const education = [
  ["PhD in Hearing Science", "The University of Hong Kong"],
  ["MSc in Clinical Audiology", "University of Southampton"],
  ["BSc in Audiology", "Zhejiang Chinese Medical University"],
];

// Roles and awards were checked against the HKU faculty profile in December 2026.
export type ProfileEntry = { date: string; title: string; detail: string; url?: string };

export const service: ProfileEntry[] = [
  { date: "2028", title: "Virtual Conference on Computational Audiology", detail: "Chair, forthcoming conference" },
  { date: "2025–present", title: "Computational Audiology Network", detail: "Executive Board Member", url: "https://computationalaudiology.com/about/#ExecutiveBoard" },
  { date: "2025", title: "Hong Kong Auditory Science Meeting", detail: "Chair, The University of Hong Kong", url: "https://sites.google.com/view/hkasm2025/home" },
  { date: "2024–present", title: "Beijing Society of Audiology", detail: "Core Member, Digital Hearing Healthcare Technology Professional Committee" },
  { date: "2022–present", title: "Online Mandarin Hearing Science Seminar", detail: "Founder and host", url: "/seminars/" },
];

export const awards: ProfileEntry[] = [
  { date: "2026", title: "Sino-British Fellowship Trust Visitorship", detail: "The University of Hong Kong" },
  { date: "2024 & 2026", title: "Sig Soli Scholarship Award", detail: "International Hearing-Aid Research Conference" },
  { date: "2024", title: "Healthy Longevity Catalyst Award (Hong Kong)", detail: "Co-investigator with Prof. Lena L. N. Wong, principal investigator. Research Grants Council and US National Academy of Medicine." },
  { date: "2024", title: "Scholarship Award", detail: "International Society of Audiology" },
  { date: "2023", title: "Student Research Forum Award", detail: "American Academy of Audiology" },
  { date: "2015", title: "D. W. Robinson Prize", detail: "University of Southampton" },
];
