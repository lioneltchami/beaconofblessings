import Stripe from "stripe";
import { emailConfig } from "@/lib/resend";

let cached: { key: string; client: Stripe } | undefined;

function stripeConfig() {
  const mode = process.env.STRIPE_MODE;
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  const context = process.env.NEXT_PUBLIC_NETLIFY_CONTEXT;
  if (mode !== "test" && mode !== "live") throw new Error("Set STRIPE_MODE explicitly");
  if (mode === "live" && (context !== "production" || process.env.NODE_ENV !== "production")) {
    throw new Error("Live Stripe is only enabled on the production deploy");
  }
  if (!key || !new RegExp(`^(sk|rk)_${mode}_[A-Za-z0-9_]+$`).test(key)) {
    throw new Error("STRIPE_SECRET_KEY must match STRIPE_MODE");
  }
  return { key, mode };
}

export function isLiveStripe() {
  return stripeConfig().mode === "live";
}

export function stripeWebhookSecret() {
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!secret || !/^whsec_[A-Za-z0-9_]+$/.test(secret)) {
    throw new Error("Stripe webhook signing secret is not configured");
  }
  return secret;
}

export function checkoutOrigin() {
  const live = isLiveStripe();
  stripeWebhookSecret();
  if (live) emailConfig();
  const origin = process.env.STRIPE_CHECKOUT_URL?.trim() ||
    (live ? process.env.NEXT_PUBLIC_SITE_URL?.trim() : "");
  const url = new URL(origin ?? "");
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if (
    (live && local) ||
    (!local && url.protocol !== "https:") ||
    (url.protocol !== "https:" && url.protocol !== "http:") ||
    url.username || url.password || url.pathname !== "/" || url.search || url.hash
  ) {
    throw new Error("STRIPE_CHECKOUT_URL must be a site origin (HTTPS for live Stripe)");
  }
  return url.origin;
}

export function checkoutAvailability() {
  try {
    checkoutOrigin();
    return isLiveStripe() ? "live" : "test";
  } catch {
    return "disabled";
  }
}

export function getStripe(): Stripe {
  const { key } = stripeConfig();
  if (cached?.key !== key) {
    cached = { key, client: new Stripe(key, { maxNetworkRetries: 1, timeout: 7_000 }) };
  }
  return cached.client;
}
