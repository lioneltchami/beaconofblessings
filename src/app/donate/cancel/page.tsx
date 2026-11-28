import { ArrowRight, Mail, RotateCcw } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button-variants";
import { Card, CardContent } from "@/components/ui/card";
import { pageMetadata } from "@/lib/metadata";
import { cn } from "@/lib/utils";

export const metadata = pageMetadata({
  path: "/donate/cancel",
  title: "Donation Cancelled",
  description: "You left Stripe Checkout. Check your payment status before trying again.",
  noindex: true,
});

export default function DonateCancelPage() {
  return (
    <section className="bg-background px-6 py-20 sm:py-28">
      <div className="mx-auto max-w-lg text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-muted">
          <RotateCcw aria-hidden="true" className="h-10 w-10 text-foreground" />
        </div>

        <h1 className="font-heading text-3xl text-foreground sm:text-4xl">
          Donation Cancelled
        </h1>

        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
          No worries — you can try again anytime. Your generosity is appreciated
          whenever you are ready.
        </p>

        <Card className="mt-8 border-t-4 border-border">
          <CardContent className="space-y-3 pt-2">
            <div className="rounded-lg bg-muted p-4">
              <p className="text-sm font-medium text-foreground">
                You left Stripe Checkout. This page cannot confirm whether a
                payment was made. Check your Stripe confirmation before trying again.
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link
            href="/donate"
            className={cn(
              buttonVariants({ size: "lg" }),
              "gap-2 px-6 font-semibold",
            )}
          >
            <ArrowRight className="h-4 w-4" />
            Try Again
          </Link>
          <Link
            href="/contact"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "gap-2 px-6",
            )}
          >
            <Mail className="h-4 w-4" />
            Contact Us
          </Link>
        </div>
      </div>
    </section>
  );
}
