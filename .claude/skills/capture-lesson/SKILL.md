---
name: capture-lesson
description: Turn a review comment, a bug or an agent mistake into the cheapest safeguard that prevents it next time.
argument-hint: "[what went wrong, or PR number]"
disable-model-invocation: true
---

Learn from: $ARGUMENTS

1. Describe what happened and which check should have caught it. Separate the cause in the code from the cause in our instructions.
2. Decide whether it can happen again elsewhere. If not, say so and stop. Most mistakes need no new rule.
3. Choose the first option that works:
   1. a type or a database constraint that makes it impossible
   2. a test
   3. a lint rule
   4. a hook or a permission rule, only if there are no exceptions
   5. a line in the matching `.claude/rules/` file or skill
   6. a line in `AGENTS.md`, only if it matters for every task
4. If an instruction changes, first add a case in `evals/cases/` that shows the mistake, run it, change the instruction and run it again.
5. Show the proposal with the before and after results, and wait for a yes.

Look for an existing rule first. Correct or delete it rather than adding a second one on the same topic.
