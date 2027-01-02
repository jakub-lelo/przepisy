# Browse recipes: spec

Status: Approved
Story: [story.md](story.md)
Decisions: [ADR 0001](../../adr/0001-database-access-with-drizzle.md), [ADR 0002](../../adr/0002-ingredient-rows-with-name-and-quantity.md), [ADR 0003](../../adr/0003-interface-translation-with-next-intl.md), [ADR 0004](../../adr/0004-hosting-on-vercel-hobby-and-neon-free.md), [ADR 0005](../../adr/0005-sign-in-with-google-through-better-auth-and-an-email-allowlist.md)
Pattern to follow: `src/app/page.tsx` with `src/i18n/request.ts` (server component reading translations) and `src/db/env.ts` with its test (zod at the boundary, a plain function with a unit test). No feature reads the database yet; this spec adds the first one.

## Summary

The recipe owner opens the app and sees all categories in their saved order, each with its recipes in the order they were added. Opening a recipe shows its tags next to "Source:", its link as a short host name, its ingredients (name, then quantity) and its steps. The same tag always has the same readable colour.

This spec also designs the tables for categories, recipes, ingredients, steps and tags, creates the 7 start categories in a migration, and adds a script that fills a local database with invented recipes. Nothing in this story adds, edits or deletes recipes in the app (story 005), and nothing filters (story 004).

Smallest useful version: one read-only page at `/`.

## Open questions

- [x] Where is a recipe previewed? Answer (Jakub Lelo, 2027-01-02): inside the list, as an expandable item on `/`, like the old app. No page per recipe.
- [x] Is there a theme switch? Answer (Jakub Lelo, 2027-01-02): no, the app follows the system setting (`prefers-color-scheme`).
- [x] Are the 4 default tags (LR-15) created here? Answer (Jakub Lelo, 2027-01-02): no, in story 004 (AC-25). The `tags` table here allows a tag without recipes.

## Business rules

