import { ArrowLeft, Calendar, ImageIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlbumPhotoGrid } from "@/components/album-photo-grid";
import { publishedAlbumPhotos } from "@/data/albums";
import { pageMetadata } from "@/lib/metadata";
import { getAlbum, getAlbumSlugs } from "@/lib/sanity/queries";

interface AlbumPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const slugs = await getAlbumSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: AlbumPageProps): Promise<Metadata> {
  const { slug } = await params;
  const album = await getAlbum(slug);
  if (!album) return {};

  return pageMetadata({
    path: `/gallery/${encodeURIComponent(album.slug)}`,
    title: album.title,
    description: album.description,
    noindex: !publishedAlbumPhotos(album.photos).length,
  });
}

export default async function AlbumPage({ params }: AlbumPageProps) {
  const { slug } = await params;
  const album = await getAlbum(slug);

  if (!album) {
    notFound();
  }
  const photoCount = publishedAlbumPhotos(album.photos).length;

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative bg-brand-teal text-brand-ivory py-16 sm:py-24">
        <div className="mx-auto max-w-4xl px-4">
          <Link
            href="/gallery"
            className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-brand-ivory/70 transition-colors hover:text-brand-ivory"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Gallery
          </Link>

          <div className="flex flex-wrap items-center gap-3 mb-4">
            <span className="inline-flex items-center rounded-full bg-brand-ivory/15 px-3 py-1 text-xs font-medium text-brand-ivory">
              {album.category}
            </span>
          </div>

          <h1 className="font-heading text-3xl font-bold tracking-tight text-brand-ivory sm:text-4xl lg:text-5xl">
            {album.title}
          </h1>

          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-primary">
            {album.description}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-brand-ivory/70">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />
              {album.date}
            </span>
            {photoCount > 0 && (
              <span className="inline-flex items-center gap-1.5">
                <ImageIcon className="h-4 w-4" />
                {photoCount} {photoCount === 1 ? "photo" : "photos"}
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Photo Grid */}
      <section className="bg-background px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-6xl">
          <AlbumPhotoGrid
            photos={album.photos}
            albumTitle={album.title}
          />
        </div>
      </section>

    </div>
  );
}
