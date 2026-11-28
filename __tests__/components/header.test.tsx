import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Header } from "@/components/layout/header";
import { isPartnerLink, navLinks, siteConfig } from "@/data/site";

vi.mock("@/lib/sanity/queries", () => ({
  getSiteSettings: vi.fn(() =>
    Promise.resolve({
      _id: "static-site-config",
      _type: "siteConfig",
      ...siteConfig,
      name: siteConfig.legalName,
      tagline: "Outdated CMS strapline",
      logoInitials: "OLD",
      navLinks: [...navLinks, { label: "Partners", href: "/old-sponsor-page" }],
      footerTrustLinks: [],
      socialLinks: [],
    }),
  ),
}));

describe("Header", () => {
  it("links the raster symbol, short wordmark and exact tagline to home", async () => {
    render(await Header());
    const logoLink = screen.getByRole("link", {
      name: new RegExp(siteConfig.name, "i"),
    });
    expect(logoLink).toHaveAttribute("href", "/");
    expect(within(logoLink).getByText("Beacon of Blessings")).toBeInTheDocument();
    expect(within(logoLink).getByText("Helping children stay in school in Nigeria")).toBeInTheDocument();
    expect(logoLink.querySelector('img[alt=""]')).toHaveAttribute("src", "/brand/beacon-symbol.png");
  });

  it("renders main navigation with all nav links", async () => {
    render(await Header());
    const nav = screen.getByRole("navigation", { name: /main navigation/i });
    expect(nav).toBeInTheDocument();
    for (const link of navLinks.filter((link) => !isPartnerLink(link))) {
      expect(
        within(nav).getByRole("link", { name: link.label }),
      ).toHaveAttribute("href", link.href);
    }
  });

  it("replaces CMS partner links with one primary sponsor action", async () => {
    render(await Header());
    expect(screen.queryByRole("link", { name: "Partners" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Partner with us" })).toHaveAttribute(
      "href",
      "/partner-with-us",
    );
  });

  it("includes projects in top-level navigation", async () => {
    render(await Header());
    expect(screen.getByRole("link", { name: /projects/i })).toHaveAttribute(
      "href",
      "/projects",
    );
  });

  it("renders the desktop Give Today link pointing to /donate", async () => {
    render(await Header());
    const donateLinks = screen.getAllByRole("link", { name: /give today/i });
    expect(donateLinks.length).toBeGreaterThan(0);
    // At least one donate link should point to /donate
    const hasCorrectHref = donateLinks.some(
      (l) => l.getAttribute("href") === "/donate",
    );
    expect(hasCorrectHref).toBe(true);
  });

  it("opens mobile navigation with Enter, exposes both actions, and closes with Escape", async () => {
    const user = userEvent.setup();
    render(await Header());
    const menuButton = screen.getByRole("button", {
      name: /open navigation menu/i,
    });
    menuButton.focus();
    await user.keyboard("{Enter}");
    const dialog = await screen.findByRole("dialog", { name: /Beacon of Blessings/ });
    const mobileNav = within(dialog).getByRole("navigation", { name: "Mobile navigation" });
    expect(within(mobileNav).getByRole("link", { name: "Partner with us" })).toHaveAttribute("href", "/partner-with-us");
    expect(within(mobileNav).getByRole("link", { name: "Give Today" })).toHaveAttribute("href", "/donate");
    expect(within(mobileNav).getByRole("link", { name: "Projects" })).toHaveAttribute("href", "/projects");
    await user.keyboard("{Escape}");
    await waitFor(() => expect(dialog).not.toBeInTheDocument());
    await waitFor(() => expect(menuButton).toHaveFocus());
  });
});
