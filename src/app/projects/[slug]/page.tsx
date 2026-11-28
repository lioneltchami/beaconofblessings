import {
	Archive,
	ArrowLeft,
	Calendar,
	CheckCircle2,
	Clock3,
	DollarSign,
	FileText,
	UserRound,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button-variants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { publishedAlbumPhotos } from "@/data/albums";
import { pageMetadata } from "@/lib/metadata";
import { getAlbum, getProject, getProjectSlugs } from "@/lib/sanity/queries";
import {
	formatProjectArchiveAge,
	getProjectLifecycle,
	getVerifiedProjectOutcomes,
} from "@/lib/project-lifecycle";
import { cn } from "@/lib/utils";

interface ProjectDetailPageProps {
	params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
	const slugs = await getProjectSlugs();
	return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
	params,
}: ProjectDetailPageProps): Promise<Metadata> {
	const { slug } = await params;
	const project = await getProject(slug);

	if (!project) {
		return pageMetadata({
			path: `/projects/${encodeURIComponent(slug)}`,
			title: "Project Not Found",
			description: "This Beacon of Blessings project could not be found.",
			noindex: true,
		});
	}

	const isArchived = getProjectLifecycle(project) === "archived";
	const outcomesPending = isArchived && !getVerifiedProjectOutcomes(project).length;
	return pageMetadata({
		path: `/projects/${encodeURIComponent(project.slug)}`,
		title: project.title,
		description: outcomesPending
			? `View the archived ${project.title} project. Verified results have not been published.`
			: (isArchived ? project.archiveRecord?.summary : undefined) ?? project.description,
	});
}

export const revalidate = 60;

