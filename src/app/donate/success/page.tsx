import { ArrowRight, Heart, Home } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button-variants";
import { Card, CardContent } from "@/components/ui/card";
import { pageMetadata } from "@/lib/metadata";
import { formatCurrency } from "@/lib/email-format";
import { getStripe, isLiveStripe } from "@/lib/stripe";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = {
  ...pageMetadata({
    path: "/donate/success",
    title: "Donation Status",
    description: "Check the status of your Stripe donation.",
    noindex: true,
  }),
  referrer: "no-referrer",
} as const;

async function donationStatus(id: string | string[] | undefined) {
  if (typeof id !== "string" || !/^cs_(test|live)_[A-Za-z0-9]{1,200}$/.test(id)) {
    return { state: "unverified" } as const;
  }
  try {
    const live = isLiveStripe();
    if (!id.startsWith(live ? "cs_live_" : "cs_test_")) return { state: "unverified" } as const;
    const session = await getStripe().checkout.sessions.retrieve(id);
    if (session.livemode === live && session.status === "complete" &&
      session.metadata?.donationType === "donation" &&
      (session.mode === "payment" || session.mode === "subscription") &&
      session.currency === "usd" && session.amount_total && session.amount_total >= 100) {
      if (session.payment_status === "paid") {
        return {
          state: live ? "paid" : "test",
          amount: formatCurrency("USD", session.amount_total / 100),
          monthly: session.mode === "subscription",
        } as const;
      }
      if (session.payment_status === "unpaid") return { state: "pending", live } as const;
    }
  } catch {
    // Do not disclose whether a guessed or invalid session exists.
  }
  return { state: "unverified" } as const;
}

export default async function DonateSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string | string[] }>;
}) {
  const { session_id } = await searchParams;
  const status = await donationStatus(session_id);
  const title = {
    paid: "Thank You for Your Generosity!",
    test: "Test Payment Confirmed",
    pending: "Payment Not Yet Confirmed",
    unverified: "We Couldn't Verify a Donation",
  }[status.state];

  return (
    <section className="bg-[#FAF6F1] px-6 py-20 sm:py-28">
      <div className="mx-auto max-w-lg text-center">
        {/* Success icon -- teal gradient */}
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#2F7D5A] to-[#4FA778]">
          <Heart className="h-10 w-10 text-white" fill="white" />
        </div>

        <h1 className="font-heading text-3xl font-bold tracking-tight text-[#256B4B] sm:text-4xl">
          {title}
        </h1>

        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
          {status.state === "paid"
            ? `Stripe confirmed your ${status.monthly ? "first monthly" : "one-time"} donation of ${status.amount}.`
            : status.state === "test"
              ? "Stripe confirmed a test payment. No real donation was made."
              : status.state === "pending"
                ? `Stripe has not confirmed this ${status.live ? "" : "test "}payment yet. Check this page again before making another donation.`
                : "This page does not confirm a payment. Check your Stripe confirmation or contact us before trying again."}
        </p>

        <Card className="mt-8 border-t-4 border-primary">
          <CardContent className="space-y-3 pt-2">
            {status.state === "paid" ? (
              <p className="text-sm font-medium text-primary">
                Receipt emails are handled separately from payment confirmation.
              </p>
            ) : (
              <Link href="/contact" className="text-sm text-primary underline">
                Contact us about a donation
              </Link>
            )}

            <div className="border-l-4 border-[#E8A825] pl-4 text-left">
              <blockquote className="text-sm italic text-muted-foreground">
                &ldquo;Each of you should give what you have decided in your
                heart to give, not reluctantly or under compulsion, for God
                loves a cheerful giver.&rdquo;
                <cite className="mt-1 block text-xs font-medium not-italic text-[#9A6A12]">
                  &mdash; 2 Corinthians 9:7
                </cite>
              </blockquote>
            </div>
          </CardContent>
        </Card>

        <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link
            href="/"
            className={cn(
              buttonVariants({ size: "lg" }),
              "gap-2 bg-primary px-6 font-semibold text-white hover:bg-[#256B4B]",
            )}
          >
            <Home className="h-4 w-4" />
            Back to Home
          </Link>
          <Link
            href="/projects"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "gap-2 px-6",
            )}
          >
            See Our Projects
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
