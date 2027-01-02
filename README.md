# Agent workflow kit: from need to production

A custom set of instructions, skills, subagents, hooks and evals for Claude Code. The agent writes, a person decides at three points: the specification, the architecture decision (ADR) and the commit.

## Flow

| Step | Command | Result |
|---|---|---|
| 0. Old system (when migrating) | `/analyze-legacy <path>` | list of business rules and tests of today's behaviour |
| 1. Need | `/write-story <description>` | `story.md` with criteria AC-1, AC-2… |
| 2. Tickets | `/create-tickets <epic.md>` | tickets on the GitHub board, created and updated without duplicates |
| 3. Specification | `/write-spec <folder>` | `spec.md`; stops at open questions |
| 4. Architecture decision | `/record-decision <question>` | ADR with options and consequences |
| 5. UML diagrams | `draw-diagram` (the agent uses it on its own) | Mermaid in the specification |
| 6. Plan | `/plan-tasks <folder>` | `tasks.md`, small steps from the database to the screen |
| 7. Implementation | `/implement-task <folder> T1` | test first, then code |
| 8. E2E | `/write-e2e <folder>` | Playwright tests |
| 9. Review | `/review-against-spec <folder>` | table: criterion, code, test |
| 10. Release | `/prepare-release <folder>` | rollout and rollback plan |
| 11. Learning | `/capture-lesson <what went wrong>` | a test, a linter rule, a hook or an eval |

`<folder>` is a name from `docs/specs/`, e.g. `001-product-substitutes`.

## Who guards what

- **Always (configuration):** a hook blocks edits to approved migrations and generated files. A hook at the end of a turn lets no type or linter errors through. Permission rules protect `.env` and block force pushes.
- **Model judgement (instructions):** `AGENTS.md`, rules in `.claude/rules/` loaded only for matching files, skills.
- **Fresh eyes:** `spec-reviewer` and `code-reviewer` do not see the conversation in which the specification or the code was written.

## Tests and evals

```bash
node --test "tests/*.test.mjs"    # hook and grading tests: always the same result, no model
node evals/run.mjs --runs 3       # evals: a real model, a result such as 2/3; uses quota or tokens
```

An eval checks the agent's behaviour, e.g. whether it asks instead of guessing when a story is unclear. Changing a skill? Run the eval before and after the change.

## Use in a new project

1. Copy `.claude/`, `AGENTS.md`, `CLAUDE.md`, `docs/`, `evals/`, `tests/` and `.gitignore` into the project.
2. Adjust the `Commands` section in `AGENTS.md`. The end-of-turn hook uses the `typecheck` and `lint` scripts from `package.json`.
3. Run `claude` and check `/context all` and `/hooks`.