| ID | Rule | Example with values | If violated |
|---|---|---|---|
| BR-1 | On an empty database the migration creates the 7 start categories with `start_key` and `position` 0 to 6: `pasta`, `soups`, `meat`, `vegetarian`, `salads`, `sweets`, `other`. Their names come from the catalogs (`startCategory.<key>`), never from the database. An owner's category is shown by its `name`, unchanged in both languages (AC-1, ADR 0003). | `soups` → "Soups" in English, the Polish catalog name in Polish. An owner category named "Zima" → "Zima" in both. | The page shows a key, a missing name or a translated owner name. |
| BR-2 | Categories are listed by `position`, recipes inside a category by `position`, ingredients, steps and a recipe's tags by their `position`. No sorting by name or date (AC-2, LR-25). | Recipes added "Alfa", "Beta", "Gamma" (positions 0, 1, 2) → shown "Alfa", "Beta", "Gamma", also after a reload. | A list appears in another order. |
| BR-3 | An ingredient is shown as its name, then its quantity if it has one (AC-6, ADR 0002). | "jajka" / "2" → "jajka" then "2"; "sól" / none → "sól" alone. | Quantity first, or an empty quantity placeholder. |
| BR-4 | A link is shown as the `hostname` of `new URL(link)` (no port, a non-Latin domain as the punycode that `URL` returns) without a leading `www.`, opens in a new tab, and has `rel="noopener noreferrer"`. If the stored text does not parse as a URL, it is shown as plain text, not as a link, and the page does not fail. The database check only guards the `http`/`https` prefix; full URL validation is zod in story 005 (AC-37) (AC-7, LR-34). | `https://www.example.com/zupa` → "example.com"; `http://localhost:3000/x` → "localhost"; `https://` → plain text "https://". | Full URL shown, the link opens in the same tab, or one bad link breaks the page. |
| BR-5 | A recipe with at least one tag shows the label "Source:" followed by all its tags; a recipe with no tags shows no label (AC-8, LR-16). | Tags "Lidl", "Kociołek" → "Source: Lidl Kociołek". | A tag is missing, or an empty "Source:" label is shown. |
| BR-6 | The hue of a tag is the old app's function, on the tag's stored name, case-sensitive: the 4 default tags have fixed hues (Kociołek 28, Ania 330, Lidl 212, inne 268); any other tag gets `h = (h * 31 + charCode) mod 360` over its UTF-16 code units, starting at 0 (LR-18). | "AB" → 281, "Zima" → 251, "zima" → 283. Full table under Tests. | The same tag differs in colour between recipes or after a reload. |
| BR-7 | Tag colours come from the hue with the old app's saturation and lightness, as opaque colours. Light theme: text `hsl(h 60% 28%)`, background `hsl(h 55% 50%)` at 16% over the card colour `#ffffff`. Dark theme: text `hsl(h 70% 74%)`, background `hsl(h 55% 50%)` at 16% over the card colour `#171f19`. Tags are always shown on the card. The contrast of text against background is at least 4.5:1 for every hue 0 to 359 in both themes (AC-30). | Lowest contrasts, computed on 2027-01-02: light 4.61:1 at hue 60, dark 5.39:1 at hue 240. | Text below 4.5:1 for any hue or theme. |
| BR-8 | The invented-data script refuses to run unless `new URL(DATABASE_URL).hostname` is exactly `localhost`, `127.0.0.1` or `[::1]`, `VERCEL_ENV` is not set and `NODE_ENV` is not `production`. It writes nothing when it refuses and exits with code 1. | `DATABASE_URL=postgres://u:p@localhost:5433/przepisy` → runs. Host `ep-x.eu-central-1.aws.neon.tech`, or `VERCEL_ENV=production` → refused. | Invented recipes appear in production. |
| BR-9 | Recipe data is read in one place only: `getCategoriesWithRecipes()` in `src/recipes/read.ts`. No page, component or action imports the database client. The access gate of ADR 0005 is added later as the first line of that function. | `src/app/page.tsx` imports `getCategoriesWithRecipes`, not `@/db/client`. | The gate added later misses a reader. Lint fails. |
| BR-10 | Playwright global setup refuses to touch the database unless `new URL(E2E_DATABASE_URL).hostname` is exactly `localhost`, `127.0.0.1` or `[::1]`, `VERCEL_ENV` is not set, and the database name (the URL path without the leading `/`) ends with `_e2e`. The check runs before the database is created, before migrations and before anything is deleted. When it refuses, global setup throws, nothing is written and no test runs. | `postgres://przepisy:przepisy@localhost:5433/przepisy_e2e` → runs. Database `przepisy` on `localhost` → refused. Host `ep-x.eu-central-1.aws.neon.tech` with database `przepisy_e2e`, or `VERCEL_ENV=preview` → refused. | E2E setup deletes the dev database or production data. |

## Data model

All tables are declared in `src/db/schema.ts`; row types come from `$inferSelect` (ADR 0001). IDs are `uuid` with default `gen_random_uuid()`. Text columns are `text`, no length limits. Every constraint and index is named.

| Table | Columns | Constraints and indexes |
|---|---|---|
| `categories` | `id`, `start_key text null`, `name text null`, `position integer not null` | `ck_categories_start_key_or_name`: exactly one of `start_key` and `name` is set. `ck_categories_start_key`: `start_key` is one of the 7 keys of BR-1. `ck_categories_name_not_blank`: `name` is null or `btrim(name) <> ''`. `uq_categories_start_key` on `start_key`. `uq_categories_position` on `position`. |
| `recipes` | `id`, `category_id uuid not null`, `name text not null`, `link text null`, `position integer not null`, `version integer not null default 1` | `fk_recipes_category` to `categories.id`, `on delete restrict`. `ck_recipes_name_not_blank`. `ck_recipes_link_http`: `link` is null or `link ~* '^https?://'`. `uq_recipes_category_position` on (`category_id`, `position`), which also serves as the index of the foreign key. `version` is not read in this story; story 005 raises it on every change (ADR 0002, AC-40). |
| `ingredients` | `id`, `recipe_id uuid not null`, `position integer not null`, `name text not null`, `quantity text null` | `fk_ingredients_recipe`, `on delete cascade`. `ck_ingredients_name_not_blank`. `ck_ingredients_quantity_not_blank`: null or not blank. `uq_ingredients_recipe_position` on (`recipe_id`, `position`). |
| `steps` | `id`, `recipe_id uuid not null`, `position integer not null`, `text text not null` | `fk_steps_recipe`, `on delete cascade`. `ck_steps_text_not_blank`. `uq_steps_recipe_position` on (`recipe_id`, `position`). |
| `tags` | `id`, `name text not null` | `ck_tags_name_not_blank`. `uq_tags_name_lower`: unique index on `lower(name)`, so "lidl" and "Lidl" cannot both exist (prepares AC-28). |
| `recipe_tags` | `recipe_id uuid not null`, `tag_id uuid not null`, `position integer not null` | Primary key `pk_recipe_tags` on (`recipe_id`, `tag_id`). `fk_recipe_tags_recipe`, `on delete cascade`. `fk_recipe_tags_tag`, `on delete restrict`. `uq_recipe_tags_recipe_position` on (`recipe_id`, `position`). `idx_recipe_tags_tag_id` on `tag_id`. |

