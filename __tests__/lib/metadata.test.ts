import { describe, expect, it } from "vitest";
import { pageMetadata, siteOrigin } from "@/lib/metadata";

describe("pageMetadata", () => {
  it("shares the same route URL and branded copy on every channel", () => {
    const result = pageMetadata({
      path: "/blog/first-project",
      title: "First Project",
      description: "A project update.",
      type: "article",
    });
    const url = new URL("/blog/first-project", siteOrigin);
    expect(result.title).toEqual({ absolute: "First Project | Beacon of Blessings" });
    expect(result.alternates?.canonical).toEqual(url);
    expect(result.openGraph).toMatchObject({
      url,
      type: "article",
      title: "First Project | Beacon of Blessings",
      description: "A project update.",
    });
    expect(result.twitter).toMatchObject({
      card: "summary_large_image",
      title: "First Project | Beacon of Blessings",
      images: [{ url: new URL("/opengraph-image", siteOrigin) }],
    });
  });

  it("can keep non-public routes out of the index", () => {
    const result = pageMetadata({
      path: "/donate/success",
      title: "Thank You",
      description: "Donation confirmation.",
      noindex: true,
    });
    expect(result.robots).toEqual({ index: false, follow: true });
  });
});
