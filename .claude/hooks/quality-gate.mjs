// Stop: Claude can't end its turn while changed TypeScript fails typecheck or lint.
// Tests stay out of this gate on purpose: in TDD a red test is a valid place to stop and ask.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const CHECKS = ["typecheck", "lint"]; // cheapest useful feedback first
const MAX_OUTPUT = 4000;

const event = JSON.parse(readFileSync(0, "utf8"));
const root = process.env.CLAUDE_PROJECT_DIR ?? event.cwd;

const brokenCheck = isInstalled() && hasChangedTypeScript() ? findBrokenCheck() : undefined;
if (brokenCheck) {
  const reason = `Fix this before you finish: npm run ${brokenCheck.name}\n${brokenCheck.output}`;
  console.log(JSON.stringify({ decision: "block", reason }));
}

function isInstalled() {
  return ["package.json", "node_modules"].every((name) => existsSync(resolve(root, name)));
}

function hasChangedTypeScript() {
  const { stdout } = run("git", "status", "--porcelain", "-uall", "--", "*.ts", "*.tsx");
  return Boolean(stdout?.trim());
}

// Stops at the first broken check: type errors usually cause the lint errors that follow.
function findBrokenCheck() {
  const { scripts = {} } = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8"));
  for (const name of CHECKS.filter((check) => check in scripts)) {
    const { status, stdout, stderr } = run("npm", "run", "--silent", name);
    if (status !== 0) return { name, output: `${stdout}\n${stderr}`.trim().slice(-MAX_OUTPUT) };
  }
}

function run(command, ...args) {
  return spawnSync(command, args, { cwd: root, encoding: "utf8" });
}
