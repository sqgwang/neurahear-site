import type { MetadataRoute } from "next";
import { absoluteUrl, primarySiteRoutes } from "./data/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const updated = new Set(["/", "/teams/", "/teams/shang-wang/", "/publications/", "/news/"]);

  return primarySiteRoutes.map((route) => ({
    url: absoluteUrl(route.path),
    lastModified: new Date(updated.has(route.path) ? "2026-12-15" : "2026-05-20T00:00:00+08:00"),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
