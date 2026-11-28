"use server";

import { redirect } from "next/navigation";
import type Stripe from "stripe";
import { allowSubmission, formText, isEmailAddress, submissionHash } from "@/lib/public-form";
import { getProgram } from "@/lib/sanity/queries";
import { checkoutOrigin, getStripe } from "@/lib/stripe";

export async function createCheckoutSession(formData: FormData) {
  const amount = formText(formData, "amount", 9);
  const frequency = formText(formData, "frequency", 8);
  const donorName = formText(formData, "donorName", 120);
  const donorEmail = formText(formData, "donorEmail", 254);
  const programSlug = formText(formData, "programSlug", 96);
  const attempt = formText(formData, "attempt", 36);

  if (!amount || !/^\d{1,6}(?:\.\d{1,2})?$/.test(amount) ||
    Number(amount) < 1 || Number(amount) > 999999) {
    return { error: "Enter a donation amount between $1 and $999,999." };
  }
  if (frequency !== "monthly" && frequency !== "one-time") {
    return { error: "Choose a valid donation frequency." };
  }
  if (donorEmail === null || (donorEmail && !isEmailAddress(donorEmail))) {
    return { error: "Enter a valid email address or leave it blank." };
  }
  if (donorName === null || /\p{Cc}/u.test(donorName) ||
    programSlug === null || (programSlug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(programSlug)) ||
    !attempt || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(attempt) ||
    formText(formData, "website", 200) !== "") {
    return { error: "Check your donation details and try again." };
  }

  let origin: string;
  try {
    origin = checkoutOrigin();
  } catch {
    return { error: "Online donations are currently unavailable." };
  }
  if (!await allowSubmission("donate")) {
    return { error: "Too many attempts. Please try again later." };
  }

  let url: string | null;
  try {
    const program = programSlug ? await getProgram(programSlug) : null;
    if (programSlug && !program) {
      return { error: "That program is no longer available for designated gifts." };
    }
    const stripe = getStripe();
    const session = await stripe.checkout.sessions.create(
      checkoutParams({ amount: Number(amount), frequency, donorName, donorEmail, program, origin }),
      { idempotencyKey: `donation-checkout/${submissionHash([attempt, String(Number(amount)), frequency, donorName, donorEmail, programSlug])}` },
    );
    url = session.url;
  } catch {
    console.error("[checkout] Unable to create Stripe Checkout Session");
    return { error: "We couldn't open secure checkout. Please try again." };
  }
  if (!url) return { error: "We couldn't open secure checkout. Please try again." };
  redirect(url);
}

function checkoutParams({
  amount, frequency, donorName, donorEmail, program, origin,
}: {
  amount: number;
  frequency: "monthly" | "one-time";
  donorName: string;
  donorEmail: string;
  program: Awaited<ReturnType<typeof getProgram>>;
  origin: string;
}): Stripe.Checkout.SessionCreateParams {
  const mode = frequency === "monthly" ? "subscription" : "payment";
  const amountCents = Math.round(amount * 100);
  const metadata = {
    donationType: "donation",
    donorName: donorName || "Anonymous",
    donorEmail,
    frequency,
    amount: amount.toFixed(2),
    amountCents: String(amountCents),
    ...(program
      ? {
          programSlug: program.slug,
          programName: program.title.slice(0, 500),
        }
      : {}),
  };
  const productDescription = [
    frequency === "monthly" ? "Monthly donation" : "One-time donation",
    program ? `Designated for ${program.title}` : undefined,
  ]
    .filter(Boolean)
    .join(" - ");

  return {
    mode,
    customer_email: donorEmail || undefined,
    submit_type: "donate",
    line_items: [
      {
        price_data: {
          currency: "usd",
          unit_amount: amountCents,
          product_data: {
            name: "Donation to Beacon of Blessings",
            description: productDescription,
          },
          ...(mode === "subscription"
            ? { recurring: { interval: "month" } }
            : {}),
        },
        quantity: 1,
      },
    ],
    metadata,
    ...(mode === "payment"
      ? {
          invoice_creation: {
            enabled: true,
            invoice_data: {
              description: "Donation to Beacon of Blessings Charity Initiative",
              footer:
                "Beacon of Blessings Charity Initiative is registered in Nigeria. Please consult your local tax adviser about deductibility.",
              metadata,
            },
          },
          payment_intent_data: {
            metadata,
          },
        }
      : {
          subscription_data: {
            description: "Monthly donation to Beacon of Blessings",
            metadata,
          },
        }),
    success_url: `${origin}/donate/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/donate/cancel`,
  };
}
