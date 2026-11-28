import {
	ArrowRight,
	BookOpenCheck,
	CheckCircle2,
	ClipboardCheck,
	FileText,
	Goal,
	HeartHandshake,
	MapPin,
	ShieldCheck,
	Users,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { isStockPhoto } from "@/components/stock-photo-label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { pageMetadata } from "@/lib/metadata";
import { getPrograms, getProgramsPage } from "@/lib/sanity/queries";

export const metadata = pageMetadata({
	path: "/programs",
	title: "Programs",
	description:
		"Explore Beacon of Blessings programs that keep children in school through supplies, scholarships, digital access, and accountable donor stewardship.",
});

const iconByKey = {
	book: BookOpenCheck,
	clipboard: ClipboardCheck,
	file: FileText,
	heart: HeartHandshake,
	users: Users,
} as const;

export default async function ProgramsPage() {
	const [content, programs] = await Promise.all([
		getProgramsPage(),
		getPrograms(),
	]);
	const heroImage = content.hero.images?.find(({ src }) => !isStockPhoto(src));

	return (
		<div className="flex flex-col bg-background">
			<section className="bg-accent px-4 py-16 sm:py-24">
				<div className={`mx-auto grid max-w-6xl gap-10 ${heroImage ? "lg:grid-cols-[0.9fr_1.1fr] lg:items-center" : ""}`}>
					<div>
						<p className="text-sm font-semibold uppercase tracking-[0.16em] text-foreground">
							{content.hero.eyebrow}
						</p>
						<h1 className="mt-4 font-heading text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
							{content.hero.title}
						</h1>
						<p className="mt-5 max-w-3xl text-lg leading-relaxed text-muted-foreground">
							{content.hero.body}
						</p>
					</div>
					{heroImage && (
						<div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-muted">
							<Image
								src={heroImage.src}
								alt={heroImage.alt}
								fill
								priority
								sizes="(min-width: 1024px) 44vw, 100vw"
								className="object-cover"
							/>
						</div>
					)}

					<div className="col-span-full grid gap-4 md:grid-cols-3">
						{content.proofCards.map((card, index) => (
							<div
								key={card.title}
								className={[
									"border-l-4 bg-card px-5 py-4 shadow-sm",
									index === 1
										? "border-primary"
										: index === 2
											? "border-border"
											: "border-primary",
								].join(" ")}
							>
								<p className="font-semibold text-foreground">{card.title}</p>
								<p className="mt-2 text-sm leading-6 text-muted-foreground">
									{card.description}
								</p>
							</div>
						))}
					</div>
				</div>
			</section>

			<section className="px-4 py-14 sm:py-16">
				<div className="mx-auto max-w-6xl">
					<div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
						<div>
							<p className="text-sm font-semibold uppercase tracking-[0.16em] text-foreground">
								Program pillars
							</p>
							<h2 className="mt-3 font-heading text-3xl font-bold text-foreground">
								A practical education model, not a one-time handout.
							</h2>
							<p className="mt-4 leading-7 text-muted-foreground">
								Each pathway starts with a concrete barrier to learning, then
								uses partner referrals and documented follow-up to keep support
								accountable without overstating results.
							</p>
						</div>
						<div className="grid gap-4 sm:grid-cols-3">
							{content.pillars.map((pillar) => {
								const Icon =
									iconByKey[pillar.iconKey as keyof typeof iconByKey] ??
									BookOpenCheck;

								return (
									<div
										key={pillar.title}
										className="border border-primary/30 bg-card p-5 shadow-sm"
									>
										<div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-foreground">
											<Icon className="h-5 w-5" />
										</div>
										<h3 className="mt-4 font-semibold text-foreground">
											{pillar.title}
										</h3>
										<p className="mt-2 text-sm leading-6 text-muted-foreground">
											{pillar.description}
										</p>
									</div>
								);
							})}
						</div>
					</div>
				</div>
			</section>

			<section className="px-4 py-16 sm:py-20">
				<div className="mx-auto max-w-6xl">
					<div className="max-w-3xl">
						<p className="text-sm font-semibold uppercase tracking-[0.16em] text-foreground">
							Current pathways
						</p>
						<h2 className="mt-3 font-heading text-3xl font-bold text-foreground">
							Three focused ways to remove school barriers.
						</h2>
					</div>

					<div className="mt-8 grid gap-6 lg:grid-cols-3">
						{programs.map((program) => (
								<Card
									key={program.slug}
									className="overflow-hidden rounded-lg border-t-4 border-t-primary bg-card shadow-sm"
								>
									<CardHeader>
										<div className="flex items-start justify-between gap-3">
											<CardTitle className="text-xl text-foreground">
												{program.title}
											</CardTitle>
											<Badge className="shrink-0 capitalize">
												{program.status}
											</Badge>
										</div>
										<p className="text-sm font-medium text-foreground">
											{program.kicker}
										</p>
									</CardHeader>
									<CardContent className="flex flex-1 flex-col">
										<p className="leading-6 text-muted-foreground">
											{program.summary}
										</p>
										<div className="mt-5 flex items-start gap-2 text-sm text-muted-foreground">
											<MapPin className="mt-0.5 h-4 w-4 shrink-0 text-foreground" />
											<span>{program.location}</span>
										</div>
										<div className="mt-5 border border-primary/30 bg-muted p-4">
											<p className="text-xs font-semibold uppercase tracking-[0.14em] text-foreground">
												How gifts are used
											</p>
											<p className="mt-2 text-sm leading-6 text-muted-foreground">
												{program.giftUses[0]?.amount}{" "}
												{program.giftUses[0]?.description}
											</p>
										</div>
										<ul className="mt-5 space-y-2">
											{program.outcomes.slice(0, 2).map((outcome) => (
												<li
													key={outcome}
													className="flex items-start gap-2 text-sm text-muted-foreground"
												>
													<CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-foreground" />
													{outcome}
												</li>
											))}
										</ul>
										<div className="mt-5 border-t border-primary/30 pt-4">
											<div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-foreground">
												<ShieldCheck className="h-4 w-4 text-foreground" />
												Donor proof
											</div>
											<p className="mt-2 text-sm leading-6 text-muted-foreground">
												{program.proofPoints[0]}
											</p>
										</div>
										<Link
											href={`/programs/${program.slug}`}
											className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-foreground transition-colors hover:text-muted-foreground"
										>
											{program.ctaLabel}
											<ArrowRight className="h-4 w-4" />
										</Link>
									</CardContent>
								</Card>
						))}
					</div>
				</div>
			</section>

			<section className="bg-card px-4 py-14 sm:py-16">
				<div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
					<div>
						<div className="flex items-center gap-2 text-foreground">
							<Goal className="h-5 w-5" />
							<span className="text-sm font-semibold uppercase tracking-[0.16em]">
								2026 impact goals
							</span>
						</div>
						<h2 className="mt-3 font-heading text-3xl font-bold text-foreground">
							Growth targets tied to accountable delivery.
						</h2>
						<p className="mt-4 leading-7 text-muted-foreground">
							These goals describe the direction for 2026. Final scale depends
							on partner readiness, verified need, available funding, and
							completed delivery records.
						</p>
					</div>
					<ul className="grid gap-3">
						{content.goals.map((goal) => (
							<li
								key={goal}
								className="flex items-start gap-3 border-l-4 border-primary bg-background px-5 py-4 text-sm leading-6 text-muted-foreground"
							>
								<CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-foreground" />
								<span>{goal}</span>
							</li>
						))}
					</ul>
				</div>
			</section>

			<section className="bg-brand-teal px-4 py-14 text-brand-ivory">
				<div className="mx-auto flex max-w-5xl flex-col gap-6 md:flex-row md:items-center md:justify-between">
					<div className="max-w-2xl">
						<div className="flex items-center gap-2 text-primary">
							<HeartHandshake className="h-5 w-5" />
							<span className="text-sm font-semibold uppercase tracking-[0.16em]">
								Restricted giving welcome
							</span>
						</div>
						<h2 className="mt-3 font-heading text-3xl font-bold">
							Give to the program that matches your conviction.
						</h2>
						<p className="mt-3 text-brand-ivory/80">
							Restricted gifts are assigned to the selected program whenever
							possible. If a program is fully funded, delayed, or unable to use
							the gift responsibly, Beacon may contact donors or apply funds to
							the closest education need in line with its charitable purpose.
						</p>
					</div>
					<Link
						href="/donate"
						className="inline-flex h-11 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
					>
						Donate now
					</Link>
				</div>
			</section>

			<section className="px-4 py-16 sm:py-20">
				<div className="mx-auto max-w-6xl">
					<div className="max-w-3xl">
						<p className="text-sm font-semibold uppercase tracking-[0.16em] text-foreground">
							Action paths
						</p>
						<h2 className="mt-3 font-heading text-3xl font-bold text-foreground">
							Choose the next step that fits your role.
						</h2>
					</div>
					<div className="mt-8 grid gap-5 md:grid-cols-3">
						{content.actionPaths.map((path) => {
							const Icon =
								iconByKey[path.iconKey as keyof typeof iconByKey] ??
								HeartHandshake;

							return (
								<div key={path.title} className="bg-card p-6 shadow-sm">
									<div className="flex h-11 w-11 items-center justify-center rounded-full bg-accent text-foreground">
										<Icon className="h-5 w-5" />
									</div>
									<h3 className="mt-5 font-semibold text-foreground">
										{path.title}
									</h3>
									<p className="mt-2 text-sm leading-6 text-muted-foreground">
										{path.description}
									</p>
									<Link
										href={path.href ?? "/contact"}
										className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-foreground transition-colors hover:text-muted-foreground"
									>
										{path.ctaLabel ?? "Learn more"}
										<ArrowRight className="h-4 w-4" />
									</Link>
								</div>
							);
						})}
					</div>
				</div>
			</section>
		</div>
	);
}
