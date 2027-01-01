---
name: draw-diagram
description: Draw UML and architecture diagrams as Mermaid in Markdown. Use for class, sequence, state, ER, flow and C4 context diagrams in specs, ADRs and docs.
---

Pick the type by the question the reader has:

| Question | Mermaid type |
|---|---|
| Who talks to whom, in which order, and what happens on failure? | `sequenceDiagram` |
| Which states can this record be in, and what moves it on? | `stateDiagram-v2` |
| Which tables exist and how are they related? | `erDiagram` |
| Which business concepts exist and which rules do they hold? | `classDiagram` |
| Which steps and decisions does the process have, and who does them? | `flowchart` with one `subgraph` per role |
| Which systems and people surround ours? | `flowchart` at C4 context level |

- One question per diagram. Split it at about twelve elements.
- Take names from `docs/domain/glossary.md` and from the code. Check relations and cardinality against the schema instead of guessing.
- A sequence diagram shows at least one failure path with `alt`. A state diagram shows who or what triggers each transition.
- In a class diagram use composition (`*--`) only if the part can't exist without the whole.
- In a domain model mark each class as `<<AggregateRoot>>`, `<<Entity>>` or `<<ValueObject>>`. Refer to another aggregate by its ID only, for example `customerId: CustomerId`.
- Show optional and repeated parts as multiplicity on the relation (`"0..1"`, `"1..*"`), not as text inside the class.
- Put one sentence above the diagram that says what to notice.
- Mark anything that isn't built yet as planned.
- If the Mermaid CLI is installed, render the diagram to check the syntax. Otherwise say that it wasn't rendered.

## Sharing on a Miro board

Keep the diagram in the repo as the source, in the spec or as a `.mmd` file. For a workshop, give the person the plain Mermaid code to paste into Miro's Mermaid diagram editor. Changes agreed on the board go back into the repo file first, then the board is updated from it.
