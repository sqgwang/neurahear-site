import type { MetadataRoute } from "next";
import { absoluteUrl, primarySiteRoutes } from "./data/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const standalone = new Set(["/tools/digit-in-noise-test/", "/tools/community-hearing-screening/", "/tools/single-digit-in-noise-test/"]);

  return primarySiteRoutes.map((route) => ({
    url: absoluteUrl(route.path),
    lastModified: new Date(standalone.has(route.path) ? "2026-05-20T00:00:00+08:00" : "2026-12-15"),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
