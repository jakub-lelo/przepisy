import { expect, test } from "vitest";
import { parseDatabaseEnv } from "./env";

test("#4: accepts a postgres connection string", () => {
  const url = "postgres://user:pass@localhost:5433/db";
  expect(parseDatabaseEnv({ DATABASE_URL: url })).toEqual({ DATABASE_URL: url });
});

test.each([undefined, "", "not a url", "mysql://user:pass@localhost/db"])(
  "#4: refuses DATABASE_URL %j",
  (value) => {
    expect(() => parseDatabaseEnv({ DATABASE_URL: value })).toThrow();
  },
);
