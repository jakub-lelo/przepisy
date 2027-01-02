# 0005. Allowed people sign in with Google through Better Auth, and the server checks every request against an email allowlist kept in an environment variable

Status: Accepted
Date: 2027-01-02
Decided by: Jakub Lelo

## Context

ADR 0004 puts production behind an access gate in the app, "checked on every request and server action", and says that no real recipes go into production until the gate is live. This ADR decides how people get through that gate. The gate itself is a new capability and still needs its own approved spec.

The requirements:

- **Two people from one household.** Each person has their own account. They share the same recipes. Recipe tables have no owner column.
- **No sign-up.** The allowed email addresses live in an environment variable, not in the repository.
- **A stranger is refused and sees no data.** This includes recipe names, counts and categories.
- **Checked on the server** on every read and every action. A check only in the browser or only in the proxy does not count.
- **Removing an address ends access at once**, including sessions that are already open.
- **No daily sign-in on the phone.**
- **0 zł on Vercel Hobby and Neon Free** (ADR 0004). No domain, no paid email service.
- **E2E tests in Playwright without a real Google account.** Nobody can turn that shortcut on in production.

The cost of reversing this is moderate. The sign-in method decides which tables hold accounts and sessions, what the login screen looks like and what the E2E setup does. With two users, moving accounts is cheap. Replacing the library and re-testing the gate is the expensive part. In a year someone will ask why there is no password field.

If we decide nothing, the gate spec has no method to describe, and production stays empty (ADR 0004).

## What matters here

1. **How much security code we own and keep safe.** That means stored secrets, reset flows and proof that a person controls the email address on the list. A bug in the gate exposes every recipe (ADR 0004, "strongest argument against").
2. **0 zł with no domain.** ADR 0004 rules out buying a domain. Every sending email service we looked at needs one to mail anyone other than the account owner.
3. **Revocation and phone convenience together.** Sessions last weeks, yet removing an address must still end them.

All options can be tested without the real provider (see Decision, "E2E tests"), so testability does not separate them. It does decide the library.

## Options

### Sign-in method

Checked in each provider's documentation on 2027-01-02.

