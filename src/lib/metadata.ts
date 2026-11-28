import type { Metadata } from "next";
import { siteConfig } from "@/data/site";

export const siteOrigin = new URL(
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || siteConfig.url,
).origin;

export function pageMetadata({
  path,
  title,
  description,
  type = "website",
  noindex = false,
}: {
  path: `/${string}`;
  title: string;
  description: string;
  type?: "website" | "article";
  noindex?: boolean;
}): Metadata {
  const brandedTitle = path === "/" ? title : `${title} | ${siteConfig.name}`;
  const url = new URL(path, siteOrigin);
  const image = {
    url: new URL("/opengraph-image", siteOrigin),
    width: 1200,
    height: 630,
    alt: `${siteConfig.name}: ${siteConfig.tagline}`,
  };

  return {
    title: { absolute: brandedTitle },
    description,
    alternates: { canonical: url },
    openGraph: {
      type,
      url,
      locale: "en_NG",
      siteName: siteConfig.name,
      title: brandedTitle,
      description,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: brandedTitle,
      description,
      images: [image],
    },
    ...(noindex && { robots: { index: false, follow: true } }),
  };
}
