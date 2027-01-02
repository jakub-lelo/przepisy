# Add and edit a recipe

Status: Draft
Epic: [epic.md](../001-legacy-recipes-migration/epic.md)

## Story

As the recipe owner, I want to add, edit and delete recipes and their ingredients and steps, so that the app holds my recipes up to date and I do not lose what I typed.

## Acceptance criteria

- **AC-9** (LR-27) A recipe has the ingredients "mąka" and "cukier". The user adds the ingredient `"  jajko "`. The list is now "mąka", "cukier", "jajko", the new one at the end. Steps work the same way: a recipe has the steps "Pokrój" and "Gotuj", the user adds the step `"  Podawaj "`, and the steps are now "Pokrój", "Gotuj", "Podawaj".
- **AC-10** (LR-27) When adding an ingredient or a step, an empty value or only spaces do not change the recipe.
- **AC-11** (LR-28) The user edits the ingredient "sól" in place and types "sól morska". After saving, the ingredient is "sól morska". If the user clears the field, the ingredient stays "sól".
- **AC-12** (LR-28) After a click on × next to the ingredient "sól", that line disappears from the recipe and the other ingredients stay.
- **AC-13** (LR-29) A recipe has the steps "Pokrój", "Gotuj". The user edits the second step to "Gotuj 10 minut" and then deletes the first. The recipe has one step: "Gotuj 10 minut". The edit form is not needed for this.
- **AC-31** (LR-24) Without a search or tag filter, a click on "+ Add recipe" in the category "Soups" opens the edit form of the recipe "New recipe" with empty fields. After saving, the recipe is at the end of the category "Soups".
- **AC-32** (LR-24) With an active search or tag filter, the button "+ Add recipe" is not shown.
- **AC-33** (LR-40) After "+ Add recipe" and then "Cancel" straight away, the category has no new recipe, also after a reload.
- **AC-34** (LR-32) In the edit form the name `"  Zupa dyniowa "` is saved as "Zupa dyniowa". Ingredients and steps are saved as typed. "Cancel" discards all changes.
- **AC-35** (LR-32, LR-33) An empty name or only spaces, in the edit form or when renaming, keep the old name.
- **AC-36** (LR-33) When renaming, Enter saves and Escape cancels. Two recipes may both be named "New recipe".
- **AC-37** (LR-34) In the edit form the link `notatka` or `ftp://example.com` is refused with a message at the link field. The recipe is not saved. An empty link is allowed and means no link.
- **AC-38** (LR-39) With the edit form open, the user adds a step and then types in the search box or clicks a tag or category filter. The added step is still in the form. The edited recipe and its category stay visible until "Save" or "Cancel", even when the recipe does not match the filter. The number in the category header then counts only the recipes that match the filter (AC-3), without the edited one. After "Save" or "Cancel", a recipe that does not match the filter disappears from the list.
- **AC-41** (LR-14, LR-41) After a click on "Delete" next to a recipe, a confirmation dialog opens. "Cancel" leaves the recipe unchanged, and the next click on "Delete" asks again. Confirming deletes the recipe, also after a reload.

## Today

- Unsaved changes in the edit form disappear after typing in the search box or clicking a filter (LR-39).
- "Cancel" after "+ Add recipe" leaves an empty "New recipe" behind (LR-40).
- Steps cannot be edited or deleted one by one (LR-29), a link can be any text (LR-34), and "Delete" stays armed as "Are you sure?" until one later click deletes the recipe (LR-41).

## Out of scope

- Reordering ingredients and steps outside the edit form.
- Undoing a deletion.
