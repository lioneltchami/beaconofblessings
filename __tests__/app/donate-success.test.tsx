import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import DonateSuccessPage, { metadata } from "@/app/donate/success/page";

const { retrieve, isLiveStripe } = vi.hoisted(() => ({ retrieve: vi.fn(), isLiveStripe: vi.fn() }));
vi.mock("@/lib/stripe", () => ({
  getStripe: () => ({ checkout: { sessions: { retrieve } } }),
  isLiveStripe,
}));

const paidSession = {
  livemode: true,
  status: "complete",
  mode: "subscription",
  metadata: { donationType: "donation", donorEmail: "private@example.com" },
  payment_status: "paid",
  currency: "usd",
  amount_total: 2_500,
};

function page(id?: string | string[]) {
  return DonateSuccessPage({ searchParams: Promise.resolve({ session_id: id }) });
}

describe("donation status", () => {
  beforeEach(() => {
    retrieve.mockReset().mockResolvedValue(paidSession);
    isLiveStripe.mockReset().mockReturnValue(true);
  });

  it("confirms a retrieved paid donation without exposing personal data", async () => {
    render(await page("cs_live_valid"));
    expect(screen.getByRole("heading", { name: /thank you/i })).toBeInTheDocument();
    expect(screen.getByText(/first monthly donation of.*25\.00/i)).toBeInTheDocument();
    expect(screen.queryByText(/private@example.com|cs_live_valid/)).not.toBeInTheDocument();
    expect(metadata.robots).toMatchObject({ index: false });
  });

  it("distinguishes test from live", async () => {
    isLiveStripe.mockReturnValue(false);
    retrieve.mockResolvedValue({ ...paidSession, livemode: false });
    render(await page("cs_test_valid"));
    expect(screen.getByRole("heading", { name: /test payment confirmed/i })).toBeInTheDocument();
    expect(screen.getByText(/no real donation was made/i)).toBeInTheDocument();
  });

  it("does not claim payment while Stripe reports unpaid", async () => {
    retrieve.mockResolvedValue({ ...paidSession, payment_status: "unpaid" });
    render(await page("cs_live_pending"));
    expect(screen.getByRole("heading", { name: /not yet confirmed/i })).toBeInTheDocument();
  });

  it.each([undefined, ["cs_live_valid", "cs_live_other"], "fake", "cs_test_wrong"])(
    "refuses malformed or wrong-mode IDs without a Stripe request: %s", async (id) => {
      render(await page(id));
      expect(screen.getByRole("heading", { name: /couldn't verify/i })).toBeInTheDocument();
      expect(retrieve).not.toHaveBeenCalled();
    },
  );

  it("shows neutral copy when Stripe fails", async () => {
    retrieve.mockRejectedValue(new Error("Stripe unavailable"));
    render(await page("cs_live_valid"));
    expect(screen.getByRole("heading", { name: /couldn't verify/i })).toBeInTheDocument();
  });
});
