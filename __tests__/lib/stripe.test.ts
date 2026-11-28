import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// The Stripe constructor is invoked with `new`, so the mock must be a proper
// constructor function (not an arrow function).
vi.mock("stripe", () => {
  const MockStripe = vi.fn(function MockStripe(this: unknown) {
    Object.assign(this as object, {
      checkout: { sessions: { create: vi.fn() } },
      webhooks: { constructEvent: vi.fn() },
    });
  });
  return { default: MockStripe };
});

describe("getStripe()", () => {
  // Reset modules before each test so the singleton cache is cleared.
  beforeEach(() => {
    vi.resetModules();
    vi.unstubAllEnvs();
    vi.stubEnv("STRIPE_MODE", "test");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("throws when STRIPE_SECRET_KEY is missing", async () => {
    vi.stubEnv("STRIPE_SECRET_KEY", "");

    const { getStripe } = await import("@/lib/stripe");
    expect(() => getStripe()).toThrowError(
      "STRIPE_SECRET_KEY must match STRIPE_MODE",
    );
  });

  it("returns a Stripe instance when STRIPE_SECRET_KEY is set", async () => {
    vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_fake_key");

    const { getStripe } = await import("@/lib/stripe");
    const instance = getStripe();
    expect(instance).toBeDefined();
    expect(instance).toHaveProperty("checkout");
  });

  it("returns the same cached instance on subsequent calls", async () => {
    vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_fake_key");

    const { getStripe } = await import("@/lib/stripe");
    const first = getStripe();
    const second = getStripe();
    expect(first).toBe(second);
  });

  it("fails closed with no mode, or with live credentials on a preview", async () => {
    const { getStripe } = await import("@/lib/stripe");
    vi.stubEnv("STRIPE_MODE", "");
    vi.stubEnv("STRIPE_SECRET_KEY", "sk_live_fake");
    expect(getStripe).toThrow(/STRIPE_MODE/);
    vi.stubEnv("STRIPE_MODE", "test");
    expect(getStripe).toThrow(/must match/);
    vi.stubEnv("STRIPE_MODE", "live");
    vi.stubEnv("NEXT_PUBLIC_NETLIFY_CONTEXT", "preview");
    vi.stubEnv("NODE_ENV", "production");
    expect(getStripe).toThrow(/production deploy/);
  });

  it("keeps test Checkout returns separate from the canonical origin", async () => {
    const { checkoutAvailability, checkoutOrigin } = await import("@/lib/stripe");
    vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_fake");
    vi.stubEnv("STRIPE_WEBHOOK_SECRET", "whsec_fake");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://www.example.com");
    vi.stubEnv("STRIPE_CHECKOUT_URL", "");
    expect(checkoutAvailability()).toBe("disabled");
    vi.stubEnv("STRIPE_CHECKOUT_URL", "https://staging.example.com/");
    expect(checkoutOrigin()).toBe("https://staging.example.com");
    vi.stubEnv("STRIPE_CHECKOUT_URL", "http://localhost:3000");
    expect(checkoutOrigin()).toBe("http://localhost:3000");
    vi.stubEnv("STRIPE_CHECKOUT_URL", "http://staging.example.com");
    expect(checkoutAvailability()).toBe("disabled");
  });

  it("requires live email config and uses the public origin as live fallback", async () => {
    const { checkoutAvailability, checkoutOrigin } = await import("@/lib/stripe");
    vi.stubEnv("NEXT_PUBLIC_NETLIFY_CONTEXT", "production");
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("STRIPE_MODE", "live");
    vi.stubEnv("STRIPE_SECRET_KEY", "sk_live_fake");
    vi.stubEnv("STRIPE_WEBHOOK_SECRET", "whsec_fake");
    vi.stubEnv("STRIPE_CHECKOUT_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://www.example.com");
    vi.stubEnv("RESEND_API_KEY", "");
    expect(checkoutAvailability()).toBe("disabled");
    vi.stubEnv("RESEND_API_KEY", "re_fake");
    vi.stubEnv("EMAIL_FROM", "Beacon <donations@example.com>");
    vi.stubEnv("ORG_EMAIL", "team@example.com");
    expect(checkoutOrigin()).toBe("https://www.example.com");
    vi.stubEnv("STRIPE_CHECKOUT_URL", "https://localhost");
    expect(checkoutAvailability()).toBe("disabled");
  });
});
