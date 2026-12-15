import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import type { NewsItem } from "../data/news";

export function NewsDate({ item }: { item: NewsItem }) {
  const date = new Intl.DateTimeFormat("en-GB", {
    day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
  }).format(new Date(item.date));
  return <time dateTime={item.date}>{item.dateLabel || date}</time>;
}

export function NewsLink({ item, children }: { item: NewsItem; children: ReactNode }) {
  if (!item.href) return children;
  const external = item.href.startsWith("https:");
  const Icon = external ? ArrowUpRight : ArrowRight;
  return <a href={item.href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}>
    <span>{children}</span><Icon size={19} aria-hidden />
  </a>;
}
