import "server-only";
import { createClient, type SanityClient } from "@sanity/client";

const projectId = process.env.SANITY_PROJECT_ID;
const dataset = process.env.SANITY_DATASET ?? "production";
const apiVersion = process.env.SANITY_API_VERSION ?? "2024-01-01";
const token = process.env.SANITY_READ_TOKEN;

/**
 * Whether Sanity is configured. When false, the app falls back to static data.
 */
export const isSanityConfigured = Boolean(projectId);

let _client: SanityClient | null = null;

export function getSanityClient(): SanityClient {
  if (!projectId) {
    throw new Error(
      "SANITY_PROJECT_ID is not set. Sanity CMS is not configured.",
    );
  }

  if (!_client) {
    _client = createClient({
      projectId,
      dataset,
      apiVersion,
      token,
      perspective: "published",
      useCdn: !token && process.env.NODE_ENV === "production",
    });
  }

  return _client;
}
