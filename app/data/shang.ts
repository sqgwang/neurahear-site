import { shang } from "@/data/team";
import { publications } from "./publications";
import { absoluteUrl } from "./site";

export const profile = {
  ...shang,
  chineseName: "王尚齊郭",
  orcid: "https://orcid.org/0009-0008-6356-9604",
  faculty: "Faculty of Education",
  facultyUrl: "https://web.edu.hku.hk/",
  labUrl: "https://virtualhearinglab.org/people/",
  photo: `/images/teams/${shang.photo}`,
  path: `/teams/${shang.slug}/`,
  shortUrl: absoluteUrl("/sqgwang/"),
  bio: `Shangqiguo (Shang) Wang, PhD, is a researcher and clinical audiologist. He is a ${shang.title} in the Faculty of Education at ${shang.affiliation}. His research focuses on cognitive audiology, the development of hearing tests and the use of artificial intelligence in hearing care. He develops digital tools to improve the quality of hearing care and make it accessible to more people, particularly in settings with limited resources.`,
};

export const personalPublications = publications.filter(paper =>
  paper.profiles.includes("Shang") && paper.scholarArticleIds?.Shang && paper.language !== "zh" &&
  (!paper.kind || paper.kind === "preprint")
);
export const featuredDois = [
  "10.1007/s10916-026-02463-5",
  "10.1002/alz.71787",
  "10.2196/94755",
  "10.1044/2026_JSLHR-25-00604",
  "10.1038/s41467-026-78833-x",
];

export const education = [
  { degree: "PhD in Hearing Science", location: "Hong Kong" },
  { degree: "MSc in Clinical Audiology", school: "University of Southampton" },
  { degree: "BSc in Audiology", school: "Zhejiang Chinese Medical University" },
];

export type ProfileEntry = { date: string; title: string; detail?: string; url?: string };

export const service: ProfileEntry[] = [
  { date: "2028", title: "Virtual Conference on Computational Audiology", detail: "Chair, forthcoming conference" },
  { date: "2025–present", title: "Computational Audiology Network", detail: "Executive Board Member", url: "https://computationalaudiology.com/about/#ExecutiveBoard" },
  { date: "2025", title: "Hong Kong Auditory Science Meeting", detail: "Chair", url: "https://sites.google.com/view/hkasm2025/home" },
  { date: "2024–present", title: "Beijing Society of Audiology", detail: "Core Member, Digital Hearing Healthcare Technology Professional Committee" },
  { date: "2022–present", title: "Online Mandarin Hearing Science Seminar", detail: "Founder and host", url: "/seminars/" },
];

export const awards: ProfileEntry[] = [
  { date: "2026", title: "Sino-British Fellowship Trust Visitorship" },
  { date: "2024 & 2026", title: "Sig Soli Scholarship Award", detail: "International Hearing-Aid Research Conference" },
  { date: "2024", title: "Healthy Longevity Catalyst Award (Hong Kong)", detail: "Co-investigator with Prof. Lena L. N. Wong, principal investigator. Research Grants Council and US National Academy of Medicine." },
  { date: "2024", title: "Scholarship Award", detail: "International Society of Audiology" },
  { date: "2023", title: "Student Research Forum Award", detail: "American Academy of Audiology" },
  { date: "2015", title: "D. W. Robinson Prize", detail: "University of Southampton" },
];
