// Pure grading: compares the files an agent left behind with the expectations of a case.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

export function grade(root, checks) {
  return checks.map((check) => ({ name: check.name, passed: passes(root, check) }));
}

function passes(root, check) {
  const files = listFiles(root).filter((file) => new RegExp(check.files).test(file));
  if (check.type === "absent") return files.length === 0;
  if (check.type === "exists") return files.length > 0;

  const contents = files.map((file) => readFileSync(join(root, file), "utf8"));
  const pattern = new RegExp(check.pattern, "im");
  if (check.type === "matches") return contents.some((content) => pattern.test(content));
  if (check.type === "not-matches") return contents.length > 0 && !contents.some((content) => pattern.test(content));
  throw new Error(`Unknown check type: ${check.type}`);
}

function listFiles(root, dir = "") {
  if (!existsSync(join(root, dir))) return [];
  return readdirSync(join(root, dir), { withFileTypes: true }).flatMap((entry) => {
    if ([".git", ".claude", "node_modules"].includes(entry.name)) return [];
    const path = dir ? `${dir}/${entry.name}` : entry.name;
    return entry.isDirectory() ? listFiles(root, path) : [path];
  });
}
