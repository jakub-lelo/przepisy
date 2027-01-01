// PreToolUse: blocks edits to committed migrations and to generated files.
// Exit 2 blocks the call and sends stderr back to Claude as the reason.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { isAbsolute, relative, resolve, sep } from "node:path";

const MIGRATION = /(^|\/)migrations\/.+\.(sql|ts|js|json)$/;
const GENERATED = /(^|\/)(generated|__generated__)\/|\.generated\.[jt]sx?$/;

const input = JSON.parse(readFileSync(0, "utf8"));
const filePath = input.tool_input?.file_path;
if (!filePath) process.exit(0);

const root = process.env.CLAUDE_PROJECT_DIR ?? input.cwd ?? process.cwd();
const absolute = isAbsolute(filePath) ? filePath : resolve(input.cwd ?? root, filePath);
const path = relative(root, absolute).split(sep).join("/");

if (GENERATED.test(path)) {
  block(`${path} is generated. Change its source and run the generator.`);
}

if (MIGRATION.test(path) && isCommitted(path)) {
  block(`${path} is already committed and may have run on a database. Add a new migration instead.`);
}

function isCommitted(file) {
  const result = spawnSync("git", ["cat-file", "-e", `HEAD:./${file}`], { cwd: root });
  return result.status === 0;
}

function block(reason) {
  process.stderr.write(reason);
  process.exit(2);
}
