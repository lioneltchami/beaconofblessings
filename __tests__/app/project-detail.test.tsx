import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ProjectDetailPage, {
	generateMetadata,
	generateStaticParams,
} from "@/app/projects/[slug]/page";
import { getAlbum as staticGetAlbum } from "@/data/albums";
import {
	getProjectBySlug as staticGetProjectBySlug,
	getProjectSlugs as staticGetProjectSlugs,
} from "@/data/projects";

vi.mock("@/lib/sanity/queries", () => ({
	getAlbum: vi.fn((slug: string) => Promise.resolve(staticGetAlbum(slug) ?? null)),
	getProject: vi.fn((slug: string) => Promise.resolve(staticGetProjectBySlug(slug))),
	getProjectSlugs: vi.fn(() => Promise.resolve(staticGetProjectSlugs())),
}));

describe("ProjectDetailPage", () => {
	it("generates static params for project detail pages", async () => {
		await expect(generateStaticParams()).resolves.toContainEqual({
			slug: "school-supplies-drive-2024",
		});
	});

	it("renders an archived project record with report link", async () => {
		const result = await ProjectDetailPage({
			params: Promise.resolve({ slug: "school-supplies-drive-2024" }),
		});
		render(result);

		expect(
			screen.getByRole("heading", {
				level: 1,
				name: /first project - educational supplies outreach 2024/i,
			}),
		).toBeInTheDocument();
		expect(screen.getByText(/archived project/i)).toBeInTheDocument();
		expect(screen.getByRole("link", { name: /view final report/i })).toHaveAttribute(
			"href",
			"/documents/beacon-of-blessings-first-project-financial-report-2024.pdf",
		);
		expect(screen.queryByRole("link", { name: /view photos/i })).not.toBeInTheDocument();
	});

	it("renders the youth Bible project term of reference", async () => {
		const result = await ProjectDetailPage({
			params: Promise.resolve({ slug: "youth-bible-distribution-june-2026" }),
		});
		render(result);

		expect(
			screen.getByRole("heading", {
				level: 1,
				name: /youth bible distribution outreach/i,
			}),
		).toBeInTheDocument();
		expect(screen.getByText(/project lead/i)).toBeInTheDocument();
		expect(screen.getByText("Femi")).toBeInTheDocument();
		expect(screen.getAllByText(/N150,000 - N200,000/i).length).toBeGreaterThan(0);
		expect(screen.getByText(/term of reference/i)).toBeInTheDocument();
		expect(screen.getByText(/receipts and a short report/i)).toBeInTheDocument();
	});

	it("shows pending outcomes, not the original plan as final results", async () => {
		vi.useFakeTimers({ toFake: ["Date"] });
		vi.setSystemTime(new Date("2026-06-16T12:00:00Z"));
		try {
			render(await ProjectDetailPage({
				params: Promise.resolve({ slug: "youth-bible-distribution-june-2026" }),
			}));
			expect(screen.getByRole("heading", { name: "Outcomes Pending" })).toBeInTheDocument();
			expect(screen.getByText("Archive date")).toBeInTheDocument();
			expect(screen.getByText("yesterday")).toBeInTheDocument();
			expect(screen.queryByRole("heading", { name: "Verified Outcomes" })).not.toBeInTheDocument();
			expect(screen.queryByRole("link", { name: /view final report/i })).not.toBeInTheDocument();
		} finally {
			vi.useRealTimers();
		}
	});

	it("uses project content in metadata", async () => {
		const metadata = await generateMetadata({
			params: Promise.resolve({ slug: "school-supplies-drive-2024" }),
		});

		expect(metadata.title).toEqual({ absolute: expect.stringContaining("First Project") });
		expect(metadata.description).toContain("published financial report");
		expect(metadata.alternates?.canonical?.toString()).toMatch(/\/projects\/school-supplies-drive-2024$/);
	});
});
