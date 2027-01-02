import {
  type MessageFormatElement,
  isPluralElement,
  isSelectElement,
  isTagElement,
  parse,
} from "@formatjs/icu-messageformat-parser";

export type Catalog = { [key: string]: string | Catalog };

export type CatalogProblem = { key: string; problem: string };

// CLDR plural categories of Polish. English needs only one and other.
const POLISH_PLURAL_FORMS = ["one", "few", "many", "other"];

export function findCatalogProblems(source: Catalog, target: Catalog, prefix = ""): CatalogProblem[] {
  const problems: CatalogProblem[] = [];

  for (const [name, sourceValue] of Object.entries(source)) {
    const key = prefix + name;
    const targetValue = target[name];
    if (targetValue === undefined) {
      problems.push({ key, problem: "missing translation" });
    } else if (typeof sourceValue !== "string") {
      if (typeof targetValue === "string") {
        problems.push({ key, problem: "must be a group of messages, not a text" });
      } else {
        problems.push(...findCatalogProblems(sourceValue, targetValue, `${key}.`));
      }
    } else if (typeof targetValue !== "string") {
      problems.push({ key, problem: "must be a text, not a group of messages" });
    } else {
      problems.push(...checkMessage(key, targetValue));
    }
  }

  for (const name of Object.keys(target)) {
    if (!(name in source)) problems.push({ key: prefix + name, problem: "not in the source catalog" });
  }

  return problems;
}

function checkMessage(key: string, message: string): CatalogProblem[] {
  let elements: MessageFormatElement[];
  try {
    elements = parse(message);
  } catch {
    return [{ key, problem: "invalid ICU message" }];
  }
  return findIncompletePlurals(elements).map((missing) => ({
    key,
    problem: `plural lacks ${missing.join(", ")}`,
  }));
}

function findIncompletePlurals(elements: MessageFormatElement[]): string[][] {
  const result: string[][] = [];
  for (const element of elements) {
    if (isPluralElement(element) && element.pluralType === "cardinal") {
      const missing = POLISH_PLURAL_FORMS.filter((form) => !(form in element.options));
      if (missing.length > 0) result.push(missing);
    }
    if (isPluralElement(element) || isSelectElement(element)) {
      for (const option of Object.values(element.options)) result.push(...findIncompletePlurals(option.value));
    }
    if (isTagElement(element)) result.push(...findIncompletePlurals(element.children));
  }
  return result;
}