export default async function ProjectDetailPage({ params }: ProjectDetailPageProps) {
	const { slug } = await params;
	const project = await getProject(slug);
	if (!project) notFound();

	const lifecycle = getProjectLifecycle(project);
	const isArchived = lifecycle === "archived";
	const archiveAge = isArchived ? formatProjectArchiveAge(project) : null;
	const outcomes = isArchived ? getVerifiedProjectOutcomes(project) : [];
	const outcomesPending = isArchived && !outcomes.length;
	const outcomesTitle = outcomesPending
		? "Outcomes Pending"
		: isArchived ? "Verified Outcomes" : "Project Goals";
	const archiveRecord = project.archiveRecord;
	const albumSlug = isArchived
		? archiveRecord?.galleryHref?.match(/^\/gallery\/([a-z0-9-]+)$/)?.[1]
		: undefined;
	const album = albumSlug ? await getAlbum(albumSlug) : null;
	const galleryHref = publishedAlbumPhotos(album?.photos).length
		? archiveRecord?.galleryHref
		: undefined;
	const terms = project.termsOfReference;

	return (
		<div className="flex flex-col">
			<section className="bg-accent px-6 py-16 md:py-20">
				<div className="mx-auto max-w-5xl">
					<Link
						href={isArchived ? "/projects/archive" : "/projects"}
						className="inline-flex items-center gap-2 text-sm font-semibold text-foreground hover:text-muted-foreground"
					>
						<ArrowLeft className="h-4 w-4" />
						{isArchived ? "Back to archive" : "Back to projects"}
					</Link>
					<div className="mt-8 max-w-3xl">
						<Badge className="bg-accent text-foreground">
							{isArchived ? "Archived Project" : `${lifecycle} Project`}
						</Badge>
						<h1 className="mt-4 font-heading text-4xl tracking-tight text-foreground sm:text-5xl">
							{project.title}
						</h1>
						<p className="mt-5 text-lg leading-8 text-muted-foreground">
							{outcomesPending
								? (terms?.purpose ?? "This project is listed in the archive.")
								: (isArchived ? archiveRecord?.summary : undefined) ?? project.description}
						</p>
					</div>
				</div>
			</section>

			<section className="bg-card px-6 py-16 md:py-20">
				<div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[0.72fr_0.28fr]">
					<div>
						<Card>
							<CardHeader>
								<CardTitle role="heading" aria-level={2}>{outcomesTitle}</CardTitle>
							</CardHeader>
							<CardContent>
								{outcomesPending ? (
									<p className="text-sm leading-6 text-muted-foreground">
										Verified results have not been published.
									</p>
								) : (
									<ul className="space-y-3">
										{(isArchived ? outcomes : project.impact).map((item) => (
											<li
												key={item}
												className="flex gap-3 text-sm leading-6 text-muted-foreground"
											>
												{isArchived && <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-foreground" />}
												{item}
											</li>
										))}
									</ul>
								)}
							</CardContent>
						</Card>

						{terms ? (
							<Card className="mt-8 border-l-4 border-primary">
								<CardHeader>
									<CardTitle>{terms.title ?? "Term of Reference"}</CardTitle>
								</CardHeader>
								<CardContent className="space-y-6">
									{terms.projectLead ? (
										<div className="flex items-start gap-3 rounded-lg bg-background p-4">
											<UserRound className="mt-0.5 h-5 w-5 shrink-0 text-foreground" />
											<div>
												<p className="text-sm font-semibold text-foreground">
													Project lead
												</p>
												<p className="text-sm text-muted-foreground">
													{terms.projectLead}
												</p>
											</div>
										</div>
									) : null}
									{terms.purpose ? (
										<div>
											<h2 className="text-sm font-semibold uppercase tracking-wide text-foreground">
												Purpose
											</h2>
											<p className="mt-2 leading-7 text-muted-foreground">
												{terms.purpose}
											</p>
										</div>
									) : null}
									{terms.budget?.amount || terms.budget?.notes ? (
										<div>
											<h2 className="text-sm font-semibold uppercase tracking-wide text-foreground">
												Budget and Control
											</h2>
											{terms.budget.amount ? (
												<p className="mt-2 font-semibold text-foreground">
													{terms.budget.amount}
												</p>
											) : null}
											{terms.budget.notes ? (
												<p className="mt-2 leading-7 text-muted-foreground">
													{terms.budget.notes}
												</p>
											) : null}
										</div>
									) : null}
									<div className="grid gap-6 md:grid-cols-2">
										<TorList title="Scope" items={terms.scope} />
										<TorList title="Planned Timeline" items={terms.timeline} />
										<TorList
											title="Responsibilities"
											items={terms.responsibilities}
										/>
										<TorList title="Deliverables" items={terms.deliverables} />
										<TorList
											title="Success Measures"
											items={terms.successMeasures}
										/>
										<TorList title="Reporting" items={terms.reporting} />
									</div>
								</CardContent>
							</Card>
						) : null}

						{isArchived && archiveRecord && (archiveRecord.reportUrl || galleryHref) ? (
							<Card className="mt-8 border-l-4 border-border">
								<CardHeader>
									<div className="flex items-center gap-2 text-foreground">
										<Archive className="h-5 w-5" />
										<CardTitle>Archive Record</CardTitle>
									</div>
								</CardHeader>
								<CardContent>
									<div className="flex flex-wrap gap-3">
										{archiveRecord.reportUrl ? (
											<Link
												href={archiveRecord.reportUrl}
												className={cn(
													buttonVariants(),
													"bg-primary text-primary-foreground hover:bg-primary/90",
												)}
											>
												<FileText className="h-4 w-4" />
												View Final Report
											</Link>
										) : null}
										{galleryHref ? (
											<Link
												href={galleryHref}
												className={buttonVariants({ variant: "outline" })}
											>
												View Photos
											</Link>
										) : null}
									</div>
								</CardContent>
							</Card>
						) : null}
					</div>

					<aside>
						<Card className="sticky top-24">
							<CardHeader>
								<CardTitle className="text-lg">Project Details</CardTitle>
							</CardHeader>
							<CardContent className="space-y-4 text-sm">
								<div className="flex items-start gap-3">
									<Calendar className="mt-0.5 h-4 w-4 text-foreground" />
									<div>
										<p className="font-semibold">{outcomesPending ? "Scheduled timeline" : "Timeline"}</p>
										<p className="text-muted-foreground">{project.date}</p>
									</div>
								</div>
								<div className="flex items-start gap-3">
									<DollarSign className="mt-0.5 h-4 w-4 text-foreground" />
									<div>
										<p className="font-semibold">{outcomesPending ? "Planned budget" : "Budget"}</p>
										<p className="text-muted-foreground">{project.budget}</p>
									</div>
								</div>
								{archiveAge ? (
									<div className="flex items-start gap-3">
										<Clock3 className="mt-0.5 h-4 w-4 text-foreground" />
										<div>
											<p className="font-semibold">{project.archiveAfterDate ? "Archive date" : "Scheduled end date"}</p>
											<p className="text-muted-foreground">
												{archiveAge}
											</p>
										</div>
									</div>
								) : null}
							</CardContent>
						</Card>
					</aside>
				</div>
			</section>
		</div>
	);
}

function TorList({
	title,
	items,
}: {
	title: string;
	items?: string[];
}) {
	if (!items?.length) return null;

	return (
		<div>
			<h2 className="text-sm font-semibold uppercase tracking-wide text-foreground">
				{title}
			</h2>
			<ul className="mt-3 list-disc space-y-2 pl-4">
				{items.map((item) => (
					<li
						key={item}
						className="text-sm leading-6 text-muted-foreground"
					>
						{item}
					</li>
				))}
			</ul>
		</div>
	);
}
