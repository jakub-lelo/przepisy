---
name: review-against-spec
description: Review the current branch against its spec in a fresh context, before a pull request.
argument-hint: "[spec folder] [base branch, default main]"
arguments: [spec, base]
context: fork
agent: code-reviewer
background: false
disable-model-invocation: true
---

Review the current branch against `docs/specs/$spec`. The base branch is `$base`, or `main` if that is empty.

1. Read `spec.md`, `story.md`, `tasks.md`, the linked ADRs and `AGENTS.md`.
2. Read the changes: `git diff <base>...HEAD` plus uncommitted and untracked files.
3. Run typecheck, lint and the unit tests once. A red check is the first finding.
4. For each acceptance criterion and business rule, find the code and the test that would fail without it.
5. Look for correctness errors, missing permission checks, unvalidated input, personal data in logs, queries inside loops, and migrations that break the version still running.
6. Look for changes the spec doesn't ask for.

Answer in this form:

| Criterion | Code | Test | Result |
|---|---|---|---|

Then the findings, most serious first: `file:line`, what triggers it, what goes wrong, suggested fix. Use two levels: **must fix** and **should fix**.

End with `APPROVE` or `CHANGES NEEDED`, the commands you ran with their results, and what you couldn't check. No findings is a valid result.
