"use client";

import { ArrowUpRight, CirclePlay, X } from "lucide-react";
import { useState } from "react";
import styles from "./seminars.module.css";

type Seminar = { episode: string; title: string; speakers: string[]; url: string; bvid: string };

export default function Recordings({ seminars }: { seminars: Seminar[] }) {
  const [active, setActive] = useState("");
  return <ol lang="zh" className={styles.list}>
    {seminars.map((item, index) => {
      const open = item.bvid === active;
      const Icon = open ? X : CirclePlay;
      return <li id={`seminar-${index}`} key={item.bvid}>
        <button type="button" aria-expanded={open} aria-controls={item.bvid} onClick={event => {
          setActive(open ? "" : item.bvid);
          if (!open) {
            const row = event.currentTarget.parentElement;
            requestAnimationFrame(() => row?.scrollIntoView({ block: "start" }));
          }
        }}>
          <span className={styles.episode}>{item.episode}</span>
          <span>{item.speakers.map(speaker => {
            const [name, topic] = speaker.split("：");
            return <span key={name} className={styles.talk}><strong>{name}</strong>{topic}</span>;
          })}</span>
          <Icon size={24} strokeWidth={1.6} aria-label={open ? "收起" : "观看视频"} />
        </button>
        <div id={item.bvid} hidden={!open} className={styles.player}>
          {open && <iframe title={item.title} src={`https://player.bilibili.com/player.html?bvid=${item.bvid}&page=1&high_quality=1&danmaku=0&autoplay=0`}
            allowFullScreen allow="encrypted-media; picture-in-picture" />}
        </div>
        <a href={item.url} target="_blank" rel="noopener noreferrer" aria-label={`在 Bilibili 观看${item.episode}`}>
          Bilibili <ArrowUpRight size={15} aria-hidden />
        </a>
      </li>;
    })}
  </ol>;
}
