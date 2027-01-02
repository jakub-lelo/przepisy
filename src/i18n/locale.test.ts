import { expect, test } from "vitest";
import { resolveLocale } from "./locale";

test("#4: takes English from the locale cookie", () => {
  expect(resolveLocale("en")).toBe("en");
});

test("#4: takes Polish from the locale cookie", () => {
  expect(resolveLocale("pl")).toBe("pl");
});

test.each([undefined, "", "de", "EN", "en-US", " pl"])(
  "#4: falls back to Polish for cookie value %j",
  (value) => {
    expect(resolveLocale(value)).toBe("pl");
  },
);
