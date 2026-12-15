"use client";

import { useState } from "react";
import { NewsDate, NewsLink } from "../components/NewsUi";
import { groupNewsByYear, newsItems, type NewsType } from "../data/news";
import styles from "./news.module.css";

const labels: Record<NewsType, string> = {
  Publication: "Publications", Tool: "Tools", Conference: "Conferences", Seminar: "Seminars", "Group update": "Group updates",
};
const types = [...new Set(newsItems.map(item => item.type))];

export default function NewsArchive() {
  const [type, setType] = useState<NewsType | null>(null);
  const items = type ? newsItems.filter(item => item.type === type) : newsItems;
  return (
    <div className={styles.archive}>
      <div className="nh-tabs" role="group" aria-label="News category">
        <button type="button" aria-pressed={!type} onClick={() => setType(null)}>All</button>
        {types.map(value => <button type="button" key={value} aria-pressed={type === value} onClick={() => setType(value)}>{labels[value]}</button>)}
      </div>
      <span role="status" className="sr-only">{items.length} updates</span>
      {groupNewsByYear(items).map(({ year, entries }) => <section key={year}>
        <h2>{year}</h2>
        <ol>
          {entries.map(item => <li key={item.id}>
            <div className={styles.meta}><NewsDate item={item} /><span>{item.type}</span></div>
            <article>
              <h3><NewsLink item={item}>{item.title}</NewsLink></h3>
              <p>{item.summary}</p>
            </article>
          </li>)}
        </ol>
      </section>)}
    </div>
  );
}
