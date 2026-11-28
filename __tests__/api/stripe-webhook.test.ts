import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  constructEvent: vi.fn(),
  retrieve: vi.fn(),
  update: vi.fn(),
  send: vi.fn(),
  isLive: vi.fn(),
}));

vi.mock("@/lib/stripe", () => ({
  getStripe: () => ({
    webhooks: { constructEvent: mocks.constructEvent },
    checkout: { sessions: { retrieve: mocks.retrieve, update: mocks.update } },
    invoices: { retrieve: mocks.retrieve, update: mocks.update },
  }),
  isLiveStripe: mocks.isLive,
  stripeWebhookSecret: () => "whsec_mock",
}));

vi.mock("resend", () => ({
  Resend: class {
    emails = { send: mocks.send };
  },
}));

import { POST } from "@/app/api/webhooks/stripe/route";

function request(signed = true) {
  return new Request("http://localhost/api/webhooks/stripe", {
    method: "POST",
    headers: signed ? { "stripe-signature": "sig_mock" } : {},
    body: '{"fixture":true}',
  });
}

const session = {
  id: "cs_live_donation",
  mode: "payment",
  livemode: true,
  status: "complete",
  payment_status: "paid",
  amount_total: 5_000,
  currency: "usd",
  created: 1779321600,
  metadata: { donationType: "donation", donorName: "Donor", donorEmail: "stale@example.com" },
  customer_details: { email: "donor@example.com" },
};

function event(type: string, object: object, livemode = true) {
  mocks.constructEvent.mockReturnValue({ id: `evt_${type}`, type, livemode, data: { object } });
}

describe("Stripe webhook", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.stubEnv("RESEND_API_KEY", "re_fake");
    vi.stubEnv("EMAIL_FROM", "Beacon <donations@example.com>");
    vi.stubEnv("ORG_EMAIL", "team@example.com");
    vi.stubEnv("STRIPE_TEST_EMAIL_TO", "");
    mocks.isLive.mockReturnValue(true);
    mocks.send.mockResolvedValue({ data: { id: "email_mock" }, error: null });
    mocks.retrieve.mockResolvedValue(session);
    event("checkout.session.completed", session);
  });

  afterEach(() => vi.unstubAllEnvs());

  it("validates the raw signature and uses unique stable keys for each recipient", async () => {
    expect((await POST(request())).status).toBe(200);
    expect(mocks.constructEvent).toHaveBeenCalledWith('{"fixture":true}', "sig_mock", "whsec_mock");
    expect(mocks.send).toHaveBeenCalledWith(expect.objectContaining({ to: ["donor@example.com"] }), {
      idempotencyKey: "donation-receipt/live/cs_live_donation",
    });
    expect(mocks.send).toHaveBeenCalledWith(expect.objectContaining({ to: ["team@example.com"] }), {
      idempotencyKey: "donation-notification/live/cs_live_donation",
    });
  });

  it("retries only the unfinished delivery and deduplicates across different event types", async () => {
    const stored = { ...session, metadata: { ...session.metadata } };
    mocks.retrieve.mockResolvedValue(stored);
    mocks.update.mockImplementation(async (_id, { metadata }) => Object.assign(stored.metadata, metadata));
    mocks.send.mockImplementation(async (_payload, { idempotencyKey }) =>
      idempotencyKey.startsWith("donation-notification")
        ? { data: null, error: { name: "application_error" } }
        : { data: { id: "email_mock" }, error: null },
    );
    expect((await POST(request())).status).toBe(500);
    expect(stored.metadata).toMatchObject({ beacon_receipt_sent: "true" });

    mocks.send.mockResolvedValue({ data: { id: "email_mock" }, error: null });
    event("checkout.session.async_payment_succeeded", session);
    expect((await POST(request())).status).toBe(200);
    expect((await POST(request())).status).toBe(200);
    expect(mocks.send.mock.calls.map(([, options]) => options.idempotencyKey)).toEqual([
      "donation-receipt/live/cs_live_donation",
      "donation-notification/live/cs_live_donation",
      "donation-notification/live/cs_live_donation",
    ]);
  });

  it("sends only the staff notification if Stripe has no donor address", async () => {
    mocks.retrieve.mockResolvedValue({ ...session, customer_details: null });
    expect((await POST(request())).status).toBe(200);
    expect(mocks.send).toHaveBeenCalledTimes(1);
    expect(mocks.send.mock.calls[0][0].to).toEqual(["team@example.com"]);
  });

  it("sends recurring receipts by invoice ID and skips subscription checkout", async () => {
    event("checkout.session.completed", { ...session, mode: "subscription" });
    expect((await POST(request())).status).toBe(200);
    expect(mocks.send).not.toHaveBeenCalled();

    const invoice = {
      id: "in_renewal",
      number: "INV-123",
      livemode: true,
      status: "paid",
      amount_paid: 2_500,
      currency: "usd",
      customer_email: "monthly@example.com",
      status_transitions: { paid_at: 1779321600 },
      parent: { subscription_details: { metadata: session.metadata } },
    };
    event("invoice.paid", invoice);
    mocks.retrieve.mockResolvedValue(invoice);
    expect((await POST(request())).status).toBe(200);
    expect(mocks.send).toHaveBeenCalledWith(
      expect.objectContaining({ to: ["monthly@example.com"], subject: expect.stringContaining("INV-123") }),
      { idempotencyKey: "donation-receipt/live/in_renewal" },
    );
  });

  it("doesn't send for unsigned, invalid, wrong-mode, unpaid or unrelated events", async () => {
    expect((await POST(request(false))).status).toBe(400);
    mocks.constructEvent.mockImplementationOnce(() => { throw new Error("signature"); });
    expect((await POST(request())).status).toBe(400);
    event("checkout.session.completed", session, false);
    expect((await POST(request())).status).toBe(400);
    event("checkout.session.completed", { ...session, payment_status: "unpaid" });
    expect((await POST(request())).status).toBe(200);
    event("checkout.session.completed", { ...session, metadata: {} });
    expect((await POST(request())).status).toBe(200);
    expect(mocks.retrieve).not.toHaveBeenCalled();
    expect(mocks.send).not.toHaveBeenCalled();
  });

  it("uses a test-only inbox for both emails and never falls back to live recipients", async () => {
    const testSession = { ...session, id: "cs_test_donation", livemode: false };
    mocks.isLive.mockReturnValue(false);
    event("checkout.session.completed", testSession, false);
    mocks.retrieve.mockResolvedValue(testSession);
    expect((await POST(request())).status).toBe(200);
    expect(mocks.send).not.toHaveBeenCalled();

    vi.stubEnv("STRIPE_TEST_EMAIL_TO", "not-an-address");
    expect((await POST(request())).status).toBe(500);
    expect(mocks.send).not.toHaveBeenCalled();

    vi.stubEnv("STRIPE_TEST_EMAIL_TO", "staging@example.com");
    expect((await POST(request())).status).toBe(200);
    expect(mocks.send).toHaveBeenCalledTimes(2);
    for (const [payload, options] of mocks.send.mock.calls) {
      expect(payload.to).toEqual(["staging@example.com"]);
      expect(payload.subject).toMatch(/^\[Stripe test\]/);
      expect(options.idempotencyKey).toContain("/test/");
    }
  });
});
