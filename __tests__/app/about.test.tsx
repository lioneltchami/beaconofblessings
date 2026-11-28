import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import AboutPage from "@/app/about/page";
import { aboutPageContent } from "@/data/pages";
// Static data imports for mock return values
import { founders, founders as staticFounders } from "@/data/founders";
import { coreValues, coreValues as staticCoreValues } from "@/data/site";

vi.mock("@/lib/sanity/queries", () => ({
	getAboutPage: vi.fn(() => Promise.resolve(aboutPageContent)),
	getFounders: vi.fn(() => Promise.resolve([...staticFounders])),
	getCoreValues: vi.fn(() => Promise.resolve([...staticCoreValues])),
}));

describe("AboutPage", () => {
	it("renders the page h1 heading", async () => {
		const result = await AboutPage();
		render(result);
		expect(
			screen.getByRole("heading", {
				level: 1,
				name: /about beacon of blessings/i,
			}),
		).toBeInTheDocument();
	});

	it("renders each founder by name", async () => {
		const result = await AboutPage();
		render(result);
		for (const founder of founders) {
			expect(screen.getByText(founder.name)).toBeInTheDocument();
		}
	});

	it("shows the original seal and identifies Nigeria as the current focus", async () => {
		render(await AboutPage());
		expect(screen.getByRole("img", { name: /official seal/i })).toHaveAttribute(
			"src",
			expect.stringContaining("beacon-seal.png"),
		);
		expect(screen.getByText("Current focus")).toBeInTheDocument();
	});

	it("renders each founder's role", async () => {
		const result = await AboutPage();
		render(result);
		for (const founder of founders) {
			expect(screen.getByText(founder.role)).toBeInTheDocument();
		}
	});

	it("renders all core values by title", async () => {
		const result = await AboutPage();
		render(result);
		for (const value of coreValues) {
			expect(screen.getByText(value.title)).toBeInTheDocument();
		}
	});

	it("renders Our Vision card title text", async () => {
		const result = await AboutPage();
		render(result);
		// CardTitle renders as a div (not a heading), so use getByText
		expect(screen.getByText("Our Vision")).toBeInTheDocument();
	});

	it("renders Our Mission card title text", async () => {
		const result = await AboutPage();
		render(result);
		// CardTitle renders as a div (not a heading), so use getByText
		expect(screen.getByText("Our Mission")).toBeInTheDocument();
	});

	it("renders Our Story section heading", async () => {
		const result = await AboutPage();
		render(result);
		expect(
			screen.getByRole("heading", { name: /our story/i }),
		).toBeInTheDocument();
	});

	it("renders Meet Our Founders section heading", async () => {
		const result = await AboutPage();
		render(result);
		expect(
			screen.getByRole("heading", { name: /meet our founders/i }),
		).toBeInTheDocument();
	});

	it("renders founder credibility and leadership responsibility content", async () => {
		const result = await AboutPage();
		render(result);
		expect(document.body).toHaveTextContent(/founder credibility/i);
		expect(document.body).toHaveTextContent(/leadership/i);
		expect(document.body).toHaveTextContent(/program priorities/i);
		expect(document.body).toHaveTextContent(/donor stewardship/i);
	});

	it("connects the about story to the broader education movement", async () => {
		const result = await AboutPage();
		render(result);
		expect(document.body).toHaveTextContent(
			/movement to keep nigerian children learning/i,
		);
		expect(document.body).toHaveTextContent(/beyond a single distribution/i);
	});

	it("renders Core Values section heading", async () => {
		const result = await AboutPage();
		render(result);
		expect(
			screen.getByRole("heading", { name: /core values/i }),
		).toBeInTheDocument();
	});

	it("renders Get In Touch CTA link pointing to /contact", async () => {
		const result = await AboutPage();
		render(result);
		const link = screen.getByRole("link", { name: /get in touch/i });
		expect(link).toBeInTheDocument();
		expect(link).toHaveAttribute("href", "/contact");
	});
});