Positions are whole numbers; gaps are allowed and only the order counts. A new item goes to `max(position) + 1` within its parent (stories 005 and 006).

Each ingredient, step and tag belongs to one recipe through its foreign key; a tag can exist without recipes.

```mermaid
erDiagram
    categories ||--o{ recipes : "holds"
    recipes ||--o{ ingredients : "lists"
    recipes ||--o{ steps : "has"
    recipes ||--o{ recipe_tags : "is tagged"
    tags ||--o{ recipe_tags : "labels"

    categories {
        uuid id PK
        text start_key UK "null for an owner category"
        text name "null for a start category"
        integer position UK
    }
    recipes {
        uuid id PK
        uuid category_id FK
        text name
        text link "null, http or https"
        integer position "unique per category"
        integer version "used from story 005"
    }
    ingredients {
        uuid id PK
        uuid recipe_id FK
        integer position "unique per recipe"
        text name
        text quantity "null"
    }
    steps {
        uuid id PK
        uuid recipe_id FK
        integer position "unique per recipe"
        text text
    }
    tags {
        uuid id PK
        text name "unique by lower(name)"
    }
    recipe_tags {
        uuid recipe_id PK, FK
        uuid tag_id PK, FK
        integer position "unique per recipe"
    }
```

The diagram was not rendered: the Mermaid CLI is not installed.

Migration: new and additive, two files in `src/db/migrations`:

1. `drizzle-kit generate`: creates the 6 tables.
2. `drizzle-kit generate --custom`: inserts the 7 start categories (BR-1) with `start_key` and `position` only. No Polish or English text in the migration. This runs in production too, because AC-1 is the first start of the real app.

No existing data, so no backfill. A person reads the generated SQL before it runs (`.claude/rules/database.md`).

## API

No HTTP API and no server action. The page calls one server-side function:

| Function | Who may call it | Input | Success | Errors |
|---|---|---|---|---|
| `getCategoriesWithRecipes()` in `src/recipes/read.ts` | Server components only. Today anyone who can open the app; the gate of ADR 0005 is added here later (BR-9). | None | `Category[]`: categories in order, each with `id`, `startKey` or `name`, and its recipes in order; each recipe with `id`, `name`, `link`, `tags` (`name`, in order), `ingredients` (`id`, `name`, `quantity`, in order), `steps` (`id`, `text`, in order). | The database error is thrown; the page's error state shows it (see Screens). |

How it works:

- `src/db/client.ts` exports `getDb()`, which creates the postgres.js connection and the Drizzle instance on first use and reuses them for the server process, from `parseDatabaseEnv(process.env)`. Nothing reads `DATABASE_URL` at import time, so `next build` succeeds without it (preview deployments have none, ADR 0004); there the page shows its error state at runtime. postgres.js gets `connect_timeout: 10` (seconds); queries use the driver defaults. The query logger is on when `NODE_ENV` is `development` (ADR 0001).
- `getCategoriesWithRecipes()` runs 5 queries (categories, recipes, ingredients, steps, recipe tags joined with tags), each ordered by parent and `position`, and passes the rows to `assembleCategories(rows)`.
- `assembleCategories` in `src/recipes/assemble-categories.ts` is a plain function with no database or framework imports. It groups rows under their parents and keeps the order of BR-2. The returned `Category[]` type is defined there; it uses only glossary terms.
- Lint: `no-restricted-imports` with `patterns` forbids `**/db/client`, `@/db/client`, `postgres` and `drizzle-orm` (with subpaths) in `src/**`, except in `src/db/**` and `src/recipes/read.ts`. Relative paths are caught by the `**/db/client` pattern.

