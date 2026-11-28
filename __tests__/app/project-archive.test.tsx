import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ProjectArchivePage from "@/app/projects/archive/page";
import { getCompletedProjects } from "@/lib/sanity/queries";

vi.mock("@/lib/sanity/queries", () => ({
	getCompletedProjects: vi.fn(),
}));

describe("ProjectArchivePage", () => {
	it("renders the project archive heading and empty state", async () => {
		vi.mocked(getCompletedProjects).mockResolvedValueOnce([]);
		const result = await ProjectArchivePage();
		render(result);

		expect(
			screen.getByRole("heading", { level: 1, name: /project archive/i }),
		).toBeInTheDocument();
		expect(
			screen.getByText(/no archived projects are available/i),
		).toBeInTheDocument();
	});

	it("renders the archive record returned for a completed project", async () => {
		vi.mocked(getCompletedProjects).mockResolvedValueOnce([
			{
				_id: "project.school-supplies-drive-2024",
				_type: "project",
				slug: "school-supplies-drive-2024",
				title: "Educational Supplies Outreach",
				status: "completed",
				date: "2024",
				budget: "",
				description: "School supplies outreach.",
				impact: [],
				featured: false,
				archiveRecord: {
					title: "Educational Supplies Outreach Archive",
					summary: "School supplies were delivered.",
					outcomes: ["Delivered school supplies."],
				},
			},
		]);
		const result = await ProjectArchivePage();
		render(result);

		expect(
			screen.getByText("Educational Supplies Outreach Archive"),
		).toBeInTheDocument();
		expect(screen.getByText("Verified outcomes")).toBeInTheDocument();
		expect(
			screen.getByRole("link", { name: /view archive record/i }),
		).toHaveAttribute("href", "/projects/school-supplies-drive-2024");
	});
});
