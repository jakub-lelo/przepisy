---
name: create-tickets
description: Create or update GitHub issues on the project board from an epic, its stories or a plan, without duplicates.
argument-hint: "[path to epic.md or story.md, or a list of work]"
disable-model-invocation: true
---

Create or update tickets for: $ARGUMENTS

1. Check where the tickets will go: `gh auth status`, `gh repo view` and `gh project list --owner @me`. If there is more than one board, ask which one. If the repo is public, keep private content out of the tickets.
2. Read the source. An epic gives one ticket per story, in the order the epic sets. Work without a story, such as an app skeleton or a deployment, gets its own ticket.
3. Read the existing tickets, closed ones included: `gh issue list --state all --limit 200 --json number,title,body,state`. Match them by the story path in the body, then by meaning.
4. Show a table with the title and the action: create, update (and what changes) or leave alone. Wait for a yes.
5. Create with `gh issue create --project "<board>"` and update with `gh issue edit`. Keep boxes that are already ticked and text that a person added.
6. Report the ticket numbers with links, and the order for the board.

A title says what a person can do afterwards, or the result for technical work: "Copy a shopping list", not "Shopping list component". Leave order numbers out of titles, because the board sets the order.

The body links the story instead of copying it, so there is only one place to change:

```markdown
Story: `docs/specs/<NNN-slug>/story.md`
Depends on: #<number>

- [ ] <result that can be checked>
```

Leave out the `Depends on` line if nothing has to come first, and the `Story` line if there is no story.

Never close, delete or move tickets in this skill.
