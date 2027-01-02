---
name: write-story
description: Turn a raw request, meeting notes or a ticket into a user story with testable acceptance criteria.
argument-hint: "[raw request or path to notes]"
disable-model-invocation: true
---

Write a user story from: $ARGUMENTS

1. Read `docs/domain/glossary.md` and look through `docs/specs/` for an existing story that covers this. If there is one, say so and propose changing it.
2. Look at the code for how this works today. Separate what the person said, what the code shows and what you assume.
3. Ask about anything that would change the scope or a criterion. Group the questions, at most four at a time, and offer options. Questions nobody can answer now go into the story under `Open questions`, each with an owner.
4. Create `docs/specs/<NNN-slug>/story.md` from [story.template.md](story.template.md). `NNN` is the next free number.
5. Show the criteria and anything left out of scope, and ask for corrections.

A criterion names a concrete situation and a result that a test can check. "Works correctly" and "is fast" are not criteria. Include at least one criterion for a refused or failed case.

Keep a story short: the story sentence and its criteria are enough. Add another section only if it says something the criteria and the epic don't. Never write a section just to say "none" or to repeat the epic.

Scope decides where a story ends, not the number of criteria. One story gives one person one capability they can use and check on its own, for example "find a recipe" or "copy a shopping list". Don't split by technical layer such as database, API and screen, and don't split one capability only because it has many criteria.

If the request holds several capabilities, propose an epic and wait for a yes:

- `docs/specs/<NNN-slug>/epic.md` from [epic.template.md](epic.template.md): the goal, the rules every story shares and the order of the stories.
- One folder per story with its own `story.md`. Write only the next story in detail. The others stay one line in the epic until it is their turn.
- Criterion numbers run through the whole epic, so `AC-12` exists once and a test name stays unambiguous.

Write the whole file, title and headings included, in the language that `AGENTS.md` sets for docs, even if the request is in another language. Keep glossary terms unchanged, and quote UI texts and example data exactly as the user sees them.
