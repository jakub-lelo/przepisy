// Runs every case several times in a throwaway copy of this kit and reports pass rates.
// Usage: node evals/run.mjs [--case <id>] [--runs 3] [--model opus] [--budget 2]
// This calls the real model and uses your Claude plan or API credit.
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { grade } from "./grade.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const kit = join(here, "..");
const { values: options } = parseArgs({
  options: {
    case: { type: "string" },
    runs: { type: "string", default: "3" },
    model: { type: "string", default: "opus" },
    budget: { type: "string", default: "2" },
  },
});

const cases = readdirSync(join(here, "cases"))
  .filter((file) => file.endsWith(".json"))
  .map((file) => JSON.parse(readFileSync(join(here, "cases", file), "utf8")))
  .filter((item) => !options.case || item.id === options.case);
if (cases.length === 0) throw new Error(`No case found for "${options.case}"`);

const runs = Number(options.runs);
const report = { date: new Date().toISOString(), model: options.model, runs, cases: [] };

for (const item of cases) {
  const results = Array.from({ length: runs }, () => runCase(item));
  const passed = results.filter((result) => result.passed).length;
  report.cases.push({ id: item.id, passed, runs, results });
  console.log(`${item.id}: ${passed}/${runs}`);
  for (const result of results) {
    if (result.error) console.log(`  error: ${result.error}`);
    for (const check of result.checks) if (!check.passed) console.log(`  failed: ${check.name}`);
  }
}

mkdirSync(join(here, "results"), { recursive: true });
const reportFile = join(here, "results", `${report.date.replaceAll(":", "-")}.json`);
writeFileSync(reportFile, JSON.stringify(report, null, 2));
console.log(`Report: ${reportFile}`);
process.exitCode = report.cases.every((item) => item.passed === item.runs) ? 0 : 1;

function runCase(item) {
  const root = mkdtempSync(join(tmpdir(), "eval-"));
  try {
    for (const path of [".claude", "AGENTS.md", "CLAUDE.md", "docs"]) {
      cpSync(join(kit, path), join(root, path), { recursive: true });
    }
    for (const [path, content] of Object.entries(item.files ?? {})) {
      mkdirSync(dirname(join(root, path)), { recursive: true });
      writeFileSync(join(root, path), content);
    }
    execFileSync("git", ["init", "-q"], { cwd: root });

    const claude = spawnSync(
      "claude",
      ["-p", item.prompt, "--model", options.model, "--permission-mode", "acceptEdits", "--max-budget-usd", options.budget, "--output-format", "json"],
      { cwd: root, encoding: "utf8", timeout: 15 * 60 * 1000 },
    );
    if (claude.error || claude.status !== 0) {
      const error = claude.error?.message ?? `${claude.stderr}${claude.stdout}`.slice(-400);
      return { passed: false, error, checks: [] };
    }
    const checks = grade(root, item.checks);
    return { passed: checks.every((check) => check.passed), checks };
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}