Plain functions, each in `src/recipes/` with a unit test:

| Function | Rule |
|---|---|
| `shortLinkLabel(url)` | BR-4. Returns the host name without a leading `www.`, or `null` when `url` does not parse. |
| `tagHue(name)` | BR-6. |
| `tagColours(hue)` | BR-7. Returns `{ light: { text, background }, dark: { text, background } }` as `#rrggbb`. |
| `contrastRatio(a, b)` | WCAG 2 contrast ratio of two `#rrggbb` colours, used by the test of BR-7. |

## Screens

| Route | Actions | Loading, empty, error, no permission |
|---|---|---|
| `/` | Shows the heading "Recipes" (existing), then every category in order with its name as a heading, then its recipes. Each recipe is a `<details>` element: the `<summary>` shows only the recipe name. Opening it shows, in this order: "Source:" with the tags (BR-5), the link (BR-4), the list "Ingredients" (BR-3), the list "Steps" in an `<ol>`. A section with no content is left out. | Loading: `src/app/loading.tsx` shows "Loading recipes…". Empty category: "No recipes in this category." under its heading. Error: `src/app/error.tsx` (a client component) shows "The recipes could not be loaded." and a "Try again" button that calls `retry()`, which fetches and renders the page again. Not `reset()`, which renders again without fetching (Next.js 16.5.3, `error.md`, sections `retry` and `reset`). No permission: not in this story (ADR 0005 gate). |

- The page is rendered per request, never built statically (ADR 0005), so it calls `await connection()` from `next/server` before reading.
- The page is a server component that fetches; `CategoryList` and `RecipeItem` in `src/components/` only display (`.claude/rules/nextjs.md`). No client component is needed: `<details>` opens without JavaScript.
- A tag is a `<span>` with inline CSS custom properties `--tag-text-light`, `--tag-bg-light`, `--tag-text-dark`, `--tag-bg-dark` from `tagColours(tagHue(name))`. A global stylesheet picks the pair by `@media (prefers-color-scheme: dark)`. The recipe card background is `#ffffff` in light and `#171f19` in dark (BR-7).
- One column, no horizontal scrolling at 360 px width.
- New interface texts, in `messages/en.json` and `messages/pl.json`: `Recipes.source` "Source:", `Recipes.ingredients` "Ingredients", `Recipes.steps` "Steps", `Recipes.emptyCategory` "No recipes in this category.", `Recipes.loading` "Loading recipes…", `Recipes.loadError` "The recipes could not be loaded.", `Recipes.retry` "Try again", and `startCategory.pasta`, `.soups`, `.meat`, `.vegetarian`, `.salads`, `.sweets`, `.other` with the English and Polish names of AC-1. The Polish texts of the old app are in `legacy-rules.md` ("Skąd:" for "Source:").

## Invented data

`npm run db:seed` runs `node scripts/seed-dev.ts` (Node 24 strips types; imports are relative with the `.ts` extension, so `tsconfig.json` gets `allowImportingTsExtensions`). It loads `.env` like `drizzle.config.ts` does.

- First it checks BR-8 with `assertSeedAllowed(env)` from `scripts/seed-guard.ts`, a plain function with a unit test in `scripts/seed-guard.test.ts`. The same file exports `assertE2eResetAllowed(env)` for BR-10; both share one host check. `vitest.config.ts` adds `scripts/**/*.test.ts` to `include`, so `npm test` runs it.
- If `recipes` has any row, it writes nothing, says so and exits with code 0, unless it is called with `--reset`, which first deletes all recipes, tags and owner categories (never start categories).
- It inserts invented recipes only, in one transaction, into start categories, at least: one recipe with ingredients with and without a quantity, steps, a link on `example.com`, and the tags "Lidl" and "Zima"; one recipe with only a name; three recipes in one category. Names, ingredients and steps are invented (`AGENTS.md`). Nothing comes from `legacy/`.
- The insert helpers live in `scripts/dev-data/insert.ts` and are shared with the E2E helper. `src/` does not import them.

