---
name: implement-task
description: Implement one task from tasks.md test-first and prove it with command output.
argument-hint: "[spec folder] [task id, e.g. T1]"
arguments: [spec, task]
disable-model-invocation: true
---

Implement task $task from `docs/specs/$spec/tasks.md`.

1. Read the task, `spec.md` and the files it names. If the spec and the code disagree, or a rule is missing, stop and ask. Don't invent business rules.
2. Write the tests for the criteria this task covers, with the ID in the name: `AC-2: refuses a product as its own substitute`.
3. Run them and confirm that they fail for the expected reason. A test that passes already proves nothing, so fix the test.
4. Implement until they pass. Don't weaken, skip or delete a test to get there. If a test is wrong, say why before you change it.
5. Run typecheck, lint and the full unit suite.
6. Tick the task in `tasks.md`. If you learned something that makes the spec wrong, propose the change to the spec as well.

Report the criteria covered, the red and the green run, and anything left open. Suggest a commit message and wait.
