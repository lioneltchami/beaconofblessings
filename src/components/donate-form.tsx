"use client";

import { Loader2, Lock, Shield } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { createCheckoutSession } from "@/app/actions/checkout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { SanityProgram } from "@/lib/sanity/types";
import { cn } from "@/lib/utils";

const oneTimePresets = [
  { amount: 25, impact: "School supplies" },
  { amount: 50, impact: "Textbooks and learning materials" },
  { amount: 100, impact: "School-readiness kits" },
  { amount: 250, impact: "Classroom support" },
  { amount: 500, impact: "Community learning support" },
] as const;

const monthlyPresets = [
  { amount: 10, impact: "Monthly notebooks and pencils" },
  { amount: 25, impact: "Monthly school supplies" },
  { amount: 50, impact: "Monthly reading materials" },
  { amount: 100, impact: "Sustained classroom support" },
  { amount: 250, impact: "Ongoing community learning support" },
] as const;

function SubmitButton({
  amount,
  frequency,
  pending,
}: {
  amount: number;
  frequency: "one-time" | "monthly";
  pending: boolean;
}) {
  const amountLabel =
    frequency === "monthly" ? `$${amount} Monthly` : `$${amount}`;

  return (
    <Button
      type="submit"
      disabled={pending || amount <= 0}
      className="h-auto min-h-12 w-full gap-2 whitespace-normal bg-primary py-3 text-base font-semibold text-primary-foreground hover:bg-primary/90"
    >
      {pending ? (
        <>
          <Loader2 className="h-5 w-5 animate-spin" />
          Redirecting to Stripe...
        </>
      ) : (
        <>
          <Lock className="h-4 w-4" />
          {amount > 0 ? `Give ${amountLabel} Securely` : "Select an Amount"}
        </>
      )}
    </Button>
  );
}