## Flow

Not drawn: one request, one server component, one database, no second system.

## Edge cases

| Case | Expected behaviour |
|---|---|
| Database unavailable, no connection within 10 s, or no `DATABASE_URL` | `getCategoriesWithRecipes()` throws; the error state shows "The recipes could not be loaded." with "Try again". No partial list. |
| Neon wakes from scale to zero | The first request waits for the connection; the loading state is shown meanwhile. |
| Category with no recipes | Shown with "No recipes in this category." (LR-23 without filters). |
| Recipe with only a name | The `<details>` opens to no sections. |
| Two ingredients with the same name | Both shown, in position order; React keys use the ingredient `id`. |
| Tag name with non-Latin characters or emoji | Hue per BR-6 over UTF-16 code units ("Tort 🍰" → 183). |
| Very long recipe name, tag or link host | Wraps; no horizontal scrolling. |
| Two people edit the same record | Not in this story: nothing is edited (story 005, AC-40). A change made elsewhere is visible after a reload (AC-45). |
| Seed run against a remote database | Refused by BR-8, nothing written, exit code 1. |

## Tests

Test names start with the criterion or rule ID, for example `AC-6: shows the ingredient name before its quantity`. All data is invented.

E2E setup: Playwright runs against its own database `przepisy_e2e` (from `E2E_DATABASE_URL`, default `postgres://przepisy:przepisy@localhost:5433/przepisy_e2e`). Global setup first checks BR-10 with `assertE2eResetAllowed(env)`, then creates the database if missing, runs the migrations and deletes all recipes, tags and owner categories. The web server runs on port 3100 with that `DATABASE_URL`, so it never reuses a local dev server on the dev database. `playwright.config.ts` changes `baseURL` to `http://localhost:3100`, and `e2e/home.spec.ts` takes the cookie URL from `baseURL` instead of the hardcoded port. `ClientCheck` and its two tests stay. Each test creates its own owner categories through `e2e/support/db.ts` and puts its recipes only there, never into start categories. Every category name a test creates ends with a `<uid>` made from `testInfo.testId` and `testInfo.retry`, so parallel tests and retries never share a name (the AC-1 owner category is "Zima <uid>"). The helper takes the next category position inside a transaction that locks `categories`, so parallel tests don't collide. Tags are get-or-create: the helper inserts with `on conflict` on `uq_tags_name_lower` and reuses the existing row, because tag names such as "Lidl" and "Zima" are shared across tests. Tests locate tags inside their own recipe, never across the page.

