import { createHash } from "node:crypto";
import { isIP } from "node:net";
import { headers } from "next/headers";

export function formText(form: FormData, name: string, max: number) {
  const values = form.getAll(name);
  if (!values.length) return "";
  const value = values[0];
  if (values.length !== 1 || typeof value !== "string" || value.length > max) {
    return null;
  }
  return value.trim();
}

export function isEmailAddress(value: string) {
  return value.length <= 254 && /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(value);
}

export function submissionHash(values: readonly string[]) {
  return createHash("sha256").update(JSON.stringify(values)).digest("hex");
}

const windowMs = 10 * 60 * 1000;
const attempts = new Map<string, { count: number; expires: number }>();

export async function allowSubmission(form: "contact" | "donate") {
  const headersList = await headers();
  const ip = headersList.get("x-nf-client-connection-ip") ?? "";
  const key = `${form}:${isIP(ip) ? ip : "unknown"}`;
  const now = Date.now();

  // ponytail: per-instance limits reset on cold starts; use edge rate limits for a site-wide quota.
  for (const [entry, attempt] of attempts) {
    if (attempt.expires <= now) attempts.delete(entry);
  }
  const attempt = attempts.get(key);
  if (attempt) return ++attempt.count <= (form === "contact" ? 5 : 12);
  if (attempts.size >= 2_000) return false;
  attempts.set(key, { count: 1, expires: now + windowMs });
  return true;
}
