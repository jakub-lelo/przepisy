# 0001. The app reaches PostgreSQL through Drizzle ORM, with migrations as generated SQL files

Status: Accepted
Date: 2027-01-02
Decided by: Jakub Lelo

## Context

The new app is Next.js on PostgreSQL. Every feature in `docs/specs/` reads or writes recipes, so the way code talks to the database shows up in almost every file that touches data, and in every migration. Changing it later means rewriting every query and re-creating the migration history.

Constraints:

- The SQL that runs must be easy to see, so that a slow or wrong query can be found and reviewed.
- Migrations must be plain SQL files that a person can read and review in a commit.
- TypeScript types for rows must come from the schema, not be written by hand (the same idea as `z.infer` for input in `AGENTS.md`).
- The app must run on free hosting. The likely target is Vercel Hobby for Next.js plus Neon Free for PostgreSQL: 1 GB storage and 100 CU-hours per project per month, scale to zero after 5 minutes idle ([Neon plans](https://neon.com/docs/introduction/plans.md), [Neon free plan FAQ](https://neon.com/faqs/free-plan-limits-and-quotas)). Hosting has no ADR yet.

If we decide nothing, the first spec that stores data picks a tool by accident.

## What matters here

1. **SQL stays visible.** Queries and migrations can be read and reviewed as SQL, also when an agent wrote them.
2. **Types follow the schema.** One source of truth for tables; a schema change breaks the build where code is out of date.
3. **Cost to reverse.** Query code spreads through the app; the choice should not lock us in more than needed.

Free hosting does not separate the options: all three run as plain Node.js code over TCP with a Neon pooled connection string, with no native binary.

## Options

Versions checked on npm on 2027-01-02.

| Option | For | Against | Cost to reverse |
|---|---|---|---|
| **Drizzle ORM** (`drizzle-orm` 0.45.4 stable, 1.0.0-rc.6) with `drizzle-kit` 0.31.11 | Tables are declared in TypeScript; row types are inferred from them. `drizzle-kit generate` writes a numbered `.sql` file per change that is reviewed and committed, `drizzle-kit migrate` applies it ([migrations docs](https://orm.drizzle.team/docs/migrations)). The query builder mirrors SQL (`select().from().where().innerJoin()`), `.toSQL()` and the logger print the SQL, and the `sql` template tag allows raw SQL with types where the builder is awkward. Works with `postgres` (postgres.js) or `pg`. | 1.0 is still a release candidate; the stable line is 0.x and 1.0 changes the migration folder format and some APIs ([v0 to v1 changes](https://orm.drizzle.team/docs/v0-v1-changes)). You write TypeScript that looks like SQL, not SQL itself, and generated migrations still need a careful review. | Medium. Migrations are plain SQL and stay valid without Drizzle. Queries must be rewritten. |
| **Prisma ORM 8** (`prisma` 8.0.2) | Mature migration tool: `prisma migrate dev` writes `.sql` files. Strong generated types from `schema.prisma`. No Rust engine since Prisma 7 ([Prisma 7](https://www.prisma.io/blog/announcing-prisma-orm-7-0-0)). | The query API is Prisma's own, far from SQL, and version 8 just replaced it with a new builder (`db.orm.public.User.where(...).all()`) ([Prisma 8](https://www.prisma.io/blog/prisma-orm-8), [changelog 2026-12-25](https://www.prisma.io/changelog/2026-12-25)), so guides and examples are split between two APIs. Schema in a separate DSL, not SQL or TypeScript. Needs Node.js 22.18+ and TypeScript 5.9+. SQL is visible only in migrations and logs. | High. Both the schema DSL and the query API are Prisma-only. Migrations are SQL and survive. |
| **Plain SQL**: `postgres` (postgres.js 4.4.0) for queries, hand-written migrations with `node-pg-migrate` 9.0.1 or `dbmate` 2.39.0, types from `@pgtyped/cli` 2.6.0 | Full control: every query and migration is SQL written by hand. pgTyped checks each query in a `.sql` file against a running database and generates parameter and result types ([pgTyped](https://pgtyped.dev/)). No ORM to outgrow. | Types need a running database during codegen and in CI, an extra step for every query change. Dynamic queries (filters, search in spec 004) are string assembly or need a query builder anyway. Three small tools to wire and keep in step instead of one. Each migration is written by hand, including mistakes. | Low for the database, but the glue code is ours to maintain. |

Also considered: Kysely 0.29.10 with `kysely-codegen` 0.20.0 (SQL-shaped builder, types from a live database). It is close to Drizzle but has no migration generator, so it adds the plain-SQL option's codegen step without giving plain SQL.

MikroORM, a data mapper with tracked entities, suits a large domain with many modules. For a few tables it adds more concepts than it saves, and the SQL is less visible.

## Decision

We use **Drizzle ORM** with `drizzle-kit`, on the postgres.js driver.

- The schema lives in `src/db/schema.ts`; row types come from `typeof table.$inferSelect` and `$inferInsert`, never written by hand.
- Every schema change is a `drizzle-kit generate` SQL file in `src/db/migrations` (the `out` option of `drizzle-kit`). The `protect-files` hook guards only folders named `migrations`, so the default folder would be unprotected. A person reads the SQL before approving the commit; a generated file may be edited by hand when the SQL is wrong (for example a rename that was generated as drop plus add).
- Queries use the query builder. Complex reporting queries may use the `sql` tag. Development runs with the query logger on, so the SQL of each request is visible.
- Database access stays out of business-rule functions, as `AGENTS.md` requires.
- Start on the stable 0.x line and move to 1.0 when it leaves release candidate.

What settled it: Drizzle is the only option that meets all the constraints without extra tooling. The SQL is visible in both migrations and queries, and the types come from the schema at compile time without a running database. Prisma hides the queries; plain SQL needs a live database for every type change.

## Consequences

- Easier: one tool for schema, migrations and types; migrations are reviewable SQL in every commit; the same TypeScript schema can feed `drizzle-zod` when a form maps straight to a table.
- Easier: leaving Drizzle later keeps the SQL migration history intact.
- Harder: a person must review the generated SQL and catch its mistakes, especially renames and data changes, which `drizzle-kit` cannot infer.
- Harder: the 0.x to 1.0 upgrade is a planned piece of work with changed migration metadata.
- We revisit this when: Drizzle 1.0 is stable (upgrade or reconsider), a needed query cannot be expressed cleanly with the builder or the `sql` tag, or the hosting choice needs a driver Drizzle does not support.
