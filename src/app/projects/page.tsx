import {
  Calendar,
  CheckCircle2,
  DollarSign,
  Heart,
  MapPin,
  TrendingUp,
  Users,
} from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button-variants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { pageMetadata } from "@/lib/metadata";
import {
  getCompletedProjects,
  getCurrentProjects,
  getProjectsPage,
  getUpcomingProjects,
} from "@/lib/sanity/queries";
import { formatProjectArchiveAge, getVerifiedProjectOutcomes } from "@/lib/project-lifecycle";
import { cn } from "@/lib/utils";

export const metadata = pageMetadata({
  path: "/projects",
  title: "Our Projects",
  description: "Explore Beacon of Blessings' current and upcoming education projects in Nigeria, and browse verified results in the project archive.",
});

const iconByKey = {
  map: MapPin,
  money: DollarSign,
  users: Users,
} as const;

export const revalidate = 60;

export default async function ProjectsPage() {
  const [content, archivedProjects, currentProjects, upcomingProjects] = await Promise.all([
    getProjectsPage(),
    getCompletedProjects(),
    getCurrentProjects(),
    getUpcomingProjects(),
  ]);
  const metrics = content.metrics.filter(
    ({ label }) => !/^completed projects?$|^children equipped$/i.test(label.trim()),
  );

  return (
    <div className="flex flex-col">
      {/* Projects overview */}
      <section className="relative bg-brand-teal text-brand-ivory py-20 sm:py-28">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <h1 className="font-heading text-4xl font-bold tracking-tight text-brand-ivory sm:text-5xl">
            {content.hero.title}
          </h1>
          <div className="mx-auto mt-6 max-w-lg border-l-4 border-primary pl-4 text-left">
            <p className="text-lg italic leading-relaxed text-primary">
              &ldquo;{content.hero.verse?.text}&rdquo;
            </p>
            <p className="mt-2 text-sm font-medium text-primary">
              &mdash; {content.hero.verse?.reference}
            </p>
          </div>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="#present-projects"
              className={cn(
                buttonVariants({ size: "lg" }),
                "bg-primary text-primary-foreground hover:bg-primary/90",
              )}
            >
              Present & Upcoming
            </Link>
            <Link
              href="/projects/archive"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "border-brand-ivory/40 bg-brand-ivory/10 text-brand-ivory hover:bg-brand-ivory hover:text-brand-teal",
              )}
            >
              Past Projects Archive
            </Link>
          </div>
        </div>
      </section>

      {/* Impact Stats */}
      <section className="bg-accent py-12 sm:py-16">
        <div className="mx-auto grid max-w-5xl grid-cols-2 gap-6 px-4 md:grid-cols-3">
          {metrics.map((stat) => {
            const Icon =
              iconByKey[stat.iconKey as keyof typeof iconByKey] ?? Users;
            return (
              <div key={stat.label} className="text-center">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                  <Icon className="h-6 w-6 text-foreground" />
                </div>
                <p className="text-2xl font-bold text-foreground sm:text-3xl">
                  {stat.value}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {stat.label}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Current Projects */}
      <section id="present-projects" className="scroll-mt-24 bg-card py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="font-heading text-3xl font-bold tracking-tight text-foreground">
            {content.currentIntro?.title ?? "Current Projects"}
          </h2>
          <p className="mt-2 text-muted-foreground">
            {content.currentIntro?.body ??
              "Active work now moving through planning, funding, delivery, or reporting."}
          </p>
          <Separator className="my-8" />
          <div className="grid gap-6 lg:grid-cols-2">
            {currentProjects.map((project) => (
              <Card
                key={project.slug}
                className="card-interactive border-t-4 border-primary bg-card"
              >
                <CardHeader>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <CardTitle className="text-xl">{project.title}</CardTitle>
                      <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {project.date}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <DollarSign className="h-3.5 w-3.5" />
                          {project.budget}
                        </span>
                      </div>
                    </div>
                    <Badge className="shrink-0 border-primary/20 bg-primary text-primary-foreground">
                      Current
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{project.description}</p>
                  <Separator className="my-5" />
                  <h4 className="mb-3 text-sm font-semibold text-foreground">
                    What this project is working toward
                  </h4>
                  <ul className="space-y-2">
                    {project.impact.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-sm text-muted-foreground"
                      >
                        <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-foreground" />
                        {item}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={`/projects/${project.slug}`}
                    className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-foreground hover:text-muted-foreground"
                  >
                    View project details
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Archived Projects */}
      <section id="project-archive" className="scroll-mt-24 bg-background py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="font-heading text-3xl font-bold tracking-tight text-foreground">
            Project Archive
          </h2>
          <Link
            href="/projects/archive"
            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-foreground hover:text-muted-foreground"
          >
            Open full project archive
          </Link>
          <Separator className="my-8" />
          <div className="space-y-8">
            {archivedProjects.map((project) => {
              const outcomes = getVerifiedProjectOutcomes(project);
              const archiveAge = formatProjectArchiveAge(project);
              return (
                <Card
                  key={project.slug}
                  className="card-interactive border-l-4 border-primary"
                >
                  <CardHeader>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <CardTitle className="text-xl">{project.title}</CardTitle>
                        <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5" />
                            {project.date}
                          </span>
                          {archiveAge && (
                            <span>{project.archiveAfterDate ? "Archive date" : "Scheduled end date"}: {archiveAge}</span>
                          )}
                        </div>
                      </div>
                      <Badge className="shrink-0 border-primary/20 bg-primary/10 text-foreground">
                        {outcomes.length ? "Verified outcomes" : "Outcomes pending"}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {outcomes.length > 0 ? (
                      <ul className="space-y-2">
                        {outcomes.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2 text-sm text-muted-foreground"
                          >
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-foreground" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-muted-foreground">Verified results have not been published.</p>
                    )}
                    <Link
                      href={`/projects/${project.slug}`}
                      className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-foreground hover:text-muted-foreground"
                    >
                      {outcomes.length ? "View archive record" : "View project details"}
                    </Link>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Upcoming Projects */}
      <section id="upcoming-projects" className="scroll-mt-24 bg-muted py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="font-heading text-3xl font-bold tracking-tight text-foreground">
            {content.upcomingIntro.title}
          </h2>
          <p className="mt-2 text-muted-foreground">
            {content.upcomingIntro.body}
          </p>
          <Separator className="my-8" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {upcomingProjects.map((project) => (
              <Card
                key={project.slug}
                className="card-interactive border-t-4 border-primary"
              >
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-lg">{project.title}</CardTitle>
                    <Badge className="shrink-0 border-primary/30 bg-primary/10 text-foreground">
                      Upcoming
                    </Badge>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {project.date}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <DollarSign className="h-3.5 w-3.5" />
                      {project.budget}
                    </span>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{project.description}</p>
                  <ul className="mt-4 space-y-1.5">
                    {project.impact.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-sm text-muted-foreground"
                      >
                        <Heart className="mt-0.5 h-3.5 w-3.5 shrink-0 text-foreground" />
                        {item}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={`/projects/${project.slug}`}
                    className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-foreground hover:text-muted-foreground"
                  >
                    View project details
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-brand-teal text-brand-ivory py-16 sm:py-20">
        <div className="mx-auto max-w-2xl px-4 text-center">
          <h2 className="font-heading text-3xl font-bold tracking-tight text-brand-ivory">
            {content.cta.title}
          </h2>
          <p className="mt-4 text-lg text-brand-ivory/80">
            {content.cta.body}
          </p>
          <div className="mt-8">
            <Link
              href={content.cta.ctas?.[0]?.href ?? "/donate"}
              className={cn(
                buttonVariants({ size: "lg" }),
                "bg-primary text-primary-foreground hover:bg-primary/90",
              )}
            >
              {content.cta.ctas?.[0]?.label ?? "Donate Now"}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