| Criterion or rule | Level (unit, integration, e2e) | What it proves |
|---|---|---|
| AC-1, BR-1 | e2e | With the locale cookie `en`, the first 7 category headings are "Pasta", "Soups", "Meat", "Vegetarian", "Salads", "Sweets", "Other" in this order, each showing "No recipes in this category."; with `pl`, the same 7 in Polish as in AC-1. An owner category named "Zima <uid>" shows that name unchanged in both. |
| AC-1 | unit | `en.json` and `pl.json` both have the 7 `startCategory` keys (existing catalog test covers missing keys). |
| AC-2, LR-25, BR-2 | unit | `assembleCategories` returns "Alfa", "Beta", "Gamma" for positions 0, 1, 2 given rows in a shuffled order. It also returns "Gamma", "Alfa", "Beta" for positions 0, 1, 2, so sorting by name fails the test. The same non-alphabetical check runs for categories, ingredients, steps and recipe tags. |
| AC-2, LR-25 | e2e | A category with "Alfa", "Beta", "Gamma" added in that order, and another with "Gamma", "Alfa", "Beta" added in that order, show in insertion order after `page.reload()`. Two categories "B-<uid>" then "A-<uid>" show in that order. |
| AC-6, BR-3 | e2e | In the opened recipe the first ingredient item shows "jajka" before "2", the second shows "sól" and nothing else; the steps list has two items, "Pokrój" then "Gotuj". |
| AC-7, BR-4 | unit | `shortLinkLabel("https://www.example.com/zupa")` is "example.com"; `http://blog.example.org/a?b=1` gives "blog.example.org"; `HTTPS://WWW.Example.com` gives "example.com"; `http://localhost:3000/x` gives "localhost"; `https://` returns null, and the item shows plain text. |
| AC-7 | e2e | The link named "example.com" has `href` `https://www.example.com/zupa`, `target="_blank"` and `rel` containing `noopener`. |
| AC-7, BR-4 | integration (Playwright global setup database, no browser) | Inserting a recipe with link `notatka` through the helper fails on `ck_recipes_link_http`. |
| AC-8, LR-16, BR-5 | e2e | A recipe with tags "Lidl" and "Kociołek" shows "Source:" followed by both; a recipe without tags shows no "Source:". |
| LR-16 | e2e | A recipe with three tags shows all three in position order. |
| AC-30, LR-18, BR-6 | unit | `tagHue` returns the hues in the table below. |
| AC-30, BR-7 | unit | For every hue 0 to 359, `contrastRatio` of text and background is at least 4.5 in both themes of `tagColours`. |
| AC-30 | e2e | The tag "Zima" on two different recipes has the same computed `color` and `background-color`, also after a reload; with `colorScheme: "light"` and `"dark"` the contrast computed from those values is at least 4.5. |
| BR-8 | unit | `assertSeedAllowed` accepts `localhost`, `127.0.0.1`, `[::1]`; refuses a Neon host, `VERCEL_ENV=production`, `VERCEL_ENV=preview`, `NODE_ENV=production`, and a missing `DATABASE_URL`. |
| BR-10 | unit | `assertE2eResetAllowed` accepts `localhost`, `127.0.0.1` and `[::1]` with the database `przepisy_e2e`. It refuses the database `przepisy` on `localhost`, a Neon host with `przepisy_e2e`, `VERCEL_ENV=production`, `VERCEL_ENV=preview`, and a missing `E2E_DATABASE_URL`. |
| BR-9 | unit | `src/lint/db-imports.test.ts` runs ESLint's `ESLint.lintText` with the project config on code that imports `@/db/client`, `../../db/client` and `drizzle-orm` with `filePath` `src/app/x.tsx`, and expects a `no-restricted-imports` error for each; the same code with `filePath` `src/recipes/read.ts` has none. |
| Error state (Screens, Edge cases) | manual | With `npm run dev` and the local database: (1) open `/` and see the recipes; (2) `docker compose stop`; (3) reload the page with the locale cookie `en`: "The recipes could not be loaded." and "Try again" are shown; (4) switch the cookie to `pl` and reload: the same two texts in Polish; (5) `docker compose start` and wait until the database is healthy; (6) click "Try again" (or its Polish label): the recipes are shown without a page reload. The person who checks writes the result in the pull request. |

Not checked in this story, part of AC-30: the same colour **in the tag filter**. The tag filter arrives in story 004, and its test is written there.

Expected hues for BR-6. They were computed on 2027-01-02 by running the old app's `hue()` (`legacy/Moje przepisy.html:152`, with the fixed hues of `html:98`) in Node, not with the new code:

| Tag | Hue |
|---|---|
| `Kociołek` | 28 |
| `Ania` | 330 |
| `Lidl` | 212 |
| `inne` | 268 |
| `AB` | 281 |
| `a` | 97 |
| `Zima` | 251 |
| `zima` | 283 |
| `lidl` | 181 |
| `Inne` | 124 |
| `Babcia Ela` | 298 |
| `Żółw` | 13 |
| `Tort 🍰` | 183 |

## Release

- This story does not deploy to production. ADR 0004 says no page works in production without the gate, and the gate (#9), `vercel.json`, the migrate build step and the CI `deploy` job don't exist yet. The story is done when it is merged to `main` with CI green.
- When production deploys start (a later spec), the migrations of this story run in the Vercel build before `next build` as ADR 0004 describes. CI's `migrate` job checks them on a clean PostgreSQL now.
- CI: the `e2e` job gets a `postgres:17-alpine` service and `E2E_DATABASE_URL`; `package.json` gets `db:seed`. The seed script is never called in CI or in the Vercel build.
- Rollback: revert the commit. The migrations are additive; the previous code does not read the new tables.
- Watch after the first production deploy: the 7 start categories exist once (`select start_key, position from categories order by position`).
