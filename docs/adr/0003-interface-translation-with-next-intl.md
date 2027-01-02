# 0003. The interface is translated with next-intl without locale routing, and start categories are stored by key with their names in the catalogs

Status: Accepted
Date: 2027-01-02
Decided by: Jakub Lelo

## Context

The interface exists in English and Polish (AC-48). English is the source language; Polish lives only in translation catalogs (`AGENTS.md`). The requirements:

- AC-46: on the first visit the language comes from the first entry of the browser's language list; Polish for `pl-*`, English for `en-*`, Polish for anything else or nothing.
- AC-47: the user changes the language, the whole interface switches at once without a reload, and the choice is kept in this browser only.
- AC-49: correct plural forms, including the Polish one / few / many ("1 składnik", "2 składniki", "5 składników").
- Texts are needed in server components, client components, and in error messages returned by the server (server actions, zod validation).
- CI fails when a translation is missing.
- No language in the URL: this is a private app with no SEO needs, and a `/pl/...` segment would only add routing.
- AC-1: the 7 start categories have an English and a Polish name, but categories live in the database, next to the owner's own categories, whose names are data and are never translated (AC-43 also refuses a new category named like a start category in either language).

The library touches every component that shows text, so changing it later means rewriting every text call and converting the catalogs. If we decide nothing, the first spec with interface text picks a library by accident and hardcoded text appears.

## What matters here

1. **Upgrades of Next.js stay unblocked.** Next.js is the framework of the whole app and its patch releases include security fixes. The translation library must not be able to stop or silently break a Next.js upgrade.
2. **It fits our setup on the documented path.** No locale in the URL, switching without a reload, server and client components. A setup the library's docs do not describe is one we maintain alone.
3. **Missing translations are caught in CI, plurals follow CLDR.** Both libraries use ICU MessageFormat with CLDR plural rules, so plurals do not separate them; the CI check does.

## Options

Versions checked on npm on 2027-01-02: `next` 16.5.3, `@lingui/core` / `@lingui/cli` 6.13.0, `@lingui/swc-plugin` 6.8.0, `next-intl` 4.17.5.

