import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { getRecentNews, type NewsItem } from "../data/news";
import { publications } from "../data/publications";
import { researchAreas } from "../data/research";
import { NewsDate, NewsLink } from "./NewsUi";
import styles from "../home.module.css";

function RecentPapers({ items }: { items: NewsItem[] }) {
  return <ol className={styles.list}>
    {items.map(item => {
      const paper = publications.find(p => p.url === item.href || p.preprintUrl === item.href);
      const journal = paper?.venue.split(/(?: \d+\b|, version|:)/)[0];
      return <li key={item.id}>
        <div className={styles.meta}>
          {journal && <span>{paper?.kind === "preprint" ? "Preprint · " : ""}{journal}</span>}
          <NewsDate item={item} />
        </div>
        <h3><NewsLink item={paper ? { ...item, href: paper.url } : item}>{paper?.title ?? item.title}</NewsLink></h3>
      </li>;
    })}
  </ol>;
}

export default function LatestNews() {
  const news = getRecentNews();
  const papers = news.filter(item => item.type === "Publication");
  const updates = news.filter(item => item.type !== "Publication").slice(0, 4);
  return (
    <div className={`nh-wrap ${styles.digest}`}>
      <section aria-labelledby="papers-heading">
        <div className="nh-section-head">
          <h2 id="papers-heading">Recent publications</h2>
          <Link className="nh-link" href="/publications/" aria-label="View all publications">View all <ArrowRight size={17} aria-hidden /></Link>
        </div>
        <RecentPapers items={papers.slice(0, 3)} />
        {papers.length > 3 && <details className={`nh-disclosure ${styles.more}`}>
          <summary>More recent papers ({papers.length - 3}) <ChevronDown aria-hidden size={18} /></summary>
          <RecentPapers items={papers.slice(3)} />
        </details>}
        {!papers.length && <Link className="nh-link" href="/publications/">Publication archive <ArrowRight size={17} aria-hidden /></Link>}
      </section>
      <div className={styles.side}>
        <section aria-labelledby="areas-heading">
          <div className="nh-section-head"><h2 id="areas-heading">Research areas</h2></div>
          {researchAreas.map(({ id, title, icon: Icon, href }) =>
            <a className={styles.area} key={title} href={href.startsWith("/tools/") ? "/projects/#" + id : href}>
              <Icon size={23} strokeWidth={1.65} aria-hidden />
              {title}
              <ArrowRight size={18} aria-hidden />
            </a>
          )}
        </section>
        <section aria-labelledby="news-heading">
          <div className="nh-section-head">
            <h2 id="news-heading">News</h2>
            <Link className="nh-link" href="/news/" aria-label="View all news">View all <ArrowRight size={17} aria-hidden /></Link>
          </div>
          <ol className={styles.list}>
            {updates.map(item => <li key={item.id}>
              <div className={styles.meta}><NewsDate item={item} /></div>
              <h3><NewsLink item={item}>{item.title}</NewsLink></h3>
            </li>)}
          </ol>
        </section>
      </div>
    </div>
  );
}
