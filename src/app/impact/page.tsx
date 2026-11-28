import { Camera, CheckCircle2, FileText, TrendingUp } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { isStockPhoto, StockPhotoLabel } from "@/components/stock-photo-label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { pageMetadata } from "@/lib/metadata";
import { getImpactPage } from "@/lib/sanity/queries";

export const metadata = pageMetadata({
	path: "/impact",
	title: "Impact",
	description:
		"See Beacon of Blessings annual results, impact metrics, evidence practices, and education outcomes for vulnerable Nigerian communities.",
});

export default async function ImpactPage() {
	const content = await getImpactPage();
	const heroImage = content.hero.images?.find(({ src }) => !isStockPhoto(src));
	const documentaryImages = content.visualProof.images.filter(({ src }) => !isStockPhoto(src));
	const illustration = content.visualProof.images.find(({ src }) => isStockPhoto(src));
	const isIllustrated = documentaryImages.length === 0 && illustration !== undefined;
	const visualImages = isIllustrated ? [illustration] : documentaryImages;

	return (
		<div className="flex flex-col bg-background">
			<section className="bg-muted px-4 py-16 sm:py-24">
				<div className={`mx-auto grid max-w-6xl gap-10 ${heroImage ? "lg:grid-cols-[0.92fr_1.08fr] lg:items-center" : ""}`}>
					<div>
						<p className="text-sm font-semibold uppercase tracking-[0.16em] text-foreground">
							{content.hero.eyebrow}
						</p>
						<h1 className="mt-4 max-w-4xl font-heading text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
							{content.hero.title}
						</h1>
						<p className="mt-5 max-w-3xl text-lg leading-relaxed text-muted-foreground">
							{content.hero.body}
						</p>
						<div className="mt-8 inline-flex items-center gap-2 bg-card px-4 py-2 text-sm font-semibold text-foreground shadow-sm">
							<TrendingUp className="h-4 w-4 text-foreground" />
							{content.report.period}
						</div>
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
				</div>
			</section>

			<section className="px-4 py-14">
				<div className="mx-auto grid max-w-6xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
					{content.metrics.map((metric) => (
						<Card key={metric.label} className="rounded-lg bg-card shadow-sm">
							<CardHeader>
								<p className="text-3xl font-bold text-foreground">{metric.value}</p>
								<CardTitle className="text-lg">{metric.label}</CardTitle>
							</CardHeader>
							<CardContent>
								<p className="text-sm leading-6 text-muted-foreground">
									{metric.detail}
								</p>
							</CardContent>
						</Card>
					))}
				</div>
			</section>

			<section className="bg-muted px-4 py-16">
				<div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.85fr_1fr] lg:items-start">
					<div>
						<p className="text-sm font-semibold uppercase tracking-[0.16em] text-foreground">
							Annual results
						</p>
						<h2 className="mt-3 font-heading text-3xl font-bold text-foreground">
							{content.report.headline}
						</h2>
						<p className="mt-4 leading-7 text-muted-foreground">
							The launch year established a practical baseline: identify
							students with school partners, fund the materials they need, and
							keep enough evidence for donors to see what happened.
						</p>
						<Link
							href="/transparency"
							className="mt-6 inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
						>
							View accountability
						</Link>
					</div>
					<div className="grid gap-4 sm:grid-cols-2">
						{content.outcomePathway.map((item, index) => (
							<div key={item.step} className="bg-card p-5 shadow-sm">
								<p className="text-xs font-bold uppercase tracking-[0.16em] text-foreground">
									Step {index + 1}
								</p>
								<h3 className="mt-2 font-heading text-xl font-semibold text-foreground">
									{item.step}
								</h3>
								<p className="mt-2 text-sm leading-6 text-muted-foreground">
									{item.description}
								</p>
							</div>
						))}
					</div>
				</div>
			</section>

			<section className="px-4 py-16">
				<div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1fr_0.8fr]">
					<Card className="rounded-lg bg-card shadow-sm">
						<CardHeader>
							<div className="flex items-center gap-2 text-foreground">
								<FileText className="h-5 w-5 text-foreground" />
								<CardTitle className="text-2xl">Evidence we keep</CardTitle>
							</div>
						</CardHeader>
						<CardContent>
							<ul className="grid gap-3 sm:grid-cols-2">
								{content.report.evidence.map((item) => (
									<li key={item} className="flex items-start gap-3 text-sm leading-6 text-muted-foreground">
										<CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-foreground" />
										{item}
									</li>
								))}
							</ul>
						</CardContent>
					</Card>

					<div className="bg-brand-teal p-6 text-brand-ivory shadow-sm">
						<div className="flex items-center gap-2 text-primary">
							<Camera className="h-5 w-5" />
							<p className="text-sm font-semibold uppercase tracking-[0.16em]">
								Photo and report framing
							</p>
						</div>
						<p className="mt-4 leading-7 text-brand-ivory/85">
							Beacon publishes child-safe photos, delivery summaries, and
							annual report links as documentation is approved. Public updates
							focus on verified totals and community context rather than
							exposing children&apos;s private stories.
						</p>
					</div>
				</div>
			</section>

			<section className="bg-brand-teal px-4 py-16 text-brand-ivory">
				<div className="mx-auto max-w-6xl">
					<div className="max-w-2xl">
						<p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
							{isIllustrated ? "Education in context" : content.visualProof.eyebrow}
						</p>
						<h2 className="mt-3 font-heading text-3xl font-bold">
							{isIllustrated ? "Learning environments" : content.visualProof.title}
						</h2>
						<p className="mt-4 leading-7 text-brand-ivory/75">
							{isIllustrated
								? "This photo illustrates school life. It does not document Beacon's work."
								: content.visualProof.body}
						</p>
					</div>
					<div className={`mt-8 grid gap-4 ${isIllustrated ? "max-w-lg" : "sm:grid-cols-2 lg:grid-cols-4"}`}>
						{visualImages.map((image) => (
							<figure
								key={image.title}
								className="overflow-hidden rounded-lg bg-brand-ivory/10"
							>
								<div className="relative aspect-[4/3]">
									<Image
										src={image.src}
										alt={image.alt}
										fill
										sizes={isIllustrated ? "(min-width: 544px) 512px, 100vw" : "(min-width: 1024px) 22vw, (min-width: 640px) 50vw, 100vw"}
										className="object-cover"
									/>
									<StockPhotoLabel src={image.src} />
								</div>
								<figcaption className="p-4 text-sm font-semibold">
									{image.title}
								</figcaption>
							</figure>
						))}
					</div>
				</div>
			</section>
		</div>
	);
}
