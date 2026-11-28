import {
	ArrowRight,
	BriefcaseBusiness,
	CheckCircle2,
	Clock,
	ExternalLink,
	FileCheck2,
	Scale,
	ShieldCheck,
	Users,
} from "lucide-react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { pageMetadata } from "@/lib/metadata";
import { getTransparencyPage } from "@/lib/sanity/queries";

export const metadata = pageMetadata({
	path: "/transparency",
	title: "Transparency",
	description:
		"Review Beacon of Blessings' registration, governance, financial reports, and how it uses donations.",
});

export default async function TransparencyPage() {
	const content = await getTransparencyPage();

	return (
		<div className="flex flex-col bg-background">
			<section className="bg-accent px-4 py-16 sm:py-24">
				<div className="mx-auto max-w-6xl">
					<p className="text-sm font-semibold uppercase tracking-[0.16em] text-foreground">
						{content.hero.eyebrow}
					</p>
					<h1 className="mt-4 max-w-4xl font-heading text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
						{content.hero.title}
					</h1>
						<p className="mt-5 max-w-3xl text-lg leading-relaxed text-muted-foreground">
							{content.hero.body}
					</p>
					<div className="mt-8 grid gap-3 sm:grid-cols-3">
						{content.summaryCards.map((card) => (
							<div key={card.title} className="border-l-4 border-primary bg-card px-4 py-3 shadow-sm">
								<p className="text-sm font-semibold text-foreground">{card.title}</p>
								<p className="mt-1 text-sm leading-6 text-muted-foreground">{card.description}</p>
							</div>
						))}
					</div>
				</div>
			</section>

			<section id="registration" className="px-4 py-16">
				<div className="mx-auto max-w-6xl">
					<div className="flex items-center gap-2 text-foreground">
						<Scale className="h-5 w-5" />
						<h2 className="font-heading text-3xl font-bold text-foreground">
							Registration and governance
						</h2>
					</div>
					<div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
						{content.facts.map((fact) => (
							<Card key={fact.label} className="rounded-lg bg-card shadow-sm">
								<CardHeader>
									<CardTitle className="text-lg text-foreground">
										{fact.label}
									</CardTitle>
								</CardHeader>
								<CardContent>
									<p className="text-sm leading-6 text-muted-foreground">
										{fact.value}
									</p>
								</CardContent>
							</Card>
						))}
					</div>
				</div>
			</section>

			<section className="bg-muted px-4 py-16">
				<div className="mx-auto max-w-6xl">
					<div className="flex items-center gap-2 text-foreground">
						<Users className="h-5 w-5" />
						<h2 className="font-heading text-3xl font-bold text-foreground">
							Board and trustees
						</h2>
					</div>
					<div className="mt-6 grid gap-5 md:grid-cols-3">
						{content.boardMembers.map((member) => (
							<Card key={member.name} className="rounded-lg bg-card shadow-sm">
								<CardHeader>
									<CardTitle className="text-xl text-foreground">
										{member.name}
									</CardTitle>
									<p className="text-sm font-semibold text-foreground">{member.role}</p>
								</CardHeader>
								<CardContent>
									<p className="text-sm leading-6 text-muted-foreground">
										{member.focus}
									</p>
								</CardContent>
							</Card>
						))}
					</div>
				</div>
			</section>

			<section className="bg-card px-4 py-16">
				<div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
					<div>
						<div className="flex items-center gap-2 text-foreground">
							<BriefcaseBusiness className="h-5 w-5" />
							<h2 className="font-heading text-3xl font-bold text-foreground">
								Sponsor due diligence
							</h2>
						</div>
						<p className="mt-4 leading-7 text-muted-foreground">
							Corporate and institutional sponsors need a quick path to verify
							legitimacy, understand reporting, and see how recognition is
							handled before they commit funds.
						</p>
					</div>
					<Link
						href="/partner-with-us"
						className="group rounded-lg border border-border bg-accent p-6 shadow-sm transition-colors hover:bg-accent/70"
					>
						<span className="text-sm font-semibold uppercase tracking-[0.14em] text-foreground">
							Corporate giving
						</span>
						<span className="mt-2 block font-heading text-2xl font-bold text-foreground">
							View sponsor readiness
						</span>
						<span className="mt-3 block text-sm leading-6 text-muted-foreground">
							See sponsor tiers, current funding needs, recognition boundaries,
							and the reporting promise for companies, churches, and foundations.
						</span>
						<span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-foreground">
							View sponsor readiness
							<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
						</span>
					</Link>
				</div>
			</section>

			<section id="financials" className="px-4 py-16">
				<div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.9fr_1fr]">
					<div>
						<div className="flex items-center gap-2 text-foreground">
							<ShieldCheck className="h-5 w-5" />
							<h2 className="font-heading text-3xl font-bold text-foreground">
								How donations are used
							</h2>
						</div>
						<p className="mt-4 leading-7 text-muted-foreground">
							Beacon tracks giving by program whenever a donor designates a
							purpose. Undesignated gifts support the highest-priority education
							needs approved by leadership.
						</p>
					</div>
					<div className="grid gap-4">
						{content.donationUse.map((item) => (
							<div key={item.label} className="border-l-4 border-primary bg-card p-5 shadow-sm">
								<p className="font-semibold text-foreground">{item.label}</p>
								<p className="mt-2 text-sm leading-6 text-muted-foreground">
									{item.value}
								</p>
							</div>
						))}
					</div>
				</div>
			</section>

			<section className="bg-card px-4 py-16">
				<div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.85fr_1.15fr]">
					<div>
						<div className="flex items-center gap-2 text-foreground">
							<CheckCircle2 className="h-5 w-5" />
							<h2 className="font-heading text-3xl font-bold text-foreground">
								Stewardship standards
							</h2>
						</div>
						<p className="mt-4 leading-7 text-muted-foreground">
							Top nonprofit transparency pages make donor trust concrete. These
							are the operating standards Beacon is publishing now while formal
							reports and registration files are finalized.
						</p>
					</div>
					<div className="grid gap-4 sm:grid-cols-2">
						{content.stewardshipStandards.map((standard) => (
							<div key={standard.label} className="border border-border bg-background p-5">
								<p className="font-semibold text-foreground">{standard.label}</p>
								<p className="mt-2 text-sm leading-6 text-muted-foreground">
									{standard.value}
								</p>
							</div>
						))}
					</div>
				</div>
			</section>

			<section className="bg-muted px-4 py-16">
				<div className="mx-auto max-w-6xl">
					<div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
						<div>
							<div className="flex items-center gap-2 text-foreground">
								<Clock className="h-5 w-5" />
								<h2 className="font-heading text-3xl font-bold text-foreground">
									Reporting cadence
								</h2>
							</div>
							<p className="mt-4 leading-7 text-muted-foreground">
								Beacon is still young, so the strongest trust signal is clarity:
								what will be reported, when public updates are expected, and
								where donors can ask questions.
							</p>
						</div>
						<ol className="grid gap-3">
							{content.reportingCadence.map((item, index) => (
								<li key={item} className="flex gap-4 bg-card p-4 shadow-sm">
									<span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-teal text-sm font-bold text-brand-ivory">
										{index + 1}
									</span>
									<span className="text-sm leading-6 text-muted-foreground">{item}</span>
								</li>
							))}
						</ol>
					</div>
				</div>
			</section>

			<section className="bg-brand-teal px-4 py-16 text-brand-ivory">
				<div className="mx-auto max-w-6xl">
					<div className="flex items-center gap-2 text-primary">
						<FileCheck2 className="h-5 w-5" />
						<h2 className="font-heading text-3xl font-bold text-brand-ivory">
							Policies and documents
						</h2>
					</div>
						<p className="mt-4 max-w-3xl text-brand-ivory/80">
							Financial documents, annual reports, and formal registration files
							are linked here as they are verified and approved for public
							posting.
						</p>
					<div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
						{content.documentStatuses.map((document) => (
							document.href ? (
								<Link
									key={document.title}
									href={document.href}
									className="rounded-lg bg-brand-ivory/10 px-4 py-4 text-sm text-brand-ivory ring-1 ring-brand-ivory/15 transition-colors hover:bg-brand-ivory/20"
								>
									<span className="flex items-center justify-between gap-3 font-semibold">
										{document.title}
										<ExternalLink className="h-4 w-4 shrink-0" />
									</span>
									<span className="mt-2 inline-flex rounded-full bg-brand-ivory/10 px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-ivory">
										{document.status}
									</span>
									<span className="mt-3 block leading-6 text-brand-ivory/85">{document.description}</span>
								</Link>
							) : (
								<div
									key={document.title}
									className="rounded-lg bg-brand-ivory/10 px-4 py-4 text-sm text-brand-ivory ring-1 ring-brand-ivory/15"
								>
									<span className="font-semibold">{document.title}</span>
									<span className="mt-2 inline-flex rounded-full bg-brand-ivory/10 px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-ivory/80">
										{document.status}
									</span>
									<span className="mt-3 block leading-6 text-brand-ivory/85">{document.description}</span>
								</div>
							)
						))}
					</div>
					<div className="mt-8 flex flex-wrap gap-3">
						{content.policyLinks.map((link) => (
							<Link
								key={link.href}
								href={link.href}
								className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-brand-ivory"
							>
								{link.label}
								<ExternalLink className="h-4 w-4 shrink-0" />
							</Link>
						))}
					</div>
				</div>
			</section>
		</div>
	);
}
