import { AudioLines, BrainCircuit, Hospital, MessagesSquare } from "lucide-react";

export const researchAreas = [
  {
    title: "AI in hearing care",
    id: "ai",
    icon: BrainCircuit,
    description: "How well do language models interpret hearing tests and explain the results to patients? We compare their answers with audiologists’ judgments.",
    href: "/projects/ai-hearing-care/",
    action: "AI research",
    paper: "10.2196/94755",
  },
  {
    title: "Hearing and cognition",
    id: "cognition",
    icon: AudioLines,
    description: "Remembering a string of digits in noise draws on both hearing and memory. We vary the length and language of the sequence to study their contributions.",
    href: "/tools/digit-in-noise-test/",
    action: "Integrated Digit-in-Noise Test",
    paper: "10.1002/alz.71787",
  },
  {
    title: "Everyday communication",
    id: "communication",
    icon: MessagesSquare,
    description: "We ask people with hearing loss about conversations, participation and the support they receive. Their answers inform our Mandarin questionnaire on daily life.",
    href: "/tools/hfeq-mandarin/",
    action: "HFEQ-Mandarin",
    paper: "10.1044/2026_JSLHR-25-00604",
  },
  {
    title: "Hearing services in China",
    id: "services",
    icon: Hospital,
    description: "How do hospital audiologists define their role? Interviews and surveys explore what shapes their clinical work and how they see the future of their profession.",
    href: "/projects/hearing-healthcare-china/",
    action: "Interview study",
    paper: "10.1044/2024_PERSP-24-00080",
  },
];
