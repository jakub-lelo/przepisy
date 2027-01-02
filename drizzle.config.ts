import { existsSync } from "node:fs";
import { defineConfig } from "drizzle-kit";
import { parseDatabaseEnv } from "./src/db/env";

if (existsSync(".env")) process.loadEnvFile(".env");

const { DATABASE_URL } = parseDatabaseEnv(process.env);

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./src/db/migrations",
  dbCredentials: { url: DATABASE_URL },
  strict: true,
  verbose: true,
});
