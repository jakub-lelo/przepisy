# 0004. The app runs on Vercel Hobby and Neon Free in Frankfurt, with an access gate in the app and nightly encrypted dumps outside both providers

Status: Accepted
Date: 2027-01-02
Decided by: Jakub Lelo

## Context

The new app is Next.js on PostgreSQL through Drizzle (ADR 0001). ADR 0001 named Vercel Hobby plus Neon Free as the likely target but left hosting open. The requirements:

- **0 zł.** No paid plan, add-on or domain.
- **Private, for a few people.** The recipe owner and a few others open the app on phone and computer (AC-45). Nobody else may read or change the recipes. Many recipe texts come from other websites, which is also why `legacy/` is private. The epic puts "login, several users, sharing" out of scope, so the gate must come from hosting or be a small addition to the app.
- **A separate demo with its own database.** It holds only invented recipes, never the owner's data.
- **Migrations run on deploy.** Drizzle migrations in `src/db/migrations` (ADR 0001) are applied before the new code serves requests. A failed migration must stop the release.
- **Backup outside the provider.** Losing the provider account must not lose the recipes.
- **Easy rollback.** A bad release can be undone in minutes, without a database rollback.
- **Region in the EU.** The data and the functions that read it run in the EU, close to each other.

Changing the host later means moving the database, the deploy pipeline, the secrets and the access gate. The data move is small (61 recipes today). The pipeline and the gate are the expensive part.

If we decide nothing, the first deploy picks a host by default, most likely with the production URL open to anyone.

## What matters here

1. **Free limits that do not stop a working app.** What happens at a limit or after a week without use: paused, suspended, deleted or billed. A few users mean little traffic but long idle periods, such as a holiday.
2. **Privacy for a few named people at 0 zł.** Who can be let in on the free plan, and how much of it we build and maintain ourselves.
3. **Recovery: rollback, restore and off-provider backup.** How far back code and data can go, and what we must build for it.

EU region does not separate the options: all of them offer Frankfurt.

## Options

Limits checked in each provider's documentation on 2027-01-02.

