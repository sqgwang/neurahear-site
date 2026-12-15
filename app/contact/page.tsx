import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Mail } from "lucide-react";
import { shang } from "@/data/team";
import { createPageMetadata } from "../data/site";
import styles from "../teams/people.module.css";

export const metadata = createPageMetadata({
  title: "Contact",
  description: "Contact Shangqiguo Wang about research collaborations, study enquiries and access to NeuraHear assessment tools.",
  path: "/contact/",
});

export default function ContactPage() {
  return (
    <>
      <header className="nh-heading"><h1>Contact</h1></header>
      <section className={styles.contact}>
        <Image src={`/images/teams/${shang.photo}`} alt="" width={240} height={268} priority />
        <div>
          <h2>{shang.name}</h2>
          <p>For research collaborations, study enquiries or access to our assessment tools, please contact Shang.</p>
          <a className="nh-button" href={`mailto:${shang.email}`}>
            <Mail size={17} aria-hidden /> Email {shang.name}
          </a>
          <Link href={`/teams/${shang.slug}/`} className="nh-link">View profile <ArrowRight size={17} aria-hidden /></Link>
        </div>
      </section>
    </>
  );
}
