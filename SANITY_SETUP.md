# Sanity Setup

The Beacon of Blessings website reads **published content only** from Sanity
on the server. It uses bundled content when a read fails or returns nothing,
and can fill in missing page fields and key public downloads. Editors use a
separate Sanity Studio and sign in with their own accounts.

## Connect The Website

1. Open [Sanity Manage](https://www.sanity.io/manage) and confirm the existing
   project configured for this site, `jzrmn61w`, and its `production` dataset.
   Do not create another project or replace the production dataset.
2. In Netlify, go to **Project configuration > Environment variables**. Set
   the following for the deployment's build and server runtime, then redeploy:

   | Variable | Value |
   | --- | --- |
   | `SANITY_PROJECT_ID` | The verified existing project ID |
   | `SANITY_DATASET` | `production` |
   | `SANITY_API_VERSION` | `2024-01-01` |
   | `SANITY_READ_TOKEN` | A dedicated Sanity Viewer token |

3. An authorized project administrator or developer can create the token in
   **Sanity Manage > Project > Settings > API > Tokens > Add API token**.
   Store it directly in Netlify; do not post its value in chat or
   use a `NEXT_PUBLIC_` prefix. For local website testing, set these same
   variables in the site's ignored `.env.local`. Do not copy the original
   checkout's `.env` to Netlify. The website does not use `SANITY_TOKEN`,
   which has historically held an editor credential.

On this Free site, store the dedicated Viewer token as a standard variable
with exactly one **Production** value. Leave all-context, deploy-preview,
branch, and development values unset. Default scopes include post-processing,
so keep snippet injection unconfigured. This variable is not write-only;
do not export or log production environment values.

Without a Viewer token, the site can only read documents available to
anonymous users. Even a public dataset can return fewer documents without
authentication. Authenticated reads bypass the Sanity CDN. Website reads are
eligible for revalidation after 60 seconds; a visitor may see the previous
page while it refreshes. The public website needs no browser CORS entry.

## Connect The Editor Studio

The production Studio is [Beacon of Blessings Studio](https://beacon-of-blessings.sanity.studio/).
Editors sign in with their own invited Sanity accounts; they do not need the
website's Viewer token. An administrator can invite a user with the **Editor**
role in Sanity Manage.

The standalone Studio lives in `sanity/studio/` and imports all schemas from
`sanity/schemas/`. The sidebar opens the fixed-ID page documents and Site
Configuration that the website reads. The Studio config and lockfile are
separate from the public website.

From `sanity/studio/` with Node.js 22.12 or later:

```sh
npm ci
npm run validate
npm run build
```

Use `npm run dev` for local Studio access. To publish the validated build, a
project administrator or developer can run:

```sh
npm exec -- sanity deploy --no-build --schema-required --yes
```

The deploy configuration targets the existing Studio application for project
`jzrmn61w`. Sanity hosting registers its own browser origin; don't add CORS
origins for Netlify or other sites. No dataset seed is needed.

## Verify Without Writing Content

- In Studio, confirm the expected existing published documents are visible.
  If a fixed-ID page is missing, confirm the project and dataset before asking
  the site owner to approve creating it. Do not create a random-ID duplicate.
- On the deployed website, compare a known published value with Studio; a
  working page alone may be using the bundled fallback.
- In `/resources`, open the incorporation certificate and first project
  financial report. The project financial report is not an annual report.
- Treat uploaded files as public; do not add confidential material even to a
  draft. Use a nonproduction dataset to test publishing.
- Do not run `npm run sanity:seed` against production. It can replace existing
  documents. Studio setup, Viewer token setup, and read checks do not require
  a reseed.

See the [editor guide](CONTENT_EDITOR_GUIDE.md) for day-to-day publishing.
