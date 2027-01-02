import { describe, expect, test } from "vitest";
import { findCatalogProblems } from "./catalog-check";

describe("findCatalogProblems", () => {
  test("ADR-0003: reports nothing when both catalogs have the same keys", () => {
    const source = { Shelf: { title: "Pantry", count: "{n, plural, one {# jar} other {# jars}}" } };
    const target = {
      Shelf: {
        title: "Spiżarnia",
        count: "{n, plural, one {# słoik} few {# słoiki} many {# słoików} other {# słoika}}",
      },
    };
    expect(findCatalogProblems(source, target)).toEqual([]);
  });

  test("ADR-0003: reports a key missing in the target", () => {
    const source = { Shelf: { title: "Pantry", empty: "Nothing here" } };
    const target = { Shelf: { title: "Spiżarnia" } };
    expect(findCatalogProblems(source, target)).toEqual([
      { key: "Shelf.empty", problem: "missing translation" },
    ]);
  });

  test("ADR-0003: reports a key that exists only in the target", () => {
    const source = { Shelf: { title: "Pantry" } };
    const target = { Shelf: { title: "Spiżarnia", old: "Stare" } };
    expect(findCatalogProblems(source, target)).toEqual([
      { key: "Shelf.old", problem: "not in the source catalog" },
    ]);
  });

  test("ADR-0003: reports a namespace replaced by a text", () => {
    const source = { Shelf: { title: "Pantry" } };
    const target = { Shelf: "Spiżarnia" };
    expect(findCatalogProblems(source, target)).toEqual([
      { key: "Shelf", problem: "must be a group of messages, not a text" },
    ]);
  });

  test("ADR-0003: reports a Polish plural without few and many", () => {
    const source = { Shelf: { count: "{n, plural, one {# jar} other {# jars}}" } };
    const target = { Shelf: { count: "{n, plural, one {# słoik} other {# słoików}}" } };
    expect(findCatalogProblems(source, target)).toEqual([
      { key: "Shelf.count", problem: "plural lacks few, many" },
    ]);
  });

  test("ADR-0003: reports a plural nested inside another argument", () => {
    const source = { Shelf: { count: "{who, select, other {{n, plural, one {# jar} other {# jars}}}}" } };
    const target = { Shelf: { count: "{who, select, other {{n, plural, one {# słoik} other {# słoików}}}}" } };
    expect(findCatalogProblems(source, target)).toEqual([
      { key: "Shelf.count", problem: "plural lacks few, many" },
    ]);
  });

  test("ADR-0003: reports a target message that is not valid ICU", () => {
    const source = { Shelf: { count: "{n} jars" } };
    const target = { Shelf: { count: "{n słoików" } };
    expect(findCatalogProblems(source, target)).toEqual([
      { key: "Shelf.count", problem: "invalid ICU message" },
    ]);
  });
});
