import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import PartnerWithUsPage from "@/app/partner-with-us/page";
import {
	partnerPageContent,
	sponsorCurrentNeeds,
	sponsorDueDiligence,
	sponsorTiers,
} from "@/data/sponsors";
import { getPartnerPage } from "@/lib/sanity/queries";

vi.mock("@/lib/sanity/queries", () => ({
	getPartnerPage: vi.fn(() => Promise.resolve(partnerPageContent)),
}));

describe("PartnerWithUsPage", () => {
	it("renders a sponsor-focused hero and primary actions", async () => {
		render(await PartnerWithUsPage());

		expect(
			screen.getByRole("heading", {
				level: 1,
				name: /partner with beacon of blessings/i,
			}),
		).toBeInTheDocument();
		const inquiryLinks = screen.getAllByRole("link", { name: /request sponsor conversation/i });
		expect(inquiryLinks).toHaveLength(2);
		for (const link of inquiryLinks) {
			expect(link).toHaveAttribute("href", "/contact?subject=Corporate%20Sponsorship");
		}
		expect(
			screen.getByRole("link", { name: /download sponsor brief/i }),
		).toHaveAttribute(
			"href",
			"/documents/beacon-of-blessings-sponsor-brief-2026.pdf",
		);
	});

	it("summarizes due diligence facts sponsors expect", async () => {
		vi.mocked(getPartnerPage).mockResolvedValueOnce({
			...partnerPageContent,
			trustBar: [{ value: "92+", label: "Children Equipped" }],
		});
		render(await PartnerWithUsPage());

		for (const item of sponsorDueDiligence) {
			expect(screen.getByText(item.title)).toBeInTheDocument();
		}
		expect(screen.getByText(/CAC registration 8271788/i)).toBeInTheDocument();
		expect(screen.getAllByText(/N1,372,200/i).length).toBeGreaterThan(0);
		expect(screen.getByText("School Bags Purchased")).toBeInTheDocument();
		expect(screen.getByText("92")).toBeInTheDocument();
		expect(screen.queryByText(/children equipped|92\+/i)).not.toBeInTheDocument();
	});

	it("renders sponsor tiers and current funding needs", async () => {
		render(await PartnerWithUsPage());

		for (const tier of sponsorTiers) {
			expect(screen.getByText(tier.name)).toBeInTheDocument();
			expect(screen.getByText(tier.amount)).toBeInTheDocument();
		}
		for (const need of sponsorCurrentNeeds) {
			expect(screen.getByText(need.item)).toBeInTheDocument();
			expect(screen.getByText(need.amount)).toBeInTheDocument();
		}
	});

	it("sets sponsor recognition boundaries clearly", async () => {
		render(await PartnerWithUsPage());

		expect(screen.getByText(/recognition is acknowledgement/i)).toBeInTheDocument();
		expect(screen.getByText(/does not imply product endorsement/i)).toBeInTheDocument();
	});
});
