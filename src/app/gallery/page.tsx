import { ArrowRight, Camera } from "lucide-react";
import Link from "next/link";
import { GalleryGrid } from "@/components/gallery-grid";
import { buttonVariants } from "@/components/ui/button-variants";
import { pageMetadata } from "@/lib/metadata";
import { getAlbums, getGalleryPage } from "@/lib/sanity/queries";
import { cn } from "@/lib/utils";

export const metadata = pageMetadata({
  path: "/gallery",
  title: "Gallery",
  description: "Find published photo albums from Beacon of Blessings' education and community work in Nigeria.",
});

export default async function GalleryPage() {
  const [content, albums] = await Promise.all([getGalleryPage(), getAlbums()]);
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative bg-brand-teal text-brand-ivory py-20 sm:py-28">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-brand-ivory/10">
            <Camera className="h-7 w-7 text-brand-ivory" />
          </div>
          <h1 className="font-heading text-4xl font-bold tracking-tight text-brand-ivory sm:text-5xl">
            {content.hero.title}
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-primary">
            Photos from Beacon of Blessings projects and community events.
          </p>
        </div>
      </section>

      {/* Album Grid */}
      <section className="bg-background px-4 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <GalleryGrid albums={albums} />
        </div>
      </section>

      {/* CTA */}
      <section className="bg-brand-teal py-16 sm:py-20">
        <div className="mx-auto max-w-2xl px-4 text-center">
          <h2 className="font-heading text-3xl font-bold tracking-tight text-brand-ivory">
            {content.cta.title}
          </h2>
          <p className="mt-4 text-lg text-brand-ivory/80">
            {content.cta.body}
          </p>
          <div className="mt-8">
            <Link
              href={content.cta.ctas?.[0]?.href ?? "/contact"}
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "gap-2 border-brand-ivory/45 bg-transparent px-6 font-semibold text-brand-ivory hover:bg-brand-ivory/10",
              )}
            >
              {content.cta.ctas?.[0]?.label ?? "Volunteer With Us"}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
