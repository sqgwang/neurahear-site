import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { createPageMetadata } from "../data/site";
import NewsArchive from "./NewsArchive";

export const metadata = createPageMetadata({
  title: "News",
  description: "Publications, conferences and group news from HK Audiology Group.",
  path: "/news/",
});

export default function NewsPage() {
  return <>
    <header className="nh-heading">
      <h1>News</h1>
      <Link href="/seminars/" className="nh-link">Seminar recordings <ArrowRight aria-hidden size={17} /></Link>
    </header>
    <NewsArchive />
  </>;
}
