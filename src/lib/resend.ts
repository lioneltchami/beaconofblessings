import { Resend } from "resend";
import { isEmailAddress } from "@/lib/public-form";

let cached: { key: string; client: Resend } | undefined;

export function emailConfig(recipient = process.env.ORG_EMAIL?.trim() ?? "") {
  const key = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim() ?? "";
  const sender = from.match(/^[^<>\r\n]+ <([^<>]+)>$/)?.[1] ?? from;
  if (!key || !/^re_[A-Za-z0-9_]+$/.test(key) || !isEmailAddress(sender) ||
    sender.toLowerCase().endsWith("@resend.dev") || !isEmailAddress(recipient)) {
    throw new Error("Resend sender, recipient or API key is not configured");
  }
  return { key, from, recipient };
}

export function contactFormEnabled() {
  if (process.env.CONTACT_FORM_ENABLED !== "true") return false;
  try {
    emailConfig();
    return true;
  } catch {
    return false;
  }
}

export function getResend(key: string): Resend {
  if (cached?.key !== key) cached = { key, client: new Resend(key) };
  return cached.client;
}
