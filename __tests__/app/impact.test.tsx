import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ImpactPage from "@/app/impact/page";
import { impactMetrics, impactReport } from "@/data/impact";
import { getImpactPage } from "@/lib/sanity/queries";

vi.mock("@/lib/sanity/queries", { spy: true });

describe("ImpactPage", () => {
	it("renders annual results and donor evidence", async () => {
		render(await ImpactPage());

		expect(
			screen.getByRole("heading", {
				level: 1,
				name: /measurable impact, documented with care/i,
			}),
		).toBeInTheDocument();
		expect(screen.getByText(impactReport.period)).toBeInTheDocument();
		expect(screen.getByText(/reporting standards/i)).toBeInTheDocument();
	});

	it("does not present placeholder imagery as outreach evidence", async () => {
		render(await ImpactPage());
		expect(screen.queryByRole("img")).not.toBeInTheDocument();
	});

	it("renders each impact metric", async () => {
		render(await ImpactPage());

		for (const metric of impactMetrics) {
			expect(screen.getByText(metric.value)).toBeInTheDocument();
			expect(screen.getByText(metric.label)).toBeInTheDocument();
		}
	});

	it("does not present a legacy recipient count as a verified result", async () => {
		const draft = await getImpactPage();
		vi.mocked(getImpactPage).mockResolvedValueOnce({
			...draft,
			metrics: [
				{ value: "92+", label: "Children Equipped", detail: "Old estimate" },
				...impactMetrics,
			],
		});
		render(await ImpactPage());

		expect(screen.queryByText(/children equipped|92\+/i)).not.toBeInTheDocument();
		expect(screen.getByText("School Bags Purchased")).toBeInTheDocument();
	});
});
