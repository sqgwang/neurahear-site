"use client";

import { usePathname } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { AudioLines, Menu, X } from "lucide-react";
import { useRef } from "react";
import { siteConfig } from "../data/site";
import AssessmentFrame from "./AssessmentFrame";
import "@fontsource-variable/newsreader";
import "./academic.css";

const sections = [
  ["/", "Home"],
  ["/projects/", "Research"],
  ["/publications/", "Publications"],
  ["/teams/", "Team"],
  ["/news/", "News"],
  ["/contact/", "Contact"],
  ["/tools/", "Assessment tools"],
];

function Navigation({ path }: { path: string }) {
  return sections.map(([href, name]) => {
    const current = href === path || (href !== "/" && path.startsWith(href)) ||
      (href === "/teams/" && path === "/sqgwang/") || (href === "/news/" && path === "/seminars/");
    return <Link key={href} href={href} aria-current={current ? "page" : undefined}
      className={href === "/tools/" ? "nh-tools" : undefined}>
      {href === "/tools/" && <AudioLines aria-hidden size={18} />}{name}
    </Link>;
  });
}

export default function SiteFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const path = pathname.endsWith("/") ? pathname : pathname + "/";
  const menu = useRef<HTMLDetailsElement>(null);

  // The questionnaire and private review app keep their original shell and styles.
  if (path.startsWith("/tools/") && !["/tools/", "/tools/version-log/", "/tools/study-workflow/"].includes(path)) {
    return <AssessmentFrame>{children}</AssessmentFrame>;
  }

  return (
    <div className="academic" onClick={e => {
      if (menu.current?.open && !(e.target as Element).closest("summary")) menu.current.open = false;
    }} onKeyDown={event => {
      if (event.key === "Escape" && menu.current?.open) {
        menu.current.open = false;
        menu.current.querySelector("summary")?.focus();
      }
    }}>
      <a className="nh-skip" href="#main">Skip to content</a>
      <header className="nh-header">
        <div className="nh-wrap">
          <Link href="/" className="nh-brand" aria-label="NeuraHear home">
            <Image src="/brand/neurahear-mark.svg" alt="" width={38} height={38} priority />
            NeuraHear
          </Link>
          <nav aria-label="Primary navigation"><Navigation path={path} /></nav>
          <details ref={menu} key={path} onBlur={event => {
            if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
          }}>
            <summary aria-label="Navigation menu"><Menu aria-hidden /><X aria-hidden /></summary>
            <nav aria-label="Mobile navigation"><Navigation path={path} /></nav>
          </details>
        </div>
      </header>
      <main id="main" className={path === "/" ? undefined : "nh-wrap nh-page"}>{children}</main>
      <footer className="nh-footer">
        <div className="nh-wrap">
          <p>© 2026 NeuraHear by {siteConfig.organizationName}</p>
          <nav aria-label="Footer">
            <Link href="/publications/">Publications</Link>
            <Link href="/seminars/">Seminars</Link>
            <Link href="/tools/">Assessment tools</Link>
            <Link href="/contact/">Contact</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
