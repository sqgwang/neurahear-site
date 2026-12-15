import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import LatestNews from "./components/LatestNews";
import { siteConfig } from "./data/site";
import styles from "./home.module.css";

export default function Home() {
  return (
    <>
      <section className={styles.cover} aria-labelledby="site-title">
        <Image alt="" src="/images/cochlea.webp" width={2172} height={724} priority />
        <div className="nh-wrap">
          <div className={styles.intro}>
            <p className={styles.group}>{siteConfig.organizationName}</p>
            <h1 id="site-title">NeuraHear</h1>
            <p className={styles.lead}>
              We study how AI can support hearing care and develop digital tests of hearing and communication.
            </p>
            <div className={styles.links}>
              <Link className="nh-button" href="/projects/">Our research <ArrowRight size={18} aria-hidden /></Link>
              <Link className="nh-link" href="/teams/">Meet the team <ArrowRight size={17} aria-hidden /></Link>
            </div>
          </div>
        </div>
      </section>
      <LatestNews />
    </>
  );
}