| Option | For | Against | Cost to reverse |
|---|---|---|---|
| **Google sign-in (OpenID Connect)** | We store no password and no second-factor secret, and we need no reset flow. Google asserts that the person controls the address (`email_verified`), so the allowlist compares addresses that have been proven. No email service and no domain needed. Apps with a "limited audience" of fewer than 100 users are exempt from Google's app verification ([when verification is not needed](https://support.google.com/cloud/answer/13464323)). On the phone, the person usually already has a Google session, so a new sign-in is one tap. | Both people need a Google account. **The second factor comes from the Google account, if its owner has turned on 2-Step Verification. The app does not check it** and cannot see whether it is on. The sign-in depends on Google being reachable, and on Google not blocking the person's account. Users may see Google's "unverified app" screen, which they can click through ([limited audience](https://support.google.com/cloud/answer/13464323)). | Low to medium. Another method is another provider or plugin in the same library. The user and session tables stay. |
| **Password + TOTP code** | The app controls both factors. It works without any external account. Better Auth has a two-factor plugin ([2FA](https://better-auth.com/docs/plugins/2fa)). | We store password hashes and TOTP secrets, which is exactly the security code criterion 1 wants to avoid. A forgotten password or a lost phone needs a reset. Without email (criterion 2), a reset means running a script by hand against production. With no sign-up, accounts are created by that script too. Typing a password and a code on a phone is the slowest option, but only at each new sign-in. | Medium. The hashes and secrets stay in our database after a switch and must be deleted. |
| **Link sent by email** | No password. Proves that the person controls the address. | It needs a sending service. Resend Free allows 100 emails a day ([pricing](https://resend.com/pricing)), but its test sender "can only send emails to the email address associated with your Resend account". Sending to anyone else needs a verified domain you own ([403 on resend.dev](https://resend.com/docs/knowledge-base/403-error-resend-dev-domain)), and ADR 0004 rules out a paid domain. The link opens wherever the mail app opens links, which is not always the browser where the person wants to stay signed in. | Low. |
| **Passkeys** | Phishing-resistant and fast on a phone. Better Auth ships an official plugin (`@better-auth/passkey`, [passkey](https://better-auth.com/docs/plugins/passkey)). | A passkey does not prove that someone controls an email address. To register, the person must already be signed in (`registration.requireSession` defaults to `true`, [passkey](https://better-auth.com/docs/plugins/passkey)), so passkeys need another first method. If we allowed passkey-first registration, anyone could register under an allowed address. A lost device needs a recovery path, and that path is again another method. | Low as an add-on. Too much to build as the only method. |

### Library

Versions from the npm registry and the projects' docs on 2027-01-02.

| Option | For | Against | Cost to reverse |
|---|---|---|---|
| **Better Auth** (`better-auth` 1.7.32, released 2026-12-23; 1.8 in beta) | Actively released: 1.7.30, .31 and .32 in December 2026 ([npm](https://www.npmjs.com/package/better-auth)). Peer range `next ^14 \|\| ^15 \|\| ^16`, and the docs say it "is fully compatible with Next.js 16". App Router handler `toNextJsHandler`, and `auth.api.getSession({ headers })` in server components and server actions ([Next.js integration](https://better-auth.com/docs/integrations/next)). Drizzle adapter for PostgreSQL, with schema generated by `npx auth generate` and migrated by drizzle-kit ([Drizzle adapter](https://better-auth.com/docs/adapters/drizzle)), which fits ADR 0001. Sessions live in the database by default. The cookie cache is off by default (`@default false` in 1.7.32 types), so every request reads the session from the database. `databaseHooks.user.create.before` can return `false` to refuse creating a user. Google has `disableSignUp` and `disableImplicitSignUp` options. **The `testUtils` plugin** creates users, sessions and Playwright-ready cookies, and it "does not register HTTP routes or API endpoints" ([test utils](https://better-auth.com/docs/plugins/test-utils)). | A young library that changes quickly: 1.x minor releases come every few months, with a 1.8 beta already out. Upgrades need reading the changelog. If the cookie cache is ever enabled, "revoked sessions may remain active on other devices until the cookie cache expires" ([session management](https://better-auth.com/docs/concepts/session-management)), which would break the revocation requirement. | Medium. The auth tables (user, session, account, verification) are generated from the library's schema. |
| **Auth.js** (`next-auth` 4.24.15 stable; v5 as `5.0.0-beta.32`) | Well known. v5 beta lists `next ^16` as a peer. It has a Drizzle adapter and database sessions. | **Maintenance mode.** Since 2025-09-22 it is maintained by the Better Auth team, who "keep addressing security patches and urgent issues" and "strongly recommend new projects to start with Better Auth" ([announcement](https://better-auth.com/blog/authjs-joins-better-auth)). v5, the version made for the App Router, is still a beta. Its last release was 2026-07-20 ([npm](https://www.npmjs.com/package/next-auth)), and its install page still says `npm install next-auth@beta` ([installation](https://authjs.dev/getting-started/installation)). The default JWT session cannot be revoked before it expires. That needs database sessions, which gives up Auth.js's one remaining advantage: stateless sessions. It has no test-utils equivalent, so E2E tests would need a hand-signed session cookie or a fake provider. | Medium. Same as above. |

## Decision

We use **Google sign-in through Better Auth 1.7**, with database sessions in Neon and the allowlist in the environment variable `ALLOWED_EMAILS`.

- **Allowlist.** `ALLOWED_EMAILS` holds comma-separated addresses. It is set in the Vercel project settings, never in the repository. It is parsed with zod at startup: addresses are trimmed and lowercased, and each must be a valid email. If the variable is missing, empty or invalid, the app refuses everyone (it fails closed). A plain function `isAllowedEmail(email, allowlist)` without framework imports holds the rule and is unit tested.
- **Sign-in.** The Google provider requests only `openid email profile`. A sign-in is accepted only if Google reports `email_verified` and the address is on the list. `databaseHooks.user.create.before` and `databaseHooks.session.create.before` return `false` for any other address. A stranger therefore gets no user row, no session and no cookie, and lands on a "No access" page that reads nothing from the recipe tables.
- **The second factor.** **The second stage of sign-in comes from the Google account, if its owner has turned on 2-Step Verification. The app does not check it** and has no way to see whether it is on. Both allowed people turn it on themselves. That is a household agreement, not something the app enforces.
- **Check on every read and action.** One server function reads the session with `auth.api.getSession` and checks the session's email against `ALLOWED_EMAILS` again. Every page, route handler and server action that reads or changes data calls it first and stops before touching the database if it fails. Pages that show recipes are rendered dynamically per request, never built statically or cached across users. The proxy only redirects requests without a session cookie to the sign-in page. The docs say `getSessionCookie` "does not validate" the cookie, so the proxy is a convenience, not the gate ([Next.js integration](https://better-auth.com/docs/integrations/next)).
- **Sessions.** `expiresIn` is 60 days and `updateAge` is 1 day, so a phone used at least once every 60 days stays signed in. The cookie cache stays off. A spec or ADR that wants it must solve revocation first.
- **Where the session is extended.** Server Components cannot set cookies, so the refresh must happen where a response can carry `Set-Cookie`. In Better Auth 1.7.32, the code of `getSession` (`dist/api/routes/session.mjs`) works like this: once `updateAge` has passed, it first writes the new `expiresAt` to the database, then calls `setSessionCookie` with `maxAge` equal to `expiresIn`. When it is called as `auth.api.getSession` during rendering, that cookie has nowhere to go:
  - Without the `nextCookies()` plugin, the `Set-Cookie` header is dropped. The database row is extended, the browser cookie is not, and the phone is signed out when the old cookie expires.
  - The `nextCookies()` plugin (`dist/integrations/next-js.mjs`) skips the refresh only when the request has the `RSC: 1` header and no `next-action` header, which is a client-side navigation. A full page load, such as opening the app from the home screen, has no `RSC` header. So the database is still extended, and the plugin's `cookies().set()` fails inside a `try {}` that ignores the error. Once the row is extended, the next `updateAge` window starts, so a later call that could set the cookie does not refresh it either.

  So **the gate function reads the session with `auth.api.getSession({ headers, query: { disableRefresh: true } })`** in Server Components, route handlers and server actions alike. With `disableRefresh`, `getSession` returns before any write. **The only call that extends a session is `GET /api/auth/get-session` through the Better Auth route handler** (`toNextJsHandler`). A small client component in the root layout calls `authClient.getSession()` once per page load. In that response, the database write and the `Set-Cookie` with the new `Max-Age` happen together.
- **Test that the cookie is extended.** An E2E test creates an allowed user's session through `testUtils`. It moves the session's `expiresAt` in the test database to 58 days from now, past the 1-day `updateAge`, and gives the browser cookie the same expiry. It then opens a page with a full load and waits for the `get-session` response. It checks that the cookie's `expires` in `context.cookies()` is now about 60 days ahead, later than before, and that it matches the session's `expiresAt` in the database within one minute. A second check renders a page without running the client component and checks that the session's `expiresAt` in the database has not changed. The gate spec gives this test its AC ID.
- **Removing an address.** The list is checked on every request, so a removed address is refused as soon as the list changes, even with an open session. On Vercel, though, the list changes only with a new deployment: env var changes "only apply to new deployments" ([managing env vars](https://vercel.com/docs/environment-variables/managing-environment-variables)). "At once" therefore means: as soon as the redeploy is live, a few minutes. The steps are: (1) remove the address in Vercel, (2) redeploy production, (3) delete that person's sessions and user row in the database. Step 3 is needed because older deployments keep their own URLs and their old environment ([rotating secrets](https://vercel.com/docs/environment-variables/rotating-secrets)). Without a session row, those URLs refuse the person too. A new sign-in always returns to the production URL, where the new list applies.
- **Tables.** Better Auth's user, session, account and verification tables are generated into Drizzle and migrated like any other table (ADR 0001, ADR 0004). Recipe tables get no owner and no reference to a user.
- **E2E tests.** The app has no test login. The `testUtils` plugin lives only in a separate auth instance under `tests/e2e/` (for example `tests/e2e/auth.test.ts`). The production auth config in `src/` never imports it. Playwright's global setup uses that instance against the local test database: it creates an allowed user and a session, and it puts the cookies into `storageState`. Because the plugin adds no HTTP routes, the deployed app has nothing to switch on. A lint rule forbids importing the test-utils plugin from `src/`. The same setup also creates a user who is not on the list, to test the refusal. The Google redirect itself is tested only up to the point where the browser leaves for `accounts.google.com`.
- **Google Cloud.** One Google Cloud project with an OAuth client for the production URL. Its audience is "External" with fewer than 100 users, which is within the limited-audience exemption. The gate is the app's allowlist, not Google's test-user list.

What settled it: **how much security code we own.** Google sign-in is the only option here that proves the person controls the email address and needs neither stored secrets in our database nor an email service that breaks 0 zł. Better Auth settled the library because Auth.js is in maintenance mode and its App Router version is still a beta.

**The strongest argument against it:** all of the second stage is handed to Google, and the app is blind to it. If one person's Google account has no 2-Step Verification, or is taken over, the attacker gets every recipe and the app does not notice. Password + TOTP would put both factors under our control, at the price of storing secrets and running resets by hand.

## Consequences

- Easier: no password, reset flow or email service to build or pay for. The gate is one server function and one pure, unit-tested rule.
- Easier: E2E tests sign in through the test database in milliseconds, with no Google account and no test route in the app.
- Easier: recipes stay shared by design. Adding a third household member means one address in `ALLOWED_EMAILS` and a redeploy.
- Harder: revoking access takes a redeploy plus a database step, not a single click. The gate spec must describe these steps, and a person must carry them out.
- Harder: Instant Rollback (ADR 0004) also rolls back `ALLOWED_EMAILS`. A removed address comes back if production is rolled back to a deployment made before the removal. After a removal, roll forward instead, or delete the user again.
- Harder: a session is extended only when the browser runs the client component that calls `get-session`. A Better Auth upgrade that changes `disableRefresh` or the refresh in `getSession` can break it silently. The cookie-extension test above must pass after every upgrade.
- Harder: every request reads the session from Neon. This adds a query per request and wakes the compute after 5 idle minutes (ADR 0004). It is within Free limits for two people.
- Harder: each Better Auth minor upgrade needs its changelog read for session and cookie changes, and the revocation E2E test must pass again.
- Harder: someone without a Google account cannot be let in. That would need a second method.
- To check when setting up: that Google returns `email_verified` for both accounts, that the cookies from `testUtils` are accepted by the app run with the same secret and cookie prefix, and whether Google shows the "unverified app" screen at each sign-in or only at the first.
- We revisit this when: a household member has no Google account, the app needs per-person data (an owner on any table), more than a handful of people need access, Better Auth 2.0 is released, or removing a person has to work without a redeploy (then the allowlist moves to a database table, which is a new ADR).
