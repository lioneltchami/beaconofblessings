import {
	ArrowRight,
	BadgeCheck,
	CheckCircle2,
	Download,
	FileCheck2,
	HeartHandshake,
	ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button-variants";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { partnerPageContent, sponsorTrustBar } from "@/data/sponsors";
import { pageMetadata } from "@/lib/metadata";
import { getPartnerPage } from "@/lib/sanity/queries";
import { cn } from "@/lib/utils";

export const metadata = pageMetadata({
	path: "/partner-with-us",
	title: "Partner With Us",
	description:
		"Corporate sponsorship and partnership options for Beacon of Blessings, including due-diligence proof, funding needs, sponsor tiers, and reporting commitments.",
});

const iconByKey = {
	badge: BadgeCheck,
	file: FileCheck2,
	shield: ShieldCheck,
} as const;

const ctaClass = "h-auto min-h-12 max-w-full whitespace-normal px-5 py-3 text-center";
const secondaryCtaClass =
	"border-current bg-transparent text-brand-ivory hover:bg-brand-ivory hover:text-brand-teal";

export default async function PartnerWithUsPage() {
	const content = await getPartnerPage();

	return (
		<div className="bg-background text-foreground">
			<section className="bg-brand-teal px-4 py-12 text-brand-ivory sm:py-16">
				<div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1.25fr_0.75fr] lg:items-end">
					<div>
						<p className="text-sm font-semibold uppercase">
							{content.hero.eyebrow}
						</p>
						<h1 className="mt-4 max-w-2xl font-heading text-4xl leading-tight sm:text-5xl">
							{content.hero.title}
						</h1>
						<p className="mt-4 max-w-xl text-lg leading-relaxed">
							{content.hero.body}
						</p>
						<div className="mt-7 flex flex-wrap gap-3">
							<Link
								href={content.hero.ctas?.[0]?.href ?? partnerPageContent.hero.ctas[0].href}
								className={cn(buttonVariants({ size: "lg" }), ctaClass)}
							>
								<HeartHandshake aria-hidden="true" />
								{content.hero.ctas?.[0]?.label ?? "Request Sponsor Conversation"}
							</Link>
							<Link
								href={content.hero.ctas?.[1]?.href ?? partnerPageContent.hero.ctas[1].href}
								className={cn(
									buttonVariants({ variant: "outline", size: "lg" }),
									ctaClass,
									secondaryCtaClass,
								)}
							>
								<Download aria-hidden="true" />
								{content.hero.ctas?.[1]?.label ?? "Download Sponsor Brief"}
							</Link>
						</div>
					</div>
					{/* Use documented figures here; older CMS content may conflate purchases with recipients. */}
					<dl className="grid grid-cols-2 gap-x-4 gap-y-5">
						{sponsorTrustBar.map((item) => (
							<div key={item.label} className="flex flex-col-reverse border-l-2 border-primary pl-3">
								<dt className="mt-1 text-xs font-semibold uppercase">
									{item.label}
								</dt>
								<dd className="font-heading text-xl sm:text-2xl">{item.value}</dd>
							</div>
						))}
					</dl>
				</div>
			</section>

			<section className="bg-card px-4 py-12 sm:py-16">
				<div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.85fr_1.15fr]">
					<div>
						<p className="text-sm font-semibold uppercase text-muted-foreground">
							{content.whyPartner.eyebrow}
						</p>
						<h2 className="mt-3 font-heading text-3xl">
							{content.whyPartner.title}
						</h2>
						<p className="mt-4 leading-7 text-muted-foreground">
							{content.whyPartner.body}
						</p>
					</div>
					<ul aria-label="Sponsor due diligence" className="grid gap-5 md:grid-cols-3">
						{partnerPageContent.dueDiligence.map((item) => {
							const Icon = iconByKey[item.iconKey as keyof typeof iconByKey] ?? BadgeCheck;
							return (
								<li key={item.title} className="border-t-2 border-primary pt-4">
									<Icon aria-hidden="true" className="h-6 w-6" />
									<h3 className="mt-3 font-heading text-xl">{item.title}</h3>
									<p className="mt-2 text-base leading-6 text-muted-foreground">{item.description}</p>
									{item.href ? (
										<Link
											href={item.href}
											className="mt-2 inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold underline underline-offset-4"
										>
											{item.ctaLabel ?? "Review"}
											<ArrowRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
										</Link>
									) : null}
								</li>
							);
						})}
					</ul>
				</div>
			</section>

			<section className="border-y border-border px-4 py-12 sm:py-16">
				<div className="mx-auto max-w-6xl">
					<div className="max-w-3xl">
						<h2 className="font-heading text-3xl">
							{content.tiersIntro.title}
						</h2>
						<p className="mt-3 leading-7 text-muted-foreground">{content.tiersIntro.body}</p>
					</div>
					<div className="mt-8 grid gap-5 lg:grid-cols-3">
						{content.tiers.map((tier) => (
							<Card key={tier.name} className="rounded-md border-t-2 border-t-primary shadow-none">
								<CardHeader>
									<p className="text-sm font-semibold uppercase text-muted-foreground">
										{tier.amount}
									</p>
									<h3 className="font-heading text-2xl">{tier.name}</h3>
									<p className="text-sm leading-6 text-muted-foreground">{tier.bestFor}</p>
								</CardHeader>
								<CardContent>
									<p className="border-l-2 border-primary pl-3 text-sm leading-6">
										{tier.funds}
									</p>
									<ul className="mt-5 space-y-2">
										{tier.recognition.map((item) => (
											<li key={item} className="flex gap-2 text-sm leading-6 text-muted-foreground">
												<CheckCircle2 aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-foreground" />
												{item}
											</li>
										))}
									</ul>
								</CardContent>
							</Card>
						))}
					</div>
				</div>
			</section>

			<section className="bg-card px-4 py-12 sm:py-16">
				<div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.8fr_1.2fr]">
					<div>
						<h2 className="font-heading text-3xl">
							{content.needsIntro.title}
						</h2>
						<p className="mt-3 leading-7 text-muted-foreground">{content.needsIntro.body}</p>
					</div>
					<ul className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
						{content.currentNeeds.map((need) => (
							<li key={need.item} className="border-t border-border pt-4">
								<h3 className="font-heading text-xl">{need.item}</h3>
								<p className="mt-1 text-sm font-semibold">
									{need.amount}
								</p>
								<p className="mt-2 text-sm leading-6 text-muted-foreground">{need.detail}</p>
							</li>
						))}
					</ul>
				</div>
			</section>

			<section className="border-t border-border px-4 py-12 sm:py-16">
				<div className="mx-auto max-w-6xl">
					<div className="max-w-3xl">
						<h2 className="font-heading text-3xl">
							{content.processIntro.title}
						</h2>
						<p className="mt-3 leading-7 text-muted-foreground">{content.processIntro.body}</p>
					</div>
					<ol className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
						{content.process.map((step) => (
							<li key={step.step} className="border-t-2 border-primary pt-4">
								<span aria-hidden="true" className="font-heading text-2xl">{step.step}</span>
								<h3 className="mt-2 font-heading text-xl">{step.title}</h3>
								<p className="mt-2 text-sm leading-6 text-muted-foreground">{step.description}</p>
							</li>
						))}
					</ol>
				</div>
			</section>

			<section className="border-t border-border bg-card px-4 py-12 sm:py-16">
				<div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-2">
					{[content.recognitionPolicy, content.reportingPromise].map((section) => (
						<div key={section.title} className="border-l-2 border-primary pl-4">
							<h2 className="font-heading text-2xl">{section.title}</h2>
							<p className="mt-3 text-sm leading-6 text-muted-foreground">{section.body}</p>
							<ul className="mt-5 space-y-2">
								{section.points.map((point) => (
									<li key={point} className="flex gap-2 text-sm leading-6 text-muted-foreground">
										<CheckCircle2 aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-foreground" />
										{point}
									</li>
								))}
							</ul>
						</div>
					))}
				</div>
			</section>

			<section className="bg-brand-teal px-4 py-12 text-brand-ivory sm:py-16">
				<div className="mx-auto flex max-w-6xl flex-col items-start gap-6">
					<div>
						<h2 className="font-heading text-3xl">{content.finalCta.title}</h2>
						<p className="mt-3 max-w-2xl leading-7">
							{content.finalCta.body}
						</p>
					</div>
					<div className="flex flex-wrap gap-3">
						<Link
							href={content.finalCta.ctas[0]?.href ?? partnerPageContent.finalCta.ctas[0].href}
							className={cn(buttonVariants({ size: "lg" }), ctaClass)}
						>
							{content.finalCta.ctas[0]?.label ?? "Request Sponsor Conversation"}
						</Link>
						<Link
							href={content.finalCta.ctas[1]?.href ?? "/transparency"}
							className={cn(
								buttonVariants({ variant: "outline", size: "lg" }),
								ctaClass,
								secondaryCtaClass,
							)}
						>
							{content.finalCta.ctas[1]?.label ?? "Review Transparency"}
						</Link>
					</div>
				</div>
			</section>
		</div>
	);
}
