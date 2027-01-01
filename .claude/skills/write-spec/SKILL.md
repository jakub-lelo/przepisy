---
name: write-spec
description: Turn an approved story into a technical spec that an agent can implement without guessing.
argument-hint: "[spec folder, e.g. 003-product-substitutes]"
disable-model-invocation: true
---

Write the spec for `docs/specs/$ARGUMENTS`. Write no production code in this skill.

1. Read `story.md` in that folder, the epic it links, the accepted ADRs, the glossary, and the closest existing feature in the code. Name that feature in the spec as the pattern to follow.
2. Write `spec.md` from [spec.template.md](spec.template.md), but only the summary, the business rules and `Open questions`.
3. If a question would change the data model, the API or the scope, stop here. Show the questions with your recommended answer for each and wait. If nobody can answer, leave them in the file and end.
4. With the answers in the file, complete the remaining sections. Use the `draw-diagram` skill where a diagram shows something the text doesn't.
5. If the spec settles something expensive to reverse, propose an ADR with `/record-decision`.
6. Have the `spec-reviewer` subagent review the file. Fix the gaps it is right about and say which ones you rejected and why.
7. Ask for approval. The person sets `Status: Approved`, or tells you to.

Every criterion from the story appears in the test table. A section that doesn't apply gets one line with the reason.
