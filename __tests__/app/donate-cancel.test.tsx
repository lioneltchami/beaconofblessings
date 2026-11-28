import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import DonateCancelPage, { metadata } from "@/app/donate/cancel/page";

describe("DonateCancelPage", () => {
  it("renders the cancellation heading", () => {
    render(<DonateCancelPage />);
    expect(
      screen.getByRole("heading", { level: 1, name: /donation cancelled/i }),
    ).toBeInTheDocument();
  });

  it("does not claim that no charge occurred", () => {
    render(<DonateCancelPage />);
    expect(
      screen.getByText(/cannot confirm whether a payment was made/i),
    ).toBeInTheDocument();
  });

  it("renders a 'Try Again' link back to the donate page", () => {
    render(<DonateCancelPage />);
    const tryAgain = screen.getByRole("link", { name: /try again/i });
    expect(tryAgain).toBeInTheDocument();
    expect(tryAgain).toHaveAttribute("href", "/donate");
  });

  it("renders a 'Contact Us' link pointing to the contact page", () => {
    render(<DonateCancelPage />);
    const contactLink = screen.getByRole("link", { name: /contact us/i });
    expect(contactLink).toBeInTheDocument();
    expect(contactLink).toHaveAttribute("href", "/contact");
  });

  it("does not publish an unverified inbox or index the result", () => {
    render(<DonateCancelPage />);
    expect(screen.getAllByRole("link").every((link) => !link.getAttribute("href")?.startsWith("mailto:"))).toBe(true);
    expect(metadata.robots).toMatchObject({ index: false });
  });

  it("shows the 'you can try again anytime' message", () => {
    render(<DonateCancelPage />);
    expect(screen.getByText(/you can try again anytime/i)).toBeInTheDocument();
  });
});