| Option | For | Against | Cost to reverse |
|---|---|---|---|
| **A. Lingui 6 with `@lingui/swc-plugin`** | The English text is the message in the code (`` t`Save` ``, `<Trans>`), so the source language is visible in components and `lingui extract` builds the catalogs, unused messages included. `lingui compile --strict` and `lingui check missing` fail on missing translations ([CLI](https://lingui.dev/ref/cli)). CLDR plurals ([plurals](https://lingui.dev/guides/plurals)). | The macros need a Wasm SWC plugin that its README calls "still experimental" with no semver guarantee between `swc_core` versions; a plugin version must be matched to the Next.js version ([plugin README](https://www.npmjs.com/package/@lingui/swc-plugin)). Plugin 6.8.0 is built on `swc_core` 77.1.1 ([Cargo.toml](https://github.com/lingui/swc-plugin/blob/main/Cargo.toml)); Next.js 16.5.3 ships `swc_core` 84.1.1 ([Cargo.toml](https://github.com/vercel/next.js/blob/v16.5.3/Cargo.toml)). Since `swc_core` 47 plugins are compatible across hosts only "to some extent", not for field deletions or type changes ([SWC compatibility](https://swc.rs/docs/plugin/ecmascript/compatibility)). It has broken before: plugin 5.10.1 crashed on Next.js 16.0.7 with an AST schema mismatch, fixed by pinning 5.8.0 ([js-lingui#2423](https://github.com/lingui/js-lingui/issues/2423)); under Turbopack, `swcPlugins` also run after the React Compiler ([next.js#99580](https://github.com/vercel/next.js/issues/99580)). Lingui's App Router tutorial uses a `[lang]` URL segment, says to change language by redirecting to the new locale's URL, and does "not recommend dynamic switching" ([RSC tutorial](https://lingui.dev/tutorials/react-rsc)), which is the opposite of our setup. | High. Every text call is a macro; catalogs are PO files with source-text IDs. |
| **B. next-intl 4 without i18n routing** | Plain runtime library, no compiler plugin, so a Next.js upgrade cannot break it at build level. The no-routing setup is an official guide: the locale is read in `src/i18n/request.ts`, typically from a cookie, and changed by updating that cookie ([without i18n routing](https://next-intl.dev/docs/getting-started/app-router/without-i18n-routing)). `getTranslations` on the server (pages, server actions, errors) and `useTranslations` on the client. ICU messages with `Intl.PluralRules` ([translations](https://next-intl.dev/docs/usage/translations)). With `AppConfig.Messages` typed from `en.json`, an unknown key or a wrong ICU argument is a typecheck error ([TypeScript](https://next-intl.dev/docs/workflows/typescript)). | Messages are addressed by key (`t('recipe.save')`), so the English text lives in `en.json`, not in the component. No built-in check for a missing Polish message: type checking covers keys, "not ... issues in your translations" ([TypeScript](https://next-intl.dev/docs/workflows/typescript)); the docs point to a third-party linter, `@eloqnt/cli` ([messages](https://next-intl.dev/docs/workflows/messages)), or we write a check. Unused keys are not detected by types. | High, like A: every text call. Lower than A for catalogs: flat JSON converts to PO with a script. |
| **C. Own small layer** (JSON catalogs, `Intl.PluralRules`, a context provider) | No dependency at all. | We would build ICU parsing, server/client wiring and type safety ourselves; this is what B already is. | Medium. |

Also considered: Lingui with the Babel macro instead of the SWC plugin. It removes the plugin/host version coupling, but makes every file go through Babel and still leaves point 2 (the documented App Router setup relies on the URL segment). Not checked further.

## Decision

We choose **B, next-intl without i18n routing**. What settled it: criterion 1. With A, each Next.js upgrade, security patches included, depends on a matching release of an experimental Wasm plugin; today the newest plugin is built seven `swc_core` majors behind the current Next.js and there is no published confirmation that the pair works. For a one-person private app, that risk is too big. Criterion 2 points the same way: our setup (cookie, no URL segment, switching in place) is documented for B and discouraged for A.

How we use it:

- Catalogs are `messages/en.json` and `messages/pl.json`. English is written first; `AppConfig.Messages` is typed from `en.json`.
- The locale comes from a cookie; when there is none, from a plain function that applies AC-46 to the `Accept-Language` header (first entry only, `pl` / `en` / otherwise Polish). We do not use next-intl's middleware: its negotiation picks the best match from the whole list, which AC-46 forbids.
- A language change (AC-47) is a server action that sets the cookie (long-lived, this browser only), followed by `router.refresh()`: server components render again in the new language without a page reload, and client state is kept. The spec of story 007 checks this against AC-47.
- Server errors: server actions and validation return an error code; the text is looked up with `getTranslations` in the request's locale. zod error messages are not shown as they are.
- CI: a test compares `en.json` and `pl.json` key by key and checks that each Polish `plural` has `one`, `few`, `many` and `other`; it fails on any difference. It runs with `npm test`. Whether to use `@eloqnt/cli` instead is left to the spec.

**Start categories (AC-1).** A category row has either a `start_key` (one of `pasta`, `soups`, `meat`, `vegetarian`, `salads`, `sweets`, `other`, unique) or a `name` typed by the owner, never both; a check constraint enforces this. The seed creates the 7 rows with their key and position. The names of start categories are in the catalogs (`startCategory.pasta` = "Pasta" / "Makarony"), so they follow the interface language like any other text, and Polish stays out of the database, seeds and migrations. An owner's category is shown by its `name`, unchanged in both languages. The AC-43 check against start category names in both languages is a plain function that receives the reserved names from both catalogs. The table itself is designed in the spec of story 002.

## Consequences

- Easier: Next.js upgrades are independent of the translation library at build level; next-intl only follows the React / Next.js API.
- Easier: the same `t()` works in pages, layouts, server actions and client components; a mistyped key fails `npm run typecheck`.
- Easier: start category names are translated and corrected in the catalogs without a migration.
- Harder: components show keys, not English text; reading a component means opening `en.json`. Key names need a convention, set in the first spec with interface text.
- Harder: the missing-translation test and unused-key cleanup are ours to keep.
- Harder: every read of categories must resolve `start_key` to a name in the current language, including search and sorting by name if a spec needs them.
- We revisit this when: the Lingui SWC plugin leaves its experimental status or publishes a compatibility guarantee with Next.js, or next-intl stops supporting the setup without i18n routing.
