import { afterEach, describe, expect, it, vi } from "vitest";
import { resources } from "@/data/resources";
import {
  ALBUM_PROJECTION,
  BLOG_POST_PROJECTION,
  PROJECT_PROJECTION,
  RESOURCE_PROJECTION,
} from "@/lib/sanity/queries";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("Sanity query projections", () => {
  it("projects blog and project slugs as plain strings", () => {
    expect(BLOG_POST_PROJECTION).toContain('"slug": slug.current');
    expect(PROJECT_PROJECTION).toContain('"slug": slug.current');
    expect(PROJECT_PROJECTION).toContain("archiveAfterDate");
    expect(PROJECT_PROJECTION).toContain("archiveRecord->");
    expect(PROJECT_PROJECTION).toContain("termsOfReference");
  });

  it("projects album photos and cover images with usable asset URLs", () => {
    expect(ALBUM_PROJECTION).toContain("photos[]");
    expect(ALBUM_PROJECTION).toContain("coverImage");
    expect(ALBUM_PROJECTION).toContain("asset->{ _id, url }");
  });

  it("projects resource downloads from uploaded Sanity files or external URLs", () => {
    expect(RESOURCE_PROJECTION).toContain(
      '"fileUrl": coalesce(fileUrl, file.asset->url)',
    );
    expect(RESOURCE_PROJECTION).toContain("file{ asset->{ url } }");
  });
});

describe("published Sanity reads", () => {
  it("uses the dedicated read token and requests only published content", async () => {
    vi.stubEnv("SANITY_PROJECT_ID", "test-project");
    vi.stubEnv("SANITY_READ_TOKEN", "test-viewer-token");
    vi.stubEnv("SANITY_TOKEN", "test-editor-token");
    const { getSanityClient } = await import("@/lib/sanity/client");

    expect(getSanityClient().config()).toMatchObject({
      perspective: "published",
      token: "test-viewer-token",
      useCdn: false,
    });
  });

  it("does not use the historical editor token when no read token is set", async () => {
    vi.stubEnv("SANITY_PROJECT_ID", "test-project");
    vi.stubEnv("SANITY_READ_TOKEN", undefined);
    vi.stubEnv("SANITY_TOKEN", "test-editor-token");
    const { getSanityClient } = await import("@/lib/sanity/client");

    expect(getSanityClient().config().token).toBeUndefined();
  });
});

describe("resource fallback", () => {
  it("retains bundled downloads when live resources are partial or lack an approved file", async () => {
    vi.stubEnv("SANITY_PROJECT_ID", "test-project");
    const { getSanityClient } = await import("@/lib/sanity/client");
    const { getResources } = await import("@/lib/sanity/queries");
    const [certificate, , , , report] = resources;
    const policy = { ...resources[7], id: "live-policy" };
    const reportAsset = "https://cdn.sanity.io/files/test-project/production/report.pdf";
    const client: { fetch: (query: string) => Promise<unknown> } = getSanityClient();
    vi.spyOn(client, "fetch").mockResolvedValue([
      { ...certificate, id: "studio-id", fileUrl: "https://example.com/certificate.pdf" },
      { ...report, fileUrl: undefined, file: { asset: { url: reportAsset } } },
      policy,
    ]);

    const result = await getResources();
    expect(result).toContainEqual({ ...certificate, id: "studio-id" });
    expect(result).not.toContainEqual(certificate);
    expect(result).toContainEqual({
      ...report,
      fileUrl: undefined,
      file: { asset: { url: reportAsset } },
    });
    expect(result).toContainEqual(resources[1]);
    expect(result).toContainEqual(policy);
  });

  it("adds the bundled report when the published list omits it", async () => {
    vi.stubEnv("SANITY_PROJECT_ID", "test-project");
    const { getSanityClient } = await import("@/lib/sanity/client");
    const { getResources } = await import("@/lib/sanity/queries");
    const client: { fetch: (query: string) => Promise<unknown> } = getSanityClient();
    vi.spyOn(client, "fetch").mockResolvedValue([resources[7]]);

    expect(await getResources()).toContainEqual(resources.find(({ id }) => id === "pr-1"));
  });

  it("uses the full static list when the CMS read fails", async () => {
    vi.stubEnv("SANITY_PROJECT_ID", "test-project");
    const { getSanityClient } = await import("@/lib/sanity/client");
    const { getResources } = await import("@/lib/sanity/queries");
    vi.spyOn(getSanityClient(), "fetch").mockRejectedValue(new Error("CMS unavailable"));

    expect(await getResources()).toEqual(resources);
  });
});
