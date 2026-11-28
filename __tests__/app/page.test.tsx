import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import HomePage from "@/app/page";

vi.mock("@/lib/sanity/queries", () => {
  throw new Error("The homepage must not depend on Sanity queries.");
});

describe("HomePage", () => {
  it("leads with the official name, exact tagline, and partnership link", () => {
    render(<HomePage />);

    const hero = screen.getByRole("region", {
      name: "Beacon of Blessings Charity Initiative",
    });
    expect(within(hero).getByRole("heading", { level: 1 })).toHaveTextContent(
      /^Beacon of Blessings Charity Initiative$/,
    );
    expect(
      within(hero).getByText("Helping children stay in school in Nigeria"),
    ).toBeInTheDocument();
    expect(within(hero).getByRole("link", { name: "Partner with us" }))
      .toHaveAttribute("href", "/partner-with-us");
    expect(within(hero).getAllByRole("link")).toHaveLength(1);
  });

  it("shows only the inherited classroom photo and labels it as illustrative", () => {
    render(<HomePage />);

    const photo = screen.getByRole("img", {
      name: "Students seated in a classroom during a lesson",
    });
    expect(screen.getAllByRole("img")).toHaveLength(1);
    expect(photo).toHaveAttribute("src", expect.stringContaining("pexels-photo-20333029"));
    expect(photo).toHaveAccessibleDescription(
      "Illustrative stock photo from Pexels. It does not show Beacon of Blessings participants or outreach.",
    );
  });

  it("links directly to the documented outreach report before presenting future plans", () => {
    render(<HomePage />);

    const [hero, outreach, future] = screen.getAllByRole("region");
    expect(hero).toHaveAccessibleName("Beacon of Blessings Charity Initiative");
    expect(outreach).toHaveAccessibleName("2024 school supplies outreach");
    expect(within(outreach).getByText("First documented outreach")).toBeInTheDocument();
    expect(within(outreach).getByRole("link", { name: "Read the financial report (PDF)" }))
      .toHaveAttribute(
        "href",
        "/documents/beacon-of-blessings-first-project-financial-report-2024.pdf",
      );
    expect(screen.queryByText(/children equipped|92\+/i)).not.toBeInTheDocument();

    expect(future).toHaveAccessibleName("Future programs");
    expect(within(future).getByText(/our plans include/i)).toBeInTheDocument();
    expect(within(future).getByRole("link", { name: "Explore program plans" }))
      .toHaveAttribute("href", "/programs");
  });
});
