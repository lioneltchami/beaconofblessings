import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  GraduationCap,
  Handshake,
  Heart,
  MapPin,
  Rocket,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { siteConfig } from "@/data/site";
import { pageMetadata } from "@/lib/metadata";
import { getAboutPage, getCoreValues, getFounders } from "@/lib/sanity/queries";

export const metadata = pageMetadata({
  path: "/about",
  title: "About Us",
  description: "Meet the founders of Beacon of Blessings and learn how the charity helps children in Nigeria stay in school.",
});

const valueIcons = [Heart, BookOpen, Handshake, ShieldCheck];

export default async function AboutPage() {
  const [content, founders, coreValues] = await Promise.all([
    getAboutPage(),
    getFounders(),
    getCoreValues(),
  ]);
  return (
    <div className="flex flex-col bg-background">
      {/* Hero */}
      <section className="border-b bg-muted py-12 sm:py-16">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 lg:grid-cols-[1fr_20rem] lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-foreground">
              {content.hero.eyebrow}
            </p>
            <h1 className="mt-4 max-w-4xl font-heading text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              {content.hero.title}
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
              {content.hero.body}
            </p>
            <div className="mt-6 max-w-xl border-l-2 border-primary pl-4">
              <p className="text-lg italic leading-relaxed text-foreground">
                &ldquo;{content.hero.verse?.text}&rdquo;
              </p>
              <p className="mt-3 text-sm font-medium text-foreground">
                {content.hero.verse?.reference}
              </p>
              <div className="mt-8 grid grid-cols-2 gap-3 text-foreground">
                <div className="border-t border-border pt-3">
                  <p className="text-2xl font-bold">{siteConfig.founded}</p>
                  <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                    Founded
                  </p>
                </div>
                <div className="border-t border-border pt-3">
                  <p className="text-2xl font-bold">Nigeria</p>
                  <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                    Current focus
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="relative mx-auto aspect-square w-full max-w-xs">
            <Image
              src="/brand/beacon-seal.png"
              alt="Beacon of Blessings Charity Initiative official seal"
              fill
              priority
              sizes="(min-width: 352px) 320px, calc(100vw - 32px)"
              className="object-contain"
            />
          </div>
        </div>
      </section>

      {/* Founder credibility and movement framing */}
      <section className="bg-background py-16 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 lg:grid-cols-[0.95fr_1.05fr]">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-foreground">
              {content.story.eyebrow}
            </p>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {content.story.title}
            </h2>
            <p className="mt-3 font-heading text-xl font-semibold text-foreground">
              {content.story.subtitle}
            </p>
            <p className="mt-5 text-base leading-8 text-muted-foreground">
              {content.story.body}
            </p>
            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              {content.story.cards.map((card) => (
                <div
                  key={card.title}
                  className="border-l-2 border-primary bg-card px-4 py-3"
                >
                  <p className="font-heading text-lg font-semibold text-foreground">
                    {card.title}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {card.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground">
              Meet Our Founders
            </h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              {founders.map((founder) => (
                <Card
                  key={founder.name}
                  className="card-interactive border-primary/30 bg-card shadow-sm"
                >
                  <CardHeader>
                    <div className="flex items-start gap-4">
                      <div
                        className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-brand-teal text-lg font-bold text-brand-ivory"
                        aria-hidden="true"
                      >
                        {founder.initials}
                      </div>
                      <div>
                        <CardTitle className="text-lg text-foreground">
                          {founder.name}
                        </CardTitle>
                        <p className="mt-1 text-sm font-medium text-foreground">
                          {founder.role}
                        </p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="leading-7 text-muted-foreground">
                      {founder.bio}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Mission movement */}
      <section className="bg-accent py-16 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
          <div className="border-y border-border py-8">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-foreground">
              Mission movement
            </p>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground">
              Not just supplies. A pathway back to possibility.
            </h2>
            <p className="mt-5 leading-8 text-muted-foreground">
              The mission is to transform educational access for vulnerable
              children by starting where the need is concrete: materials,
              encouragement, school readiness, and support that helps families
              keep learning within reach.
            </p>
            <p className="mt-4 leading-8 text-muted-foreground">
              Education in Nigeria is our current focus, not a permanent limit
              on where or how the initiative can serve.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              {
                title: "Our Vision",
                icon: GraduationCap,
                copy: "A Nigeria where a child's background does not decide whether they can learn, grow, and build a brighter future.",
              },
              {
                title: "Our Mission",
                icon: Rocket,
                copy: "Provide educational resources, support, and opportunity to vulnerable communities through faith-guided service.",
              },
              {
                title: "Starting point",
                icon: MapPin,
                copy: "Begin with reachable community needs, then expand only as support, trust, and accountability mature.",
              },
              {
                title: "Measure of progress",
                icon: Target,
                copy: "More children equipped, encouraged, and able to keep showing up for school.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="border border-border bg-card p-6"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/15">
                    <Icon className="h-5 w-5 text-foreground" />
                  </div>
                  <h3 className="mt-5 font-heading text-xl font-semibold text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-3 leading-7 text-muted-foreground">
                    {item.copy}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Journey Timeline */}
      <section className="bg-background py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-foreground">
              Timeline
            </p>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground">
              The journey is being built in public, one faithful step at a time.
            </h2>
          </div>
          <Separator className="my-8" />
          <div className="grid gap-5 md:grid-cols-4">
            {content.milestones.map((milestone, index) => (
              <div
                key={milestone.title}
                className="relative border-t-2 border-primary pt-5"
              >
                <div className="mb-5 flex items-center justify-between">
                  <p className="font-heading text-3xl font-bold text-foreground">
                    {milestone.year}
                  </p>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-teal text-sm font-bold text-brand-ivory">
                    {index + 1}
                  </span>
                </div>
                <h3 className="font-heading text-lg font-semibold text-foreground">
                  {milestone.title}
                </h3>
                <p className="mt-3 leading-7 text-muted-foreground">
                  {milestone.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2026 goals */}
      <section className="bg-brand-teal py-16 text-brand-ivory sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/20">
              <CalendarCheck className="h-6 w-6 text-primary" />
            </div>
            <h2 className="mt-5 font-heading text-3xl font-bold tracking-tight sm:text-4xl">
              2026 goals
            </h2>
            <p className="mt-5 leading-8 text-brand-ivory/80">
              The next phase is intentionally practical: serve better, report
              more clearly, and expand only where the organization can support
              the promise it makes.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {content.goals2026.map((goal, index) => (
              <div
                key={goal}
                className="border border-brand-ivory/15 bg-brand-ivory/[0.06] p-5"
              >
                <p className="text-sm font-semibold uppercase tracking-[0.22em] text-primary">
                  Goal {index + 1}
                </p>
                <p className="mt-3 leading-7 text-brand-ivory/90">{goal}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="bg-accent py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4">
          <div className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr]">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-foreground">
                Values and principles
              </p>
              <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground">
                Core Values
              </h2>
              <p className="mt-3 font-heading text-xl font-semibold text-foreground">
                A premium mission still needs plain standards.
              </p>
              <p className="mt-5 leading-8 text-muted-foreground">
                These values shape what Beacon of Blessings says yes to, what it
                declines, and how it treats every gift entrusted to the work.
              </p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              {coreValues.map((value, index) => {
                const Icon = valueIcons[index] ?? Sparkles;
                return (
                  <Card
                    key={value.title}
                    className="card-interactive border-primary/30 bg-card"
                  >
                    <CardHeader>
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/15">
                          <Icon className="h-5 w-5 text-foreground" />
                        </div>
                        <CardTitle className="text-foreground">
                          {value.title}
                        </CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="leading-7 text-muted-foreground">
                        {value.description}
                      </p>
                      <p className="mt-4 border-l-2 border-primary pl-3 text-sm font-medium italic text-foreground">
                        {value.verse}
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-4">
            {content.operatingPrinciples.map((principle) => (
              <div
                key={principle.title}
                className="border-t border-border pt-4"
              >
                <h3 className="font-heading text-lg font-semibold text-foreground">
                  {principle.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {principle.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Invitation */}
      <section className="bg-background py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4">
          <div className="grid gap-8 border-y border-border py-10 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-foreground">
                Join the movement
              </p>
              <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground">
                Help turn school access from a fragile hope into a durable
                pattern.
              </h2>
              <p className="mt-4 max-w-3xl leading-8 text-muted-foreground">
                Whether you give, volunteer, introduce a partner, or help share
                the work, your support helps Beacon of Blessings serve children
                with more consistency and care.
              </p>
            </div>
            <Link
              href="/contact"
              className="inline-flex h-12 w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-base font-medium text-primary-foreground transition-all hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:w-auto"
            >
              Get In Touch
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
