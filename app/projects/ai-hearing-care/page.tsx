import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { publications } from "../../data/publications";
import { createPageMetadata } from "../../data/site";
import styles from "../research.module.css";

export const metadata = createPageMetadata({
  title: "AI in hearing care",
  description: "How language models interpret hearing tests, communicate with patients and support audiology education.",
  path: "/projects/ai-hearing-care/",
});

const studies = [
  {
    title: "Clinical reasoning",
    question: "Can a model apply research evidence to a clinical case? AUDIOLOGYBENCH tests how models answer questions about audiology and reason across text and images.",
    doi: "10.2196/94755",
  },
  {
    title: "Hearing test reports",
    question: "We study how accurately a model can read audiograms and tympanograms, interpret the results and draft a report for an audiologist to review.",
    doi: "10.1007/s10916-026-02463-5",
  },
  {
    title: "Patient information",
    question: "When patients ask a chatbot about hearing, how do the wording of a question and the age of the model’s information affect the answer?",
    doi: "10.1080/14992027.2025.2606193",
  },
  {
    title: "Audiology education",
    question: "We explore how educators could use generative AI to create teaching materials in settings with limited access to specialist training.",
    doi: "10.1097/01.HJ.0001193528.25979.17",
  },
];

export default function AiHearingCareProject() {
  return <>
    <Link href="/projects/" className="nh-back"><ArrowLeft size={16} aria-hidden />Research</Link>
    <header className="nh-heading"><h1>AI in hearing care</h1></header>
    {studies.map(study => {
      const paper = publications.find(paper => paper.url === "https://doi.org/" + study.doi);
      return <section key={study.doi} className={styles.area}>
        <h2>{study.title}</h2>
        <div>
          <p>{study.question}</p>
          {paper && <a href={paper.url} className={styles.citation} target="_blank" rel="noopener noreferrer">
            {paper.title} <ArrowUpRight aria-hidden size={16} />
            <span>{paper.venue} ({paper.year})</span>
          </a>}
        </div>
      </section>;
    })}
    <Link href="/publications/" className="nh-link">All publications <ArrowRight aria-hidden size={16} /></Link>
  </>;
}
