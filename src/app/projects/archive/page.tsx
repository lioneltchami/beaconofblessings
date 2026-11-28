import { Archive, ArrowRight, Calendar, FileText } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button-variants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { pageMetadata } from "@/lib/metadata";
import { getCompletedProjects } from "@/lib/sanity/queries";
import { formatProjectArchiveAge, getVerifiedProjectOutcomes } from "@/lib/project-lifecycle";
import { cn } from "@/lib/utils";

export const metadata = pageMetadata({
	path: "/projects/archive",
	title: "Project Archive",
	description:
		"Browse past Beacon of Blessings projects and find verified outcomes and reports where available.",
});

export const revalidate = 60;

export default async function ProjectArchivePage() {
	const archivedProjects = await getCompletedProjects();

	return (
		<div className="flex flex-col">
			<section className="bg-brand-teal px-6 py-20 text-brand-ivory md:py-24">
				<div className="mx-auto max-w-4xl">
					<div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/15 text-primary">
						<Archive className="h-6 w-6" />
					</div>
					<h1 className="mt-6 font-heading text-4xl tracking-tight sm:text-5xl">
						Project Archive
					</h1>
					<p className="mt-5 max-w-2xl text-lg leading-8 text-brand-ivory/80">
						Browse past projects, with verified outcomes and reports where available.
					</p>
				</div>
			</section>

			<section className="bg-background px-6 py-16 md:py-20">
				<div className="mx-auto max-w-5xl">
					<div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
						<div>
							<h2 className="font-heading text-3xl text-foreground">
								Archived Projects
							</h2>
						</div>
						<Link
							href="/projects"
							className={cn(
								buttonVariants({ variant: "outline" }),
								"border-border text-foreground",
							)}
						>
							View All Projects
						</Link>
					</div>
					<Separator className="my-8" />

					{archivedProjects.length > 0 ? (
						<div className="grid gap-6">
							{archivedProjects.map((project) => {
								const hasOutcomes = getVerifiedProjectOutcomes(project).length > 0;
								const archiveAge = formatProjectArchiveAge(project);
								return (
									<Card
										key={project.slug}
										className="border-l-4 border-border bg-card"
									>
										<CardHeader>
											<div className="flex flex-wrap items-start justify-between gap-3">
												<div>
													<CardTitle className="text-2xl">
														{project.archiveRecord?.title ?? project.title}
													</CardTitle>
													{project.archiveRecord?.title ? (
														<p className="mt-1 text-sm text-muted-foreground">
															{project.title}
														</p>
													) : null}
													<div className="mt-3 flex flex-wrap gap-3 text-sm text-muted-foreground">
														<span className="inline-flex items-center gap-1">
															<Calendar className="h-4 w-4" />
															{project.date}
														</span>
														{archiveAge && (
															<span>{project.archiveAfterDate ? "Archive date" : "Scheduled end date"}: {archiveAge}</span>
														)}
													</div>
												</div>
												<Badge className="bg-accent text-foreground">
													{hasOutcomes ? "Verified outcomes" : "Outcomes pending"}
												</Badge>
											</div>
										</CardHeader>
										<CardContent>
											<p className="leading-7 text-muted-foreground">
												{hasOutcomes
													? (project.archiveRecord?.summary ?? project.description)
													: "Verified results have not been published."}
											</p>
											<div className="mt-6 flex flex-wrap gap-3">
												<Link
													href={`/projects/${project.slug}`}
													className="inline-flex items-center gap-2 text-sm font-semibold text-foreground hover:text-muted-foreground"
												>
													{project.archiveRecord ? "View archive record" : "View project details"}
													<ArrowRight className="h-4 w-4" />
												</Link>
												{project.archiveRecord?.reportUrl ? (
													<Link
														href={project.archiveRecord.reportUrl}
														className="inline-flex items-center gap-2 text-sm font-semibold text-foreground hover:text-muted-foreground"
													>
														<FileText className="h-4 w-4" />
														Final report
													</Link>
												) : null}
											</div>
										</CardContent>
									</Card>
								);
							})}
						</div>
					) : (
						<Card className="bg-card">
							<CardContent className="p-8">
								<p className="text-muted-foreground">
									No archived projects are available yet.
								</p>
							</CardContent>
						</Card>
					)}
				</div>
			</section>
		</div>
	);
}
