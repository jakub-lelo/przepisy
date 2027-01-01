---
name: analyze-legacy
description: Extract the business rules from a legacy module before it is migrated, and pin today's behaviour with tests so no rule gets lost.
argument-hint: "[path or module in the legacy system]"
disable-model-invocation: true
---

Analyse the legacy code in: $ARGUMENTS

Don't change the legacy code. Don't judge its style. What counts is what it does.

1. Map the entry points: screens, endpoints, jobs, triggers, stored procedures, imports and exports, and who uses them.
2. Collect the rules from conditions, calculations, defaults, validations, database constraints and scheduled jobs. Write them to `docs/specs/<NNN-slug>/legacy-rules.md`:

   | ID | Rule in business language | Source (`file:line`) | Example input and output | Decision |
   |---|---|---|---|---|

3. Mark as `suspicious` whatever looks like a bug, a workaround, dead code or a rule for one customer. Somebody may depend on it, so ask instead of deciding.
4. Let the business owner fill in `Decision` for each rule: keep, change or drop. A rule without a decision blocks the migration of that part.
5. For every rule marked keep, write a test with real, anonymised values that describes today's behaviour. It must pass against recorded legacy results before it is used on the new code.
6. List the data that needs migrating, with row counts and values that break the new constraints.

End with the number of rules found, suspicious and undecided, and the parts you couldn't read or run.
