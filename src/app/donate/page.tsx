import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  HandHeart,
  Heart,
  Package,
  ShieldCheck,
  Users,
} from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { DonateForm } from "@/components/donate-form";
import { buttonVariants } from "@/components/ui/button-variants";
import { siteConfig } from "@/data/site";
import { pageMetadata } from "@/lib/metadata";
import { getDonatePage, getPrograms } from "@/lib/sanity/queries";
import { checkoutAvailability } from "@/lib/stripe";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata({
  path: "/donate",
  title: "Donate",
  description: `Learn how to support ${siteConfig.name} and its education outreach in Nigeria, and check whether online giving is available.`,
});

const iconByKey = {
  book: BookOpen,
  graduation: GraduationCap,
  "hand-heart": HandHeart,
  heart: Heart,
  package: Package,
  shield: ShieldCheck,
  users: Users,
} as const;

export default async function DonatePage() {
  const checkout = checkoutAvailability();
  const isUnavailable = checkout !== "live";
  const [content, programs] = await Promise.all([
    getDonatePage(),
    checkout === "disabled" ? [] : getPrograms(),
  ]);

  return (
    <div className="bg-background text-foreground">
      <section className="bg-brand-teal px-4 py-12 text-brand-ivory sm:py-16">
        <div className="mx-auto max-w-6xl">
          <p className="text-sm font-semibold uppercase">{siteConfig.name}</p>
          <h1 className="mt-4 font-heading text-4xl leading-tight sm:text-5xl">
            {isUnavailable ? "Support our work" : content.hero.title}
          </h1>
          {isUnavailable ? (
            <div className="mt-5 max-w-xl border-l-2 border-primary pl-4">
              <p className="text-lg font-semibold">Online donations are currently unavailable.</p>
              <p className="mt-2 leading-relaxed">
                To support education outreach in Nigeria through your business,
                church, or community group, start a sponsorship conversation.
              </p>
              <Link
                href="/partner-with-us"
                className={cn(buttonVariants({ size: "lg" }), "mt-5")}
              >
                Explore sponsorship
                <ArrowRight aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <p className="mt-4 max-w-2xl text-lg leading-relaxed">{content.hero.body}</p>
          )}
        </div>
      </section>

      {checkout !== "disabled" && (
        <section className="border-b border-border px-4 py-12 sm:py-16">
          <div className="mx-auto max-w-2xl">
            <h2 className="font-heading text-2xl sm:text-3xl">
              {checkout === "test" ? "Test checkout" : content.formSection.title}
            </h2>
            <p className="mb-6 mt-2 text-muted-foreground">
              {checkout === "test"
                ? "Test checkout only. No real donations will be collected."
                : content.formSection.body}
            </p>
            <Suspense fallback={null}>
              <DonateForm programs={programs} />
            </Suspense>
          </div>
        </section>
      )}

      <section className="bg-card px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-heading text-2xl sm:text-3xl">
            {isUnavailable ? "What giving supports" : content.impactSection.title}
          </h2>
          <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {content.impactSection.cards.map((item) => {
              const Icon =
                iconByKey[item.iconKey as keyof typeof iconByKey] ?? BookOpen;
              return (
                <li key={item.title} className="border-t-2 border-primary pt-4">
                  <Icon aria-hidden="true" className="h-5 w-5" />
                  <h3 className="mt-3 text-xl">{item.title}</h3>
                  <p className="mt-1 leading-6 text-muted-foreground">
                    {item.description}
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="border-t border-border px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-heading text-2xl sm:text-3xl">
            {content.whyGive.title}
          </h2>
          <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">
            {content.whyGive.body}
          </p>
          <ul className="mt-6 grid gap-5 sm:grid-cols-3">
            {content.whyGive.cards.map((item) => {
              const Icon =
                iconByKey[item.iconKey as keyof typeof iconByKey] ?? ShieldCheck;
              return (
                <li key={item.title} className="border-l-2 border-primary pl-3">
                  <Icon aria-hidden="true" className="h-5 w-5" />
                  <h3 className="mt-3 text-xl">{item.title}</h3>
                  <p className="mt-1 leading-6 text-muted-foreground">
                    {item.description}
                  </p>
                </li>
              );
            })}
          </ul>
          <Link
            href="/resources"
            className="mt-5 inline-flex min-h-10 items-center gap-2 text-sm font-semibold underline underline-offset-4"
          >
            View reports and registration documents
            <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
          </Link>
          {content.hero.verse?.text && (
            <blockquote className="mt-6 max-w-2xl border-l-2 border-primary pl-3 text-sm italic leading-6 text-muted-foreground">
              &ldquo;{content.hero.verse.text}&rdquo;
              {content.hero.verse.reference && (
                <cite className="mt-1 block font-medium not-italic">
                  {content.hero.verse.reference}
                </cite>
              )}
            </blockquote>
          )}
        </div>
      </section>
    </div>
  );
}
