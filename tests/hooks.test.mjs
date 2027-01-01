// Deterministic tests for the hooks. Run: node --test "tests/*.test.mjs"
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, beforeEach, test } from "node:test";
import { fileURLToPath } from "node:url";

const hooks = join(dirname(fileURLToPath(import.meta.url)), "..", ".claude", "hooks");
const created = [];
let root;

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "hooks-"));
  created.push(root);
  git("init", "-q");
  write("src/db/migrations/0001_init.sql", "create table product (id uuid);");
  git("add", ".");
  git("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-qm", "init");
});

after(() => created.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

test("protect-files blocks a committed migration", () => {
  const result = runHook("protect-files.mjs", edit("src/db/migrations/0001_init.sql"));
  assert.equal(result.status, 2);
  assert.match(result.stderr, /Add a new migration/);
});

test("protect-files allows a new migration", () => {
  write("src/db/migrations/0002_new.sql", "");
  assert.equal(runHook("protect-files.mjs", edit("src/db/migrations/0002_new.sql")).status, 0);
});

test("protect-files blocks generated files", () => {
  assert.equal(runHook("protect-files.mjs", edit("src/api/client.generated.ts")).status, 2);
});

test("protect-files allows normal source files", () => {
  assert.equal(runHook("protect-files.mjs", edit("src/app/page.tsx")).status, 0);
});

test("quality-gate passes without a Node project", () => {
  assert.equal(gateDecision(), undefined);
});

test("quality-gate blocks when typecheck fails on changed source", () => {
  project({ typecheck: "echo TS2322 && exit 1", lint: "exit 0" });
  write("src/a.ts", "export const a = 1;");
  const decision = gateDecision();
  assert.equal(decision.decision, "block");
  assert.match(decision.reason, /typecheck[\s\S]*TS2322/);
});

test("quality-gate blocks when only lint fails", () => {
  project({ typecheck: "exit 0", lint: "echo no-unused-vars && exit 1" });
  write("src/a.ts", "export const a = 1;");
  assert.match(gateDecision().reason, /lint[\s\S]*no-unused-vars/);
});

test("quality-gate passes when all checks pass", () => {
  project({ typecheck: "exit 0", lint: "exit 0" });
  write("src/a.ts", "export const a = 1;");
  assert.equal(gateDecision(), undefined);
});

test("quality-gate skips checks when no TypeScript changed", () => {
  project({ typecheck: "exit 1" });
  assert.equal(gateDecision(), undefined);
});

function gateDecision() {
  const result = runHook("quality-gate.mjs", {});
  assert.equal(result.status, 0, result.stderr);
  return result.stdout ? JSON.parse(result.stdout) : undefined;
}

function project(scripts) {
  write("package.json", JSON.stringify({ name: "fixture", scripts }));
  mkdirSync(join(root, "node_modules"));
}

function edit(path) {
  return { tool_name: "Edit", tool_input: { file_path: join(root, path) } };
}

function runHook(name, input) {
  return spawnSync("node", [join(hooks, name)], {
    input: JSON.stringify({ cwd: root, ...input }),
    env: { ...process.env, CLAUDE_PROJECT_DIR: root },
    encoding: "utf8",
  });
}

function write(path, content) {
  const file = join(root, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
}

function git(...args) {
  execFileSync("git", args, { cwd: root });
}
