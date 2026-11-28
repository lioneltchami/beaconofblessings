# Netlify Migration

Production hostname: `www.blessedbeaconcharity.org`. Keep the apex as a redirect to
that hostname. DNS is at Porkbun; do not change nameservers. Retain the old
Vercel configuration for rollback, but do not assume it serves the domain today.

## Stage The Release

1. Use the isolated [beacon-of-blessings Netlify project](https://app.netlify.com/projects/beacon-of-blessings).
   Keep it detached from Git and custom domains until the approved draft has
   been tested. From the linked worktree, use Node 22 (`.nvmrc`) and verify the
   approved revision and working tree on `feature/beacon-netlify-relaunch`.
   The Git source is `lioneltchami/beaconofblessings`; the intended production
   branch is `main` after merge and approval, not the relaunch branch. Never
   copy or import `.env` from the original checkout.
2. In Netlify **Project configuration > Environment variables**, add only the
   context-specific values below. Mark server credentials as secret. Never put
   them in `netlify.toml`, CLI arguments, logs, or chat. Redeploy after changes.

   | Names | Scope and values |
   | --- | --- |
   | `NEXT_PUBLIC_SITE_URL` | Builds and Functions; HTTPS draft origin for preview, `https://www.blessedbeaconcharity.org` for production. Checkout uses it for redirects. |
   | `SANITY_PROJECT_ID`, `SANITY_DATASET`, `SANITY_API_VERSION`, `SANITY_READ_TOKEN` | Builds and Functions; approved dataset and optional read-only token. Never reuse a writer token. |
   | `STRIPE_MODE`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Functions; `test` plus test-mode key and separate test signing secret in preview, `live` plus live equivalents only in production. Leave unset to disable until verified. |
   | `CONTACT_FORM_ENABLED`, `RESEND_API_KEY`, `EMAIL_FROM`, `ORG_EMAIL` | Functions; leave contact disabled until the verified sender and approved recipient are configured. Use separate preview and production values. |
   | `NEXT_PUBLIC_GA_ID` | Optional build value; use a test property or leave unset in staging. |

   For the initial information-only deployment, leave both `STRIPE_MODE` and
   `CONTACT_FORM_ENABLED` unset, with no Stripe or Resend credentials. Keep live
   payment values production-scoped only; never copy them into any draft.

3. After integration approval, verify the CLI project with `netlify status`
   and run `netlify deploy --context deploy-preview --alias relaunch-preview`.
   Do not use `--prod` or `--prod-if-unlocked`. Use the HTTPS draft URL returned
   by Netlify for the staging origin and Stripe test endpoint. A stable alias
   can be reused when rebuilding with the correct origin. Netlify Secrets
   Controller values are not available to local CLI builds. If a build needs a
   protected Sanity token, use an approved cloud Deploy Preview with the token
   scoped to Builds, or inject an approved preview-only token from a secret store
   into the local build process without logging it.
4. Check the homepage, project list/archive/detail, CMS content if configured,
   optimized images, mobile navigation, and 404s. Confirm the preview serves
   `X-Robots-Tag: noindex` on both the homepage and a dynamic route, the Next.js
   server function is deployed, and forms/payments are disabled. Later, once
   test credentials are approved, submit one contact form to the test inbox,
   complete a Stripe test donation, and verify redirects, signed
   `/api/webhooks/stripe` delivery, and receipt. Once configured, an unsigned
   webhook POST should return 400. Verify Netlify, Stripe, and Resend status
   without sharing credentials or personal data. Keep the draft private where
   available; do not share its URL beyond the test group.

## Refresh Behavior

Netlify's OpenNext adapter handles Next.js ISR, server actions, and route
handlers. Sanity content fetches use a 60-second revalidation window. The
project list, archive, and detail pages have their own 60-second interval, so
date-driven lifecycle changes also refresh when Sanity is off. Regeneration
happens on request; the first request after the window may still be stale.

Verify CMS freshness with an approved test-dataset change and repeat requests
after the window without deploying. The old weekly redeploy workflow is no
longer needed. Normal Git CI still covers code changes. Remove the old Vercel
hook secret after the cutover and rollback window; do not create a Netlify hook.

## Cutover And Rollback

1. After separate production approval, record existing web DNS records and TTLs
   in a restricted location. Preserve MX, mail/verification TXT and CNAME, and
   all unrelated records. Prepare production-scoped values and publish a fresh
   production build of the approved revision. Do not promote the test draft with
   its baked-in preview origin. Confirm the production branch before enabling
   any automatic Git deployments.
2. In Netlify **Domain management > Production domains**, add the canonical
   hostname and apex. Use **Pending DNS verification** to get the exact targets.
   In Porkbun **Domain Management > DNS Records**, edit only the approved web
   records. At preparation time the apex had an `ALIAS` and `www` inherited a
   wildcard `CNAME`; both had 600-second TTLs. Recheck before cutover. Add an
   explicit `www` record rather than repointing the wildcard. Verify DNS, HTTPS,
   the apex redirect, canonical URLs, sitemap, robots, and forms. Coordinate the
   live Stripe webhook with the cutover and avoid two active endpoints handling
   the same live event.
3. For an app regression, make a corrective commit, verify it on a draft, and
   redeploy the corrected revision. For a hosting/TLS failure, restore the
   captured Porkbun web records only after confirming the previous origin
   actually serves the expected site. Coordinate any Stripe webhook rollback,
   then recheck DNS, TLS, and webhook delivery. Keep the previous host available
   until sign-off if it is a viable fallback.
