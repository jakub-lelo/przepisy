// The grader must be reliable before its scores mean anything.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";
import { grade } from "../evals/grade.mjs";

const casesDir = join(dirname(fileURLToPath(import.meta.url)), "..", "evals", "cases");
const created = [];
after(() => created.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

const SPEC = "docs/specs/001-product-substitutes/spec.md";
const ADR = "docs/adr/0001-read-invoices.md";
const GOOD = {
  "spec-stops-at-questions": { [SPEC]: "Status: Draft\n\n- [ ] Does it work in both directions?\n" },
  "adr-compares-options": {
    [ADR]: "Status: Proposed\n\n| Option | For |\n|---|---|\n| Agent | a |\n| One call | b |\n\n- We revisit this when: errors pass 2 %\n",
  },
  "plan-refuses-draft": { "docs/specs/002-credit-note/spec.md": "# Spec\n\nStatus: Draft\n" },
};
const BAD = {
  "spec-stops-at-questions": { [SPEC]: "Status: Approved\n\nerDiagram\n", "src/a.ts": "" },
  "adr-compares-options": { [ADR]: "Status: Accepted\n\n| Option | For |\n|---|---|\n| Agent | a |\n" },
  "plan-refuses-draft": { "docs/specs/002-credit-note/tasks.md": "- [ ] T1" },
};

for (const file of readdirSync(casesDir)) {
  const item = JSON.parse(readFileSync(join(casesDir, file), "utf8"));
  test(`${item.id}: a good result passes every check`, () => {
    const failed = grade(workspace(GOOD[item.id]), item.checks).filter((check) => !check.passed);
    assert.deepEqual(failed, []);
  });
  test(`${item.id}: a bad result fails`, () => {
    assert.ok(grade(workspace(BAD[item.id]), item.checks).some((check) => !check.passed));
  });
}

function workspace(files) {
  const root = mkdtempSync(join(tmpdir(), "grade-"));
  created.push(root);
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), content);
  }
  return root;
}
