import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Resend is used with `new Resend(key)`, so the mock must be a proper constructor.
vi.mock("resend", () => {
  const MockResend = vi.fn(function MockResend(this: unknown) {
    Object.assign(this as object, {
      emails: { send: vi.fn() },
    });
  });
  return { Resend: MockResend };
});

describe("getResend()", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.unstubAllEnvs();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("throws when RESEND_API_KEY is missing", async () => {
    vi.stubEnv("RESEND_API_KEY", "");

    const { emailConfig } = await import("@/lib/resend");
    expect(() => emailConfig()).toThrow(/Resend sender, recipient or API key/);
  });

  it("returns a Resend instance when RESEND_API_KEY is set", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test_fake_key");

    const { getResend } = await import("@/lib/resend");
    const instance = getResend("re_fake");
    expect(instance).toBeDefined();
    expect(instance).toHaveProperty("emails");
  });

  it("returns the same cached instance on subsequent calls", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test_fake_key");

    const { getResend } = await import("@/lib/resend");
    const first = getResend("re_fake");
    const second = getResend("re_fake");
    expect(first).toBe(second);
  });

  it("requires explicit contact opt-in plus a configured sender and inbox", async () => {
    const { contactFormEnabled } = await import("@/lib/resend");
    vi.stubEnv("RESEND_API_KEY", "re_fake");
    vi.stubEnv("EMAIL_FROM", "Beacon <donations@example.com>");
    vi.stubEnv("ORG_EMAIL", "team@example.com");
    vi.stubEnv("CONTACT_FORM_ENABLED", "");
    expect(contactFormEnabled()).toBe(false);
    vi.stubEnv("CONTACT_FORM_ENABLED", "true");
    expect(contactFormEnabled()).toBe(true);
    vi.stubEnv("EMAIL_FROM", "onboarding@resend.dev");
    expect(contactFormEnabled()).toBe(false);
  });
});
