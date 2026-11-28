import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { sendDonationNotification, sendDonationReceipt } from "@/lib/emails";
import { isEmailAddress } from "@/lib/public-form";
import { getStripe, isLiveStripe, stripeWebhookSecret } from "@/lib/stripe";

export const dynamic = "force-dynamic";

type Donation = Parameters<typeof sendDonationReceipt>[0];
type DeliveryFlags = "beacon_receipt_sent" | "beacon_notification_sent";

async function deliver(
  donation: Donation,
  metadata: Stripe.Metadata | null,
  markSent: (field: DeliveryFlags) => Promise<unknown>,
) {
  // Persist acceptance separately on the Stripe object so a retry only repeats
  // the unfinished delivery. Resend deduplicates concurrent sends and lost replies.
  const jobs = [
    ["beacon_receipt_sent", sendDonationReceipt, donation.testRecipient || isEmailAddress(donation.donorEmail)],
    ["beacon_notification_sent", sendDonationNotification, true],
  ] as const;
  const results = await Promise.allSettled(jobs.map(async ([field, send, eligible]) => {
    if (!eligible || metadata?.[field] === "true") return;
    if (!(await send(donation)).success) throw new Error(field);
    await markSent(field);
  }));
  if (results.some(({ status }) => status === "rejected")) {
    throw new Error("Donation email delivery incomplete");
  }
}

async function handleDonation(stripe: Stripe, event: Stripe.Event, testRecipient?: string) {
  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded": {
      const incoming = event.data.object;
      if (incoming.mode !== "payment" || incoming.payment_status !== "paid" ||
        incoming.metadata?.donationType !== "donation") return;
      const session = await stripe.checkout.sessions.retrieve(incoming.id);
      if (session.livemode !== event.livemode || session.mode !== "payment" || session.status !== "complete" ||
        session.payment_status !== "paid" || session.metadata?.donationType !== "donation" ||
        session.currency !== "usd" || !session.amount_total || session.amount_total < 100) return;
      await deliver({
        donorName: session.metadata.donorName || session.customer_details?.name || "Anonymous",
        donorEmail: session.customer_details?.email || session.customer_email || "",
        amount: session.amount_total / 100,
        currency: "USD",
        donationId: session.id,
        deliveryKey: `${event.livemode ? "live" : "test"}/${session.id}`,
        testRecipient,
        date: new Date(session.created * 1_000).toISOString().slice(0, 10),
        frequency: "one-time",
        programName: session.metadata.programName,
      }, session.metadata, (field) => stripe.checkout.sessions.update(session.id, {
        metadata: { [field]: "true" },
      }));
      return;
    }
    case "invoice.paid": {
      const incoming = event.data.object;
      if (incoming.parent?.subscription_details?.metadata?.donationType !== "donation") return;
      const invoice = await stripe.invoices.retrieve(incoming.id);
      const metadata = invoice.parent?.subscription_details?.metadata;
      if (invoice.livemode !== event.livemode || invoice.status !== "paid" || metadata?.donationType !== "donation" ||
        invoice.currency !== "usd" || invoice.amount_paid <= 0) return;
      await deliver({
        donorName: metadata.donorName || invoice.customer_name || "Recurring donor",
        donorEmail: invoice.customer_email || "",
        amount: invoice.amount_paid / 100,
        currency: "USD",
        donationId: invoice.number ?? invoice.id,
        deliveryKey: `${event.livemode ? "live" : "test"}/${invoice.id}`,
        testRecipient,
        date: new Date((invoice.status_transitions.paid_at ?? invoice.created) * 1_000)
          .toISOString().slice(0, 10),
        frequency: "monthly",
        programName: metadata.programName,
      }, invoice.metadata, (field) => stripe.invoices.update(invoice.id, {
        metadata: { [field]: "true" },
      }));
    }
  }
}

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  if (!signature) return NextResponse.json({ error: "Missing Stripe signature" }, { status: 400 });

  let stripe: Stripe;
  let secret: string;
  let live: boolean;
  try {
    secret = stripeWebhookSecret();
    live = isLiveStripe();
    stripe = getStripe();
  } catch {
    console.error("[stripe-webhook] Stripe is not configured");
    return NextResponse.json({ error: "Webhook unavailable" }, { status: 503 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(await request.text(), signature, secret);
  } catch {
    return NextResponse.json({ error: "Invalid Stripe signature" }, { status: 400 });
  }
  if (event.livemode !== live) {
    return NextResponse.json({ error: "Incorrect Stripe mode" }, { status: 400 });
  }

  try {
    const testRecipient = live ? undefined : process.env.STRIPE_TEST_EMAIL_TO?.trim();
    if (live || testRecipient) await handleDonation(stripe, event, testRecipient);
  } catch {
    console.error("[stripe-webhook] Retry needed for event", event.id, event.type);
    return NextResponse.json({ error: "Webhook delivery incomplete" }, { status: 500 });
  }
  return NextResponse.json({ received: true });
}
