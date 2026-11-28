import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { programs } from "@/data/programs";

const createSession = vi.fn();
const redirect = vi.fn();

vi.mock("@/lib/stripe", () => ({
  checkoutOrigin: () => "https://staging.example.com",
  getStripe: () => ({
    checkout: {
      sessions: {
        create: createSession,
      },
    },
  }),
}));

vi.mock("@/lib/public-form", async (importOriginal) => ({
  ...await importOriginal<typeof import("@/lib/public-form")>(),
  allowSubmission: vi.fn().mockResolvedValue(true),
}));

vi.mock("next/navigation", () => ({
  redirect,
}));

vi.mock("@/lib/sanity/queries", () => ({
  getProgram: async (slug: string) => programs.find((program) => program.slug === slug) ?? null,
}));

function makeFormData(fields: Record<string, string>) {
  const formData = new FormData();
  formData.set("attempt", "11111111-1111-4111-8111-111111111111");
  for (const [key, value] of Object.entries(fields)) {
    formData.set(key, value);
  }
  return formData;
}

describe("createCheckoutSession()", () => {
  beforeEach(() => {
    vi.resetModules();
    createSession.mockReset();
    redirect.mockReset();
    createSession.mockResolvedValue({ url: "https://checkout.stripe.test/pay" });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("creates a one-time Stripe Checkout Session with receipt and invoice metadata", async () => {
    const { createCheckoutSession } = await import("@/app/actions/checkout");

    await createCheckoutSession(
      makeFormData({
        amount: "75",
        frequency: "one-time",
        donorName: "Ada Donor",
        donorEmail: "ada@example.com",
        programSlug: "school-readiness-kits",
      }),
    );

    expect(createSession).toHaveBeenCalledWith(
      expect.objectContaining({
        mode: "payment",
        customer_email: "ada@example.com",
        submit_type: "donate",
        metadata: expect.objectContaining({
          donationType: "donation",
          donorName: "Ada Donor",
          donorEmail: "ada@example.com",
          frequency: "one-time",
          amountCents: "7500",
          programSlug: "school-readiness-kits",
          programName: "School Readiness Kits",
        }),
        invoice_creation: expect.objectContaining({
          enabled: true,
          invoice_data: expect.objectContaining({
            metadata: expect.objectContaining({
              donationType: "donation",
              programName: "School Readiness Kits",
            }),
          }),
        }),
        payment_intent_data: expect.objectContaining({
          metadata: expect.objectContaining({
            frequency: "one-time",
            programSlug: "school-readiness-kits",
          }),
        }),
        success_url: "https://staging.example.com/donate/success?session_id={CHECKOUT_SESSION_ID}",
      }),
      expect.objectContaining({ idempotencyKey: expect.stringMatching(/^donation-checkout\//) }),
    );
    expect(redirect).toHaveBeenCalledWith("https://checkout.stripe.test/pay");
  });

  it("creates a monthly subscription Checkout Session with subscription metadata", async () => {
    const { createCheckoutSession } = await import("@/app/actions/checkout");

    await createCheckoutSession(
      makeFormData({
        amount: "25",
        frequency: "monthly",
        donorName: "",
        donorEmail: "",
        programSlug: "girls-education-support",
      }),
    );

    expect(createSession).toHaveBeenCalledWith(
      expect.objectContaining({
        mode: "subscription",
        customer_email: undefined,
        metadata: expect.objectContaining({
          donorName: "Anonymous",
          frequency: "monthly",
          amountCents: "2500",
          programSlug: "girls-education-support",
          programName: "Girls' Education Support",
        }),
        subscription_data: expect.objectContaining({
          description: "Monthly donation to Beacon of Blessings",
          metadata: expect.objectContaining({
            donationType: "donation",
            frequency: "monthly",
            programName: "Girls' Education Support",
          }),
        }),
      }),
      expect.objectContaining({ idempotencyKey: expect.any(String) }),
    );
    expect(createSession.mock.calls[0][0].line_items[0].price_data.recurring).toEqual({
      interval: "month",
    });
  });

  it("rejects invalid donation amounts", async () => {
    const { createCheckoutSession } = await import("@/app/actions/checkout");

    await expect(
      createCheckoutSession(
        makeFormData({
          amount: "0",
          frequency: "one-time",
        }),
      ),
    ).resolves.toEqual({ error: expect.stringContaining("Enter a donation amount") });
    expect(createSession).not.toHaveBeenCalled();
  });

  it("rejects unknown programs instead of silently redirecting a designated gift", async () => {
    const { createCheckoutSession } = await import("@/app/actions/checkout");

    const result = await createCheckoutSession(
      makeFormData({
        amount: "40",
        frequency: "one-time",
        programSlug: "not-a-real-program",
        programName: "Fake Program",
      }),
    );

    expect(result?.error).toMatch(/program is no longer available/);
    expect(createSession).not.toHaveBeenCalled();
  });

  it("uses the same idempotency key after an ambiguous Stripe failure, but not for an edited amount", async () => {
    const { createCheckoutSession } = await import("@/app/actions/checkout");
    createSession.mockRejectedValueOnce(new Error("timed out"));
    const fields = { amount: "20.25", frequency: "one-time" };
    expect(await createCheckoutSession(makeFormData(fields))).toHaveProperty("error");
    await createCheckoutSession(makeFormData(fields));
    await createCheckoutSession(makeFormData({ ...fields, amount: "21" }));
    expect(createSession.mock.calls[0][1]).toEqual(createSession.mock.calls[1][1]);
    expect(createSession.mock.calls[1][1]).not.toEqual(createSession.mock.calls[2][1]);
    expect(createSession.mock.calls[0][0].line_items[0].price_data.unit_amount).toBe(2025);
  });

  it.each<Record<string, string>>([
    { amount: "1e2" }, { amount: "1.001" }, { frequency: "weekly" },
    { donorEmail: "x@example.com,y@example.com" }, { website: "spam" },
  ])("rejects invalid checkout input: %o", async (fields) => {
    const { createCheckoutSession } = await import("@/app/actions/checkout");
    const result = await createCheckoutSession(makeFormData({ amount: "50", frequency: "one-time", ...fields }));
    expect(result).toHaveProperty("error");
    expect(createSession).not.toHaveBeenCalled();
  });
});
