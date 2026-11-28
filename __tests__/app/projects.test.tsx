import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ProjectsPage from "@/app/projects/page";
import { projectsPageContent } from "@/data/pages";
// Static data imports for mock return values
import {
	getCompletedProjects,
	getCurrentProjects,
	getUpcomingProjects,
	getCompletedProjects as staticGetCompleted,
	getCurrentProjects as staticGetCurrent,
	getUpcomingProjects as staticGetUpcoming,
} from "@/data/projects";

vi.mock("@/lib/sanity/queries", () => ({
	getCompletedProjects: vi.fn(() => Promise.resolve(staticGetCompleted())),
	getCurrentProjects: vi.fn(() => Promise.resolve(staticGetCurrent())),
	getProjectsPage: vi.fn(() => Promise.resolve(projectsPageContent)),
	getUpcomingProjects: vi.fn(() => Promise.resolve(staticGetUpcoming())),
}));

describe("ProjectsPage", () => {
	it("renders the page h1 heading", async () => {
		const result = await ProjectsPage();
		render(result);
		expect(
			screen.getByRole("heading", { level: 1, name: /our projects/i }),
		).toBeInTheDocument();
	});

	it("renders archived project titles", async () => {
		const result = await ProjectsPage();
		render(result);
		const archived = getCompletedProjects();
		for (const project of archived) {
			expect(screen.getByText(project.title)).toBeInTheDocument();
		}
	});

	it("renders the upcoming project titles", async () => {
		const result = await ProjectsPage();
		render(result);
		const upcoming = getUpcomingProjects();
		for (const project of upcoming) {
			expect(screen.getByText(project.title)).toBeInTheDocument();
		}
	});

	it("renders the current project titles", async () => {
		const result = await ProjectsPage();
		render(result);
		const current = getCurrentProjects();
		for (const project of current) {
			expect(screen.getByText(project.title)).toBeInTheDocument();
		}
	});

	it("renders Project Archive section heading", async () => {
		const result = await ProjectsPage();
		render(result);
		expect(
			screen.getByRole("heading", { name: /project archive/i }),
		).toBeInTheDocument();
	});

	it("links to the full project archive", async () => {
		const result = await ProjectsPage();
		render(result);
		expect(
			screen.getByRole("link", { name: /open full project archive/i }),
		).toHaveAttribute("href", "/projects/archive");
	});

	it("offers hero links for present work and past projects", async () => {
		const result = await ProjectsPage();
		render(result);

		expect(
			screen.getByRole("link", { name: /present & upcoming/i }),
		).toHaveAttribute("href", "#present-projects");
		expect(
			screen.getByRole("link", { name: /past projects archive/i }),
		).toHaveAttribute("href", "/projects/archive");
	});

	it("labels the relative age as the archive date", async () => {
		const result = await ProjectsPage();
		render(result);
		expect(screen.getAllByText(/archive date: .+ ago|archive date: last/i).length).toBeGreaterThan(0);
	});

	it("does not present the Bible outreach plan as impact after its archive date", async () => {
		vi.useFakeTimers({ toFake: ["Date"] });
		vi.setSystemTime(new Date("2026-11-27T12:00:00Z"));
		try {
			render(await ProjectsPage());
			const card = screen.getByText("Youth Bible Distribution Outreach").closest<HTMLElement>('[data-slot="card"]')!;
			expect(within(card).getByText("Outcomes pending")).toBeInTheDocument();
			expect(within(card).queryByText(/purchase bibles for/i)).not.toBeInTheDocument();
		} finally {
			vi.useRealTimers();
		}
	});

	it("renders Upcoming Projects section heading", async () => {
		const result = await ProjectsPage();
		render(result);
		expect(
			screen.getByRole("heading", { name: /upcoming projects/i }),
		).toBeInTheDocument();
	});

	it("renders Current Projects section heading", async () => {
		const result = await ProjectsPage();
		render(result);
		expect(
			screen.getByRole("heading", { name: /current projects/i }),
		).toBeInTheDocument();
	});

	it("reports purchases rather than a count of children equipped", async () => {
		const result = await ProjectsPage();
		render(result);
		expect(screen.getByText("92")).toBeInTheDocument();
		expect(screen.getByText("School Bags Purchased")).toBeInTheDocument();
		expect(screen.queryByText("Completed Project")).not.toBeInTheDocument();
	});

	it("renders impact stat from the first project financial report", async () => {
		const result = await ProjectsPage();
		render(result);
		expect(screen.getByText("N1,372,200")).toBeInTheDocument();
		expect(screen.getByText(/N1,372,200 received and N1,372,200 spent/i)).toBeInTheDocument();
		expect(screen.getByText("Invested")).toBeInTheDocument();
	});

	it("renders first project details from the financial report", async () => {
		const result = await ProjectsPage();
		render(result);
		expect(screen.getByText(/96 pairs of sandals/i)).toBeInTheDocument();
		expect(screen.getByText(/92 school bags/i)).toBeInTheDocument();
		expect(screen.getByText(/fully covered all project expenditures/i)).toBeInTheDocument();
	});

	it("renders impact stat: 2024 first outreach", async () => {
		const result = await ProjectsPage();
		render(result);
		expect(screen.getByText("First Outreach")).toBeInTheDocument();
	});

	it("renders Donate Now CTA link pointing to /donate", async () => {
		const result = await ProjectsPage();
		render(result);
		const link = screen.getByRole("link", { name: /donate now/i });
		expect(link).toBeInTheDocument();
		expect(link).toHaveAttribute("href", "/donate");
	});
});
