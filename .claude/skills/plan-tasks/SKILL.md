---
name: plan-tasks
description: Split an approved spec into small, ordered tasks that each end in a working, tested state.
argument-hint: "[spec folder]"
disable-model-invocation: true
---

Plan the work for `docs/specs/$ARGUMENTS`.

1. Read `spec.md`. If its status isn't `Approved` or it has open questions, stop and say what is missing.
2. Read the files the change touches and the pattern named in the spec.
3. Write `tasks.md` in the same folder:

   ```markdown
   - [ ] T1 <result, not activity> | covers: AC-1, BR-2 | files: <paths> | check: `<command>`
   ```

4. Check that every criterion and rule is covered by a task. List the ones that aren't.

Cut vertically: the first task is the thinnest path through database, API and screen that a person can click. Later tasks add rules, edge cases and states. A task fits in one review, about 300 changed lines without generated files.

Separate refactoring from behaviour: if existing code has to move first, that is its own task with unchanged tests.
