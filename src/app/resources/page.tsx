import { ArrowRight, BadgeCheck, CalendarClock } from "lucide-react";
import Link from "next/link";
import { ResourceList } from "@/components/resource-list";
import { buttonVariants } from "@/components/ui/button-variants";
import { Separator } from "@/components/ui/separator";
import { pageMetadata } from "@/lib/metadata";
import { getResources, getResourcesPage } from "@/lib/sanity/queries";
import { cn } from "@/lib/utils";

export const metadata = pageMetadata({
  path: "/resources",
  title: "Resources & Documents",
  description: "Find Beacon of Blessings' incorporation certificate, financial reports, and public governance documents.",
});

export default async function ResourcesPage() {
  const [content, resources] = await Promise.all([
    getResourcesPage(),
    getResources(),
  ]);
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative bg-brand-teal py-20 sm:py-28">
        <div
          className="absolute left-0 top-0 h-1.5 w-full bg-primary"
          aria-hidden="true"
        />
        <div className="mx-auto max-w-3xl px-4 text-center">
              <h1 className="font-heading text-4xl font-bold tracking-tight text-brand-ivory sm:text-5xl">
                {content.hero.title}
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-brand-ivory/80">
            {content.hero.body}
              </p>
        </div>
      </section>

      {/* Registration Banner */}
      <section className="bg-background py-12 sm:py-16">
        <div className="mx-auto max-w-3xl px-4">
          <div className="rounded-xl border-2 border-border bg-card p-6 shadow-sm sm:p-8">
            <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-accent">
                <BadgeCheck className="h-7 w-7 text-foreground" />
              </div>
              <div>
                <h2 className="font-heading text-xl font-bold text-foreground">
                  {content.registrationBanner.title}
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {content.registrationBanner.body}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Documents */}
      <section className="bg-muted py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="font-heading text-center text-3xl font-bold tracking-tight text-foreground">
            {content.documentsIntro.title}
          </h2>
          <Separator className="mx-auto my-8 max-w-xs" />
          <ResourceList resources={resources} />
        </div>
      </section>

      {/* Project Timeline Link */}
      <section className="bg-card py-12">
        <div className="mx-auto max-w-4xl px-4">
          <div className="flex flex-col items-start justify-between gap-5 border-l-4 border-border bg-accent p-6 sm:flex-row sm:items-center">
            <div className="flex gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-card text-foreground shadow-sm">
                <CalendarClock className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-heading text-xl font-bold text-foreground">
                  Project Timeline
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  See current and upcoming projects, and browse past projects
                  with verified outcomes and reports where available.
                </p>
              </div>
            </div>
            <Link
              href="/projects"
              className={cn(buttonVariants(), "shrink-0")}
            >
              View Projects
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-background py-16 sm:py-20">
        <div className="mx-auto max-w-2xl px-4 text-center">
          <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground">
            {content.cta.title}
          </h2>
          <p className="mt-3 text-muted-foreground">
            {content.cta.body}
          </p>
          <div className="mt-6">
            <Link
              href={content.cta.ctas?.[0]?.href ?? "/contact"}
              className={buttonVariants({ size: "lg" })}
            >
              {content.cta.ctas?.[0]?.label ?? "Contact Us"}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
