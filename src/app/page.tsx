import { ArrowRight, FileText } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button-variants";
import { partnerLink, siteConfig } from "@/data/site";
import { stockImages } from "@/data/stock-images";
import { pageMetadata } from "@/lib/metadata";
import { getApprovedHomePhoto } from "@/lib/sanity/queries";
import { cn } from "@/lib/utils";

const reportUrl =
  "/documents/beacon-of-blessings-first-project-financial-report-2024.pdf";

export const metadata = pageMetadata({
  path: "/",
  title: `${siteConfig.legalName} | ${siteConfig.tagline}`,
  description: siteConfig.description,
});

export default async function HomePage() {
  const approvedPhoto = await getApprovedHomePhoto();
  const photo = approvedPhoto?.src?.startsWith("https://cdn.sanity.io/images/") && approvedPhoto.alt?.trim()
    ? approvedPhoto
    : null;
  return (
    <>
      <section aria-labelledby="home-title" className="bg-background">
        <div className="relative isolate overflow-hidden bg-brand-teal">
          <Image
            src={photo?.src ?? stockImages.classroomFocus}
            alt={photo?.alt ?? "Students seated in a classroom during a lesson"}
            aria-describedby={photo ? undefined : "home-photo-caption"}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center sm:object-[center_26%]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-linear-to-t from-black/95 via-black/75 to-black/5 lg:bg-linear-to-r lg:from-black/90 lg:via-black/75 lg:via-40% lg:to-transparent"
          />
          <div className="relative mx-auto flex max-w-7xl flex-col items-start px-6 pt-28 pb-8 text-brand-ivory max-[359px]:pt-24 sm:px-10 sm:pt-36 sm:pb-12 lg:min-h-[28rem] lg:justify-center lg:py-12">
            <h1
              id="home-title"
              className="max-w-xl font-heading text-4xl leading-tight max-[359px]:text-3xl sm:text-5xl lg:text-6xl"
            >
              {siteConfig.legalName}
            </h1>
            <p className="mt-3 text-lg leading-snug sm:text-xl">{siteConfig.tagline}</p>
            <Link
              href={partnerLink.href}
              className={`${buttonVariants({ size: "lg" })} mt-5`}
            >
              {partnerLink.label}
              <ArrowRight aria-hidden="true" />
            </Link>
          </div>
        </div>
        {!photo && (
          <div className="border-b border-border bg-card">
            <p
              id="home-photo-caption"
              className="mx-auto max-w-7xl px-6 py-2 text-xs leading-5 text-muted-foreground sm:px-10"
            >
              Illustrative stock photo from Pexels. It does not show Beacon of
              Blessings participants or outreach.
            </p>
          </div>
        )}
      </section>

      <section
        aria-labelledby="home-outreach-title"
        className="bg-background text-foreground"
      >
        <div className="mx-auto grid max-w-7xl items-center gap-6 px-6 py-7 sm:px-10 sm:py-12 md:grid-cols-[1fr_auto]">
          <div>
            <p className="text-sm font-semibold text-muted-foreground">
              First documented outreach
            </p>
            <h2
              id="home-outreach-title"
              className="mt-2 font-heading text-3xl sm:text-4xl"
            >
              2024 school supplies outreach
            </h2>
            <p className="mt-3 max-w-2xl leading-relaxed text-muted-foreground">
              We purchased school bags, sandals, books, and writing supplies
              and hosted a community celebration. The financial report itemizes
              the supplies and outreach costs.
            </p>
          </div>
          <a
            href={reportUrl}
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-auto min-h-10 w-fit max-w-full py-2 text-left whitespace-normal",
            )}
          >
            <FileText aria-hidden="true" />
            Read the financial report (PDF)
          </a>
        </div>
      </section>

      <section
        aria-labelledby="home-future-title"
        className="border-t border-border bg-card text-foreground"
      >
        <div className="mx-auto grid max-w-7xl items-center gap-6 px-6 py-9 sm:px-10 sm:py-12 md:grid-cols-[1fr_auto]">
          <div>
            <h2
              id="home-future-title"
              className="font-heading text-3xl sm:text-4xl"
            >
              Future programs
            </h2>
            <p className="mt-3 max-w-2xl leading-relaxed text-muted-foreground">
              Beyond the 2024 outreach, our plans include more school supplies,
              education support for girls, and improved access to digital learning.
            </p>
          </div>
          <Link
            href="/programs"
            className={`${buttonVariants({ variant: "outline" })} w-fit`}
          >
            Explore program plans
            <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}