export function DonateForm({
  programs = [],
}: {
  programs?: Pick<SanityProgram, "slug" | "title">[];
}) {
  const searchParams = useSearchParams();
  const selectedProgram = programs.find(
    (program) => program.slug === (searchParams.get("program") ?? ""),
  );
  const [selectedAmount, setSelectedAmount] = useState<number>(50);
  const [customAmount, setCustomAmount] = useState("");
  const [isCustom, setIsCustom] = useState(false);
  const [frequency, setFrequency] = useState<"one-time" | "monthly">(
    "one-time",
  );
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const checkoutAttempt = useRef("");
  const inFlight = useRef(false);

  const presets = frequency === "monthly" ? monthlyPresets : oneTimePresets;
  const finalAmount = isCustom ? Number(customAmount) || 0 : selectedAmount;

  function selectFrequency(nextFrequency: "one-time" | "monthly") {
    setFrequency(nextFrequency);
    setSelectedAmount(nextFrequency === "monthly" ? 25 : 50);
    setIsCustom(false);
    setCustomAmount("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    inFlight.current = true;
    setPending(true);
    setError("");
    try {
      checkoutAttempt.current ||= crypto.randomUUID();
      const data = new FormData(event.currentTarget);
      data.set("attempt", checkoutAttempt.current);
      const result = await createCheckoutSession(data);
      if (result?.error) setError(result.error);
    } catch {
      setError("We couldn't open secure checkout. Please try again.");
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }

  return (
    <form method="post" onSubmit={handleSubmit}>
      {/* Hidden fields for the server action */}
      <input type="hidden" name="amount" value={finalAmount} />
      <input type="hidden" name="frequency" value={frequency} />
      <input name="website" hidden tabIndex={-1} autoComplete="off" />
      {selectedProgram && (
        <>
          <input type="hidden" name="programSlug" value={selectedProgram.slug} />
          <input type="hidden" name="programName" value={selectedProgram.title} />
        </>
      )}

      <Card>
        <CardContent className="space-y-8 pt-2">
          {/* Frequency Toggle */}
          <div>
            <Label className="mb-3 text-base font-semibold">
              Donation Frequency
            </Label>
            {selectedProgram && (
              <div className="mb-4 rounded-md border border-border bg-muted px-4 py-3 text-sm">
                <span className="font-semibold">Program designation:</span>{" "}
                {selectedProgram.title}
              </div>
            )}
            <div className="flex rounded-lg border p-1">
              <button
                type="button"
                aria-pressed={frequency === "one-time"}
                onClick={() => selectFrequency("one-time")}
                className={cn(
                  "flex-1 rounded-md px-4 py-2 text-sm font-medium transition-colors",
                  frequency === "one-time"
                    ? "bg-brand-teal text-brand-ivory"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                One-time
              </button>
              <button
                type="button"
                aria-pressed={frequency === "monthly"}
                onClick={() => selectFrequency("monthly")}
                className={cn(
                  "flex-1 rounded-md px-4 py-2 text-sm font-medium transition-colors",
                  frequency === "monthly"
                    ? "bg-brand-teal text-brand-ivory"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                Monthly
              </button>
            </div>
          </div>

          {/* Amount Selection */}
          <div>
            <Label className="mb-3 text-base font-semibold">
              Select Amount (USD)
            </Label>
            <p className="mb-3 text-sm text-muted-foreground">
              The examples below show types of support, not guaranteed outcomes.
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {presets.map(({ amount, impact }) => (
                <button
                  key={amount}
                  type="button"
                  aria-pressed={!isCustom && selectedAmount === amount}
                  onClick={() => {
                    setSelectedAmount(amount);
                    setIsCustom(false);
                    setCustomAmount("");
                  }}
                  className={cn(
                    "rounded-lg border-2 p-4 text-left transition-all",
                    !isCustom && selectedAmount === amount
                      ? "border-foreground bg-muted"
                      : "border-border hover:border-muted-foreground/30",
                  )}
                >
                  <span className="text-xl font-bold">
                    ${amount}
                  </span>
                  <span className="mt-1 block text-xs text-muted-foreground">
                    {impact}
                  </span>
                </button>
              ))}

              {/* Custom amount button */}
              <button
                type="button"
                aria-pressed={isCustom}
                onClick={() => setIsCustom(true)}
                className={cn(
                  "rounded-lg border-2 p-4 text-left transition-all",
                  isCustom
                    ? "border-foreground bg-muted"
                    : "border-border hover:border-muted-foreground/30",
                )}
              >
                <span className="text-xl font-bold">
                  Custom
                </span>
                <span className="mt-1 block text-xs text-muted-foreground">
                  Enter your own amount
                </span>
              </button>
            </div>

            {/* Custom amount input */}
            {isCustom && (
              <div className="mt-4">
                <Label htmlFor="custom-amount" className="mb-1.5">
                  Amount (USD)
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    $
                  </span>
                  <Input
                    id="custom-amount"
                    type="number"
                    min="1"
                    max="999999"
                    step="0.01"
                    placeholder="Enter amount"
                    value={customAmount}
                    onChange={(e) => setCustomAmount(e.target.value)}
                    className="h-10 pl-7 text-base"
                    required={isCustom}
                    autoFocus
                  />
                </div>
              </div>
            )}
          </div>

          {/* Donor Info (Optional) */}
          <div>
            <Label className="mb-3 text-base font-semibold">
              Your Information{" "}
              <span className="font-normal text-muted-foreground">
                (optional)
              </span>
            </Label>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="donorName" className="mb-1.5">
                  Name
                </Label>
                <Input
                  id="donorName"
                  name="donorName"
                  type="text"
                  maxLength={120}
                  placeholder="Your name"
                  className="h-10"
                />
              </div>
              <div>
                <Label htmlFor="donorEmail" className="mb-1.5">
                  Email
                </Label>
                <Input
                  id="donorEmail"
                  name="donorEmail"
                  type="email"
                  maxLength={254}
                  placeholder="your@email.com"
                  className="h-10"
                />
              </div>
            </div>
          </div>

          {/* Submit */}
          <div className="space-y-4">
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <SubmitButton amount={finalAmount} frequency={frequency} pending={pending} />

            {/* Trust badges */}
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Lock aria-hidden="true" className="h-3.5 w-3.5" />
                Secure payment
              </span>
              <span className="flex items-center gap-1.5">
                <Shield aria-hidden="true" className="h-3.5 w-3.5" />
                Powered by Stripe
              </span>
            </div>

            <p className="text-center text-xs text-muted-foreground">
              Stripe securely processes card details. Beacon of Blessings
              Charity Initiative is registered with Nigeria&apos;s Corporate
              Affairs Commission; donations may not be tax-deductible outside
              Nigeria, so please consult your local tax adviser.
            </p>

            <blockquote className="text-center text-sm italic text-muted-foreground">
              &ldquo;Give, and it will be given to you. A good measure, pressed
              down, shaken together and running over, will be poured into your
              lap.&rdquo;
              <cite className="mt-1 block text-xs font-medium not-italic">
                &mdash; Luke 6:38
              </cite>
            </blockquote>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
