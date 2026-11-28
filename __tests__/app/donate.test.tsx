import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { donatePageContent } from "@/data/pages";
import { programs } from "@/data/programs";
import { getPrograms } from "@/lib/sanity/queries";
import { checkoutAvailability } from "@/lib/stripe";

// Stub DonateForm so we do not pull in useFormStatus / checkout action in this
// page-level test — that component has its own dedicated test file.
vi.mock("@/components/donate-form", () => ({
	DonateForm: () => <div data-testid="donate-form-stub" />,
}));
vi.mock("@/lib/stripe", () => ({ checkoutAvailability: vi.fn(() => "disabled") }));

vi.mock("@/lib/sanity/queries", () => ({
	getDonatePage: vi.fn(() => Promise.resolve(donatePageContent)),
	getPrograms: vi.fn(() => Promise.resolve([...programs])),
}));

import DonatePage from "@/app/donate/page";

describe("DonatePage", () => {
	it("renders a support heading when online giving is unavailable", async () => {
		render(await DonatePage());
		expect(
			screen.getByRole("heading", { level: 1, name: /support our work/i }),
		).toBeInTheDocument();
	});

	it("renders the impact section heading", async () => {
		render(await DonatePage());
		expect(
			screen.getByRole("heading", { name: /what giving supports/i }),
		).toBeInTheDocument();
	});

	it("renders all four impact area titles", async () => {
		render(await DonatePage());
		expect(screen.getByText("School Supplies")).toBeInTheDocument();
		expect(screen.getByText("Scholarships")).toBeInTheDocument();
		expect(screen.getByText("Learning Materials")).toBeInTheDocument();
		expect(screen.getByText("Community Impact")).toBeInTheDocument();
	});

	it("renders the 'Why Give?' section", async () => {
		render(await DonatePage());
		expect(
			screen.getByRole("heading", { name: /why give\?/i }),
		).toBeInTheDocument();
	});

	it("renders the configured gift section and form only as regular checkout in live mode", async () => {
		vi.mocked(checkoutAvailability).mockReturnValueOnce("live");
		render(await DonatePage());
		expect(
			screen.getByRole("heading", { level: 1, name: /make a difference/i }),
		).toBeInTheDocument();
		expect(
			screen.getByRole("heading", { name: /choose your gift/i }),
		).toBeInTheDocument();
		expect(screen.getByTestId("donate-form-stub")).toBeInTheDocument();
		expect(screen.queryByText(/online donations are currently unavailable/i)).not.toBeInTheDocument();
	});

	it("renders trust point titles", async () => {
		render(await DonatePage());
		expect(screen.getByText("Transparent Stewardship")).toBeInTheDocument();
		expect(screen.getByText("Faith-Driven Mission")).toBeInTheDocument();
		expect(screen.getByText("Program-Focused Impact")).toBeInTheDocument();
	});

	it("labels test checkout and makes clear it cannot collect donations", async () => {
		vi.mocked(checkoutAvailability).mockReturnValueOnce("test");
		render(await DonatePage());
		expect(screen.getByTestId("donate-form-stub")).toBeInTheDocument();
		expect(screen.getByText(/test checkout only. no real donations will be collected/i)).toBeInTheDocument();
	});

	it("offers sponsorship instead of checkout when disabled", async () => {
		vi.mocked(getPrograms).mockClear();
		render(await DonatePage());
		expect(getPrograms).not.toHaveBeenCalled();
		expect(screen.queryByTestId("donate-form-stub")).not.toBeInTheDocument();
		expect(screen.queryByRole("heading", { name: /choose your gift/i })).not.toBeInTheDocument();
		expect(screen.getByText(/online donations are currently unavailable/i)).toBeInTheDocument();
		expect(screen.getByRole("link", { name: /explore sponsorship/i })).toHaveAttribute("href", "/partner-with-us");
		expect(screen.getByRole("link", { name: /view reports and registration documents/i })).toHaveAttribute("href", "/resources");
	});
});
