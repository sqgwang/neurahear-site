import "./globals.css";
import SiteFrame from "./components/SiteFrame";
import type { Metadata } from "next";
import { absoluteUrl, siteConfig } from "./data/site";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.title,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.shortName,
  keywords: siteConfig.keywords,
  authors: [{ name: siteConfig.organizationName, url: siteConfig.url }],
  creator: siteConfig.organizationName,
  publisher: siteConfig.organizationName,
  alternates: {
    canonical: siteConfig.url,
  },
  openGraph: {
    type: "website",
    locale: "en_HK",
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: siteConfig.title,
    description: siteConfig.description,
    images: [
      {
        url: siteConfig.image,
        width: 1200,
        height: 630,
        alt: "NeuraHear by HK Audiology Group: AI-enabled hearing care and digital assessment tools",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.description,
    images: [siteConfig.image],
  },
  icons: {
    icon: [{ url: "/brand/neurahear-favicon.svg", type: "image/svg+xml" }],
    shortcut: "/brand/neurahear-favicon.svg",
    apple: "/brand/neurahear-favicon.svg",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "ResearchOrganization",
    name: siteConfig.organizationName,
    alternateName: siteConfig.name,
    url: siteConfig.url,
    logo: absoluteUrl("/brand/neurahear-logo.svg"),
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "Research enquiries",
      url: absoluteUrl("/contact/"),
      availableLanguage: ["English", "Chinese"],
    },
    sameAs: [
      absoluteUrl("/publications/"),
      absoluteUrl("/tools/"),
      absoluteUrl("/contact/"),
    ],
  };

  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <SiteFrame>{children}</SiteFrame>
      </body>
    </html>
  );
}
