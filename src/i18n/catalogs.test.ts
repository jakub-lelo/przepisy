import { expect, test } from "vitest";
import en from "../../messages/en.json";
import pl from "../../messages/pl.json";
import { findCatalogProblems } from "./catalog-check";

test("ADR-0003: pl.json has every key of en.json and full Polish plurals", () => {
  expect(findCatalogProblems(en, pl)).toEqual([]);
});

test("ADR-0003: every message in en.json is valid ICU", () => {
  expect(findCatalogProblems(en, en).filter((p) => p.problem === "invalid ICU message")).toEqual([]);
});
