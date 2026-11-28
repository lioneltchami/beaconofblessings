import type { MetadataRoute } from "next";
import { publishedAlbumPhotos } from "@/data/albums";
import { siteOrigin as siteUrl } from "@/lib/metadata";
import { getAlbums, getBlogPosts, getProgramSlugs, getProjects } from "@/lib/sanity/queries";

function toLastModified(date?: string): Date {
	if (!date) return new Date();
	const parsed = new Date(date);
	return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
	const [blogPosts, albums, projects, programSlugs] = await Promise.all([
		getBlogPosts(),
		getAlbums(),
		getProjects(),
		getProgramSlugs(),
	]);

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: `${siteUrl}/`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${siteUrl}/donate`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/about`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${siteUrl}/projects`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${siteUrl}/projects/archive`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${siteUrl}/programs`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${siteUrl}/impact`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${siteUrl}/partner-with-us`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${siteUrl}/transparency`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${siteUrl}/gallery`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${siteUrl}/blog`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${siteUrl}/resources`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${siteUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.6,
    },
    {
      url: `${siteUrl}/privacy`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${siteUrl}/terms`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  const blogPages: MetadataRoute.Sitemap = blogPosts.map((post) => ({
    url: `${siteUrl}/blog/${encodeURIComponent(post.slug)}`,
    lastModified: toLastModified(post.date),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const albumPages: MetadataRoute.Sitemap = albums
    .filter((album) => publishedAlbumPhotos(album.photos).length > 0)
    .map((album) => ({
      url: `${siteUrl}/gallery/${encodeURIComponent(album.slug)}`,
      lastModified: toLastModified(album.date),
      changeFrequency: "monthly",
      priority: 0.6,
    }));

  const programPages: MetadataRoute.Sitemap = programSlugs.map((slug) => ({
    url: `${siteUrl}/programs/${encodeURIComponent(slug)}`,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const projectPages: MetadataRoute.Sitemap = projects.map((project) => ({
    url: `${siteUrl}/projects/${encodeURIComponent(project.slug)}`,
    lastModified: toLastModified(
      project.archiveRecord?.publishedDate ??
        project.archiveAfterDate ??
        project.endDate ??
        project.startDate,
    ),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...staticPages, ...blogPages, ...albumPages, ...projectPages, ...programPages];
}
