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
5. Show the criteria and the out-of-scope list, and ask for corrections.

A criterion names a concrete situation and a result that a test can check. "Works correctly" and "is fast" are not criteria. Include at least one criterion for a refused or failed case.

If the request holds two things that could ship separately, propose two stories.

Use the language of the request for the story. Keep glossary terms unchanged.
