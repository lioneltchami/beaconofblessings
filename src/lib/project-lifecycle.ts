export type ProjectLifecycleStatus = "archived" | "current" | "upcoming";
export type ProjectLifecycleMode = "auto" | "manual";

export interface ProjectLifecycleFields {
	status?: "completed" | "current" | "upcoming";
	lifecycleMode?: ProjectLifecycleMode;
	startDate?: string;
	endDate?: string;
	archiveAfterDate?: string;
	autoArchiveAfterEndDate?: boolean;
	date?: string;
}

const fallbackStatus: ProjectLifecycleStatus = "upcoming";

function parseDate(
	value?: string,
	boundary: "start" | "end" = "start",
): Date | null {
	if (!value) return null;
	const trimmed = value.trim();
	if (!trimmed) return null;
	const isDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(trimmed);
	const date = isDateOnly
		? new Date(
				`${trimmed}T${boundary === "end" ? "23:59:59.999" : "00:00:00.000"}Z`,
			)
		: new Date(trimmed);
	return Number.isNaN(date.getTime()) ? null : date;
}

function inferEndDate(project: ProjectLifecycleFields): Date | null {
	const endDate =
		parseDate(project.archiveAfterDate, "end") ??
		parseDate(project.endDate, "end");
	if (endDate) return endDate;
	const years = project.date?.match(/\b(?:19|20)\d{2}\b/g);
	if (!years?.length) return null;
	const year = years[years.length - 1];
	return new Date(`${year}-12-31T00:00:00.000Z`);
}

function getFallbackStatus(project: ProjectLifecycleFields): ProjectLifecycleStatus {
	return project.status === "completed" ? "archived" : (project.status ?? fallbackStatus);
}

export function getProjectLifecycle(
	project: ProjectLifecycleFields,
	now = new Date(),
): ProjectLifecycleStatus {
	if (project.lifecycleMode === "manual") return getFallbackStatus(project);

	const startDate = parseDate(project.startDate, "start");
	const archiveDate =
		parseDate(project.archiveAfterDate, "end") ??
		(project.autoArchiveAfterEndDate === false
			? null
			: parseDate(project.endDate, "end"));
	const currentTime = now.getTime();

	if (startDate && currentTime < startDate.getTime()) return "upcoming";
	if (archiveDate && currentTime > archiveDate.getTime()) return "archived";
	if (startDate && currentTime >= startDate.getTime()) return "current";

	return getFallbackStatus(project);
}

export function getVerifiedProjectOutcomes(project: {
	archiveRecord?: { outcomes?: string[] | null } | null;
}): string[] {
	return project.archiveRecord?.outcomes?.filter((outcome) => outcome.trim()) ?? [];
}

export function formatProjectArchiveAge(
	project: ProjectLifecycleFields,
	now = new Date(),
): string | null {
	const date = parseDate(project.archiveAfterDate, "end")
		?? parseDate(project.endDate, "end");
	if (!date || date.getTime() >= now.getTime()) return null;

	const day = 86_400_000;
	const days = Math.floor(now.getTime() / day) - Math.floor(date.getTime() / day);
	const formatter = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
	if (days < 60) return formatter.format(-days, "day");
	if (days < 730) return formatter.format(-Math.floor(days / 30), "month");
	return formatter.format(-Math.floor(days / 365), "year");
}

export function sortProjectsByLifecycleDate<T extends ProjectLifecycleFields>(
	projects: T[],
	status: ProjectLifecycleStatus,
): T[] {
	return [...projects].sort((a, b) => {
		const aDate = parseDate(
			status === "archived"
				? (a.archiveAfterDate ?? a.endDate)
				: a.startDate,
			status === "archived" ? "end" : "start",
		)
			?? inferEndDate(a)
			?? parseDate(a.startDate, "start");
		const bDate = parseDate(
			status === "archived"
				? (b.archiveAfterDate ?? b.endDate)
				: b.startDate,
			status === "archived" ? "end" : "start",
		)
			?? inferEndDate(b)
			?? parseDate(b.startDate, "start");

		const aTime = aDate?.getTime() ?? 0;
		const bTime = bDate?.getTime() ?? 0;

		return status === "archived" ? bTime - aTime : aTime - bTime;
	});
}
