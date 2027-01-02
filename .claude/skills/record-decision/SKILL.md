---
name: record-decision
description: Write an architecture decision record (ADR) with real alternatives and consequences. Use when choosing a technology, a boundary, a data ownership rule, or agent versus plain code.
argument-hint: "[decision to make]"
---

Write an ADR for: $ARGUMENTS

Write one only if the choice is expensive to reverse or if someone will ask "why is it like this?" in a year. Otherwise say that a line in the spec is enough.

1. Read `docs/adr/` for a decision this one touches. If it replaces one, add `Supersedes: <link>` below `Decided by` in the new file and set the old one to `Status: Superseded by <NNNN>`. Otherwise leave that line out.
2. Name the two or three things that matter most for this decision, for example cost of change, team skills, data loss or running cost. Give reasons that hold for the project. If the person names a private motive, such as wanting to learn a tool, leave it out or find the project reason behind it.
3. Compare at least two options that could really be chosen. Keeping today's solution is often one of them. Check versions, limits and prices in current documentation and link the source.
4. Write `docs/adr/<NNNN>-<slug>.md` from [adr.template.md](adr.template.md) with status `Proposed`.
5. Give your recommendation and the strongest argument against it. A person accepts it.

If the question is whether to use an agent, use [agent-or-code.md](agent-or-code.md).
