# Epic: First version of the new recipe app

Status: Approved
Source: Jakub Lelo, 2027-01-01. Based on [legacy-rules.md](legacy-rules.md), only rules with the decision keep or change.

## Goal

The recipe owner has the same recipes on the phone and on the computer and loses no changes. Today recipes live in the `localStorage` of one browser on one device, and a failed save, a page redraw or a second tab can silently wipe a change (LR-6, LR-38, LR-39, LR-42).

## How we will know it helped

The number of recipes with at least one ingredient, counted in the new app's database. Today 3 of 61 (old app, `legacy-rules.md`, section 4). Target: 15 one month after release.

## Shared rules

Criteria every story must meet. Examples are invented, and example data stays in Polish. Interface texts are quoted in English, the source language; the old app's Polish wording is quoted in `legacy-rules.md`.

- **AC-39** (LR-6) When a save fails (e.g. the database is unavailable), the app shows the user an error. After a reload the last successfully saved state of the recipe is visible.
- **AC-40** (LR-42) Recipe "Alfa" is open in two tabs. Tab B saves a change to "Alfa". Then tab A saves any change to "Alfa": in the edit form, to an ingredient, a step, a tag or the name, a move to another category, or deletion. Tab A saves nothing and shows a warning that the recipe has changed in the meantime, with two choices. "Load new version" shows "Alfa" as saved by tab B and discards tab A's change. "Save mine" saves "Alfa" as it is in tab A; when deleting, this choice is called "Delete anyway" and deletes the recipe.
- **AC-45** The app is open in two browsers, e.g. on a phone and on a computer. On the computer the user adds recipe "Alfa" to category "Soups" and saves it. After the page is refreshed on the phone, "Alfa" is at the end of category "Soups".
- **AC-48** Every interface text, errors and messages included, exists in English and in Polish. What the user typed (recipes, ingredients, steps, tags, own categories) is shown unchanged in both languages.
- **AC-49** Numbers take the correct plural form of the language, e.g. "1 ingredient", "2 ingredients" in English and "1 składnik", "2 składniki", "5 składników" in Polish.

## Stories, in order

Story 005 comes before 003, 004 and 006 because without it the database has no recipes: import and recipes built into the code are out of scope.

| Order | Story | Delivers | Criteria | Status |
|---|---|---|---|---|
| 1 | [Browse recipes](../002-browse-recipes/story.md) | Browses categories and recipes with ingredients, steps, link and tags | AC-1, AC-2, AC-6 to AC-8, AC-30 | Approved |
| 2 | [Choose the language](../007-choose-language/story.md) | Uses the app in Polish or English | AC-46, AC-47 | Draft |
| 3 | [Add and edit a recipe](../005-edit-recipe/story.md) | Adds, edits and deletes recipes, ingredients and steps | AC-9 to AC-13, AC-31 to AC-38, AC-41, AC-50 | Draft |
| 4 | [Shopping list](../003-shopping-list/story.md) | Unchecks the ingredients they have and copies the rest to the clipboard | AC-14 to AC-19 | Draft |
| 5 | [Find a recipe](../004-find-recipe/story.md) | Finds a recipe by search and by category and tag filters | AC-3 to AC-5, AC-20 to AC-25, AC-27 | Draft |
| 6 | [Organize recipes](../006-organize-recipes/story.md) | Tags recipes, adds categories and moves recipes into them | AC-26, AC-28, AC-29, AC-42 to AC-44 | Draft |

## Dependencies between stories

Search and filters arrive with story 004, which comes after 005 and 003. These criteria can be fully checked only after story 004, so the tests for their search and filter parts are written together with story 004:

| Criterion | Story | Part that needs story 004 |
|---|---|---|
| AC-18 | 003 | Unchecks stay after typing in the search box and clicking a filter |
| AC-30 | 002 | The same tag has the same colour in the tag filter |
| AC-32 | 005 | "+ Add recipe" is hidden during a search or tag filter |
| AC-38 | 005 | The edit form keeps its changes after a search or filter, and the edited recipe stays visible when it does not match |

## Out of scope

- Login, several users, sharing.
- Import of data from the old app (`localStorage`, IndexedDB).
- Photos: uploading, showing, removing (LR-11 and LR-12 wait for the decision "later").
- Import of a recipe from a link. The link field stays (AC-7, AC-37).
- Showing changes from another browser without a page refresh (AC-45 needs a refresh).
- Rules with the decision drop: LR-2 to LR-5, LR-7 to LR-10, LR-13, LR-36, LR-37. This includes: no recipes built into the code.

## Open questions

None.