| Option | For | Against | Cost to reverse |
|---|---|---|---|
| **Vercel Hobby + Neon Free** | Hobby is free; at a limit it pauses and is not billed ([Hobby plan](https://vercel.com/docs/plans/hobby)). Monthly: 1,000,000 function invocations, 4 active CPU-hours, 100 GB fast data transfer. Functions can run in one chosen region, including `fra1` Frankfurt ([function regions](https://vercel.com/docs/functions/configuring-functions/region), [regions](https://vercel.com/docs/regions)). Up to 25 projects per Git repository ([limits](https://vercel.com/docs/limits)), so the demo can be a second project with its own env vars. Env vars are available at build time ([env vars](https://vercel.com/docs/environment-variables)), so the build can run `drizzle-kit migrate`. Neon Free: 100 projects, 10 branches per project, 1 GB storage and 100 CU-hours per project per month, 5 GB egress ([Neon plans](https://neon.com/docs/introduction/plans)). Neon does not pause Free projects for inactivity ([pricing](https://neon.com/pricing)). At a compute or egress limit the compute is suspended until the next month, and no limit deletes data ([free plan FAQ](https://neon.com/faqs/free-plan-limits-and-quotas)). Scale to zero after 5 minutes, fixed on Free; wake-up takes "a few hundred milliseconds" ([scale to zero](https://neon.com/docs/introduction/scale-to-zero)). Instant restore up to 6 hours back ([Neon plans](https://neon.com/docs/introduction/plans)). Region `aws-eu-central-1` Frankfurt ([regions](https://neon.com/docs/introduction/regions)). | **Privacy is ours to build.** Vercel Authentication on Hobby admits "one external user per account" ([Vercel Authentication](https://vercel.com/docs/deployment-protection/methods-to-protect-deployments/vercel-authentication)). Password Protection is not on Hobby and costs $20 per project per month on Pro ([protection pricing](https://vercel.com/docs/deployment-protection/usage-and-pricing)). So the app needs its own gate. **Rollback is one step:** "Hobby users can roll back to the immediately previous deployment" ([Instant Rollback](https://vercel.com/docs/instant-rollback)). Anything older is a revert commit and a new build. A Hobby team paused for usage "doesn't resume on its own" ([fair use](https://vercel.com/docs/limits/fair-use-guidelines)). Hobby is for "personal or non-commercial use" only ([terms, section 4](https://vercel.com/legal/terms)). **AI training is on by default on Hobby:** "if you are on a Hobby plan or trial Pro plan, you agree that we may use Your Content to train our artificial intelligence" ([terms, section 3](https://vercel.com/legal/terms)). Hobby is "opted in for AI model training by default"; the opt-out is Team Settings → Data Preferences, it applies only to data shared after the switch, and it does not stop other product uses of customer data ([terms update, March 2026](https://vercel.com/changelog/updates-to-terms-of-service-march-2026)). The terms define "Your Content" as material you "transmit or store", but do not say whether recipe text that passes through functions from Neon, or runtime logs, is excluded from training. Neon archives inactive branches; the pages read give no threshold. | Medium. Neon is plain PostgreSQL: `pg_dump` and a new connection string move it. The gate and the migrate step are ordinary code and move with the app. Vercel-specific parts are the project settings and Instant Rollback. |
| **Vercel Hobby + Supabase Free** | Same Vercel side as above. Supabase Free: 500 MB database, 5 GB egress, 2 active projects ([pricing](https://supabase.com/pricing)), which is exactly production plus demo. Frankfurt `eu-central-1` among six EU-area regions ([regions](https://supabase.com/docs/guides/platform/regions)). The shared pooler on port 6543 is IPv4 on Free and suits serverless ([connecting](https://supabase.com/docs/guides/database/connecting-to-postgres)). | "Free projects are paused after 1 week of inactivity" ([pricing](https://supabase.com/pricing)). After a week's holiday the app is down until someone restores it in the dashboard. The demo, rarely opened, would be paused most of the time. No automatic backups on Free, and "backups are not available for download for Free Plan projects" ([going into prod](https://supabase.com/docs/guides/platform/going-into-prod)). No branching on Free. The transaction pooler needs `prepare: false` in postgres.js. Both project slots are used, so there is no spare one to test a restore. Same privacy and rollback limits as the Vercel side above. | Medium. Plain PostgreSQL. Supabase-only features (Auth, Storage) would raise it, but we would not use them. |
| **Cloudflare Workers Free (OpenNext adapter) + Neon Free** | Cloudflare Access is free for up to 50 users ([Zero Trust plans](https://www.cloudflare.com/plans/zero-trust-services/)) and can protect a Worker's `workers.dev` URL and preview URLs without a custom domain ([workers.dev](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/)). Privacy for a few named people comes without code. Rollback to any of "the 100 most recently published versions" ([rollbacks](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/rollbacks/)). OpenNext supports "all minor and patch versions of Next.js 16" ([OpenNext](https://opennext.js.org/cloudflare)). Hyperdrive is on Free, 100,000 queries per day ([Hyperdrive](https://developers.cloudflare.com/hyperdrive/)). Neon side as in the first option. | **10 ms CPU per request on Free.** Cloudflare's own limits page says that server-side rendering "typically use[s] 10-20 ms" ([limits](https://developers.cloudflare.com/workers/platform/limits/#cpu-time)). A request that keeps going over the limit ends with Error 1102. Every page of this app is server-rendered and every change is a server action, so errors would appear at random, exactly the failure AC-39 is meant to make visible, not cause. The fix is Workers Paid at $5 per month, which breaks 0 zł. OpenNext is an extra layer between Next.js and the runtime, so a Next.js upgrade waits for an adapter release, the same risk ADR 0003 ruled out for translations. Cloudflare calls `workers.dev` "intended for personal or hobby projects". | Medium to high. The Worker config, the adapter and Access policies are Cloudflare-only. |

Also considered:

- **Netlify Free + Neon.** 300 credits per month; a production deploy costs 15 credits and server compute is billed per GB-hour ([pricing](https://www.netlify.com/pricing/)). Frequent small deploys use up the month, and the page does not say what happens at the limit.
- **Render Free.** The web service sleeps after 15 minutes and takes "about one minute" to wake. Free Postgres expires 30 days after creation ([Render free](https://render.com/docs/free)). Both rule it out.

## Decision

We host on **Vercel Hobby with Neon Free**, both in Frankfurt (`fra1`, `aws-eu-central-1`).

- **Projects.** Production and demo are two Vercel projects from the same repository, each with its own Neon project. The demo's database holds only invented recipes. The seed is run by hand when the demo needs fresh data; nothing resets it on a schedule.
- **Access gate.** Production is behind a gate in the app: a short list of allowed people checked on every request and server action. No page or action works without it. This is a new capability and needs its own spec, because the epic lists "login, several users, sharing" as out of scope. **Production holds no real recipes until the gate is live.**
- **Migrations.** The build command runs `drizzle-kit migrate` before `next build`, only when `VERCEL_ENV` is `production`, against that project's database. A failed migration fails the build, so the new code never goes live. Preview deployments get no database URL.
- **Forward-only schema.** Each migration must work with the code of the previous release (expand first, remove in a later release). Then rolling back code never needs a schema rollback.
- **Rollback.** Instant Rollback for the last release. For anything older: revert the commit and let it deploy. For data mistakes found within 6 hours: Neon instant restore. For older data: restore from a dump.
- **Backup outside the providers.** A nightly GitHub Actions job runs `pg_dump` on production, encrypts the dump, and stores it as an artifact. The job lives in a separate private repository, not in the public app repository, so neither the dumps nor the job's logs are visible to others. Retention can be set up to 400 days for private repositories ([retention](https://docs.github.com/en/organizations/managing-organization-settings/configuring-the-retention-period-for-github-actions-artifacts-and-logs-in-your-organization)). GitHub Free includes 500 MB of artifact storage and $12 of compute per month, about 2,000 Linux minutes ([Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions)). A dump of a few hundred recipes is far below both.
- **Encryption key.** The key that encrypts the dumps is kept in two places: the backup repository's GitHub secrets and the owner's password manager. The copy in the password manager is what makes a dump readable if the GitHub account is lost; without a second copy of the key, no dump can be read.
- **Restore test.** A person restores the latest dump by hand into a throwaway Neon branch and counts the recipes: once before the first real recipes go into production, and then once a quarter.

What settled it: **free limits that do not stop a working app.** Neon is the only database here that does not pause on Free, and Vercel is the only 0 zł runtime without a per-request CPU cap that server rendering reaches. Supabase pauses after a week of no use. Cloudflare Free cuts requests at 10 ms of CPU.

**The strongest argument against it:** on Vercel Hobby we build and maintain the privacy gate ourselves. It is security code that the epic did not plan, and a bug in it exposes every recipe. Cloudflare Access gives a tested gate for free, with 100 versions of rollback instead of one. If a measurement showed that this app stays under 10 ms of CPU per request, Cloudflare would fit the requirements better.

## Consequences

- Easier: the database is plain PostgreSQL in the EU, with a restorable dump outside both providers every night. Leaving Neon or Vercel is a data move, not a rewrite.
- Easier: the demo is a full copy of the setup with invented data, and it shows the next release against its own database.
- Easier: a restore test needs no spare Free slot. Neon has 100 projects and 10 branches per project.
- Harder: a new spec for the access gate must be approved before real recipes go in. It changes the epic's scope.
- Harder: every migration must be backward compatible with the previous release. A reviewer checks this in each migration commit.
- Harder: rollback past the last release means a revert and a new build, a few minutes instead of seconds.
- Harder: a Hobby team paused for usage does not resume on its own. We would need to notice and act.
- Harder: preview deployments have no database, so a change cannot be tried on a preview URL. Changes are checked locally and in CI before they reach `main`; the demo is the first place a release runs against a hosted database.
- Harder: the restore test is manual. If the quarterly test is skipped, a broken backup is found only when it is needed.
- Harder: the encryption key must be kept in step in two places. If it is rotated in GitHub secrets but not in the password manager, the new dumps cannot be read without GitHub.
- To check when setting up: that the Hobby dashboard accepts `fra1` as the function region (the docs say "single region" without naming one), and when Neon archives an inactive branch (the pages read give no threshold) and whether that affects the production branch.
- We revisit this when: the app needs more than a few users or a commercial use (Hobby terms), Neon compute or Vercel CPU reaches 50% of the monthly limit, photos return (LR-11, storage), or a measurement shows the app stays under 10 ms of CPU per request (then Cloudflare Workers with Access).
