import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import GalleryPage from "@/app/gallery/page";
import { albums } from "@/data/albums";
import { galleryPageContent } from "@/data/pages";

vi.mock("@/lib/sanity/queries", () => ({
	getAlbums: vi.fn(() => Promise.resolve([...albums])),
	getGalleryPage: vi.fn(() => Promise.resolve(galleryPageContent)),
}));

describe("GalleryPage", () => {
	it("renders Gallery heading", async () => {
		const result = await GalleryPage();
		render(result);
		expect(
			screen.getByRole("heading", { level: 1, name: /gallery/i }),
		).toBeInTheDocument();
	});

	it("does not render filter buttons for placeholder albums", async () => {
		const result = await GalleryPage();
		render(result);
		expect(screen.queryByRole("group", { name: /filter albums/i })).not.toBeInTheDocument();
	});

	it("points visitors to completed projects when no photos are published", async () => {
		const result = await GalleryPage();
		render(result);
		expect(screen.getByText("No photo albums have been published yet.")).toBeInTheDocument();
		expect(screen.getByRole("link", { name: "View completed projects" })).toHaveAttribute("href", "/projects/archive");
		expect(screen.queryByText(albums[0].title)).not.toBeInTheDocument();
	});
});
