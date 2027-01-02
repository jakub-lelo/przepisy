# Add and edit a recipe

Status: Draft
Epic: [epic.md](../001-legacy-recipes-migration/epic.md)

## Story

As the recipe owner, I want to add, edit and delete recipes and their ingredients and steps, so that the app holds my recipes up to date and I do not lose what I typed.

## Acceptance criteria

- **AC-9** (LR-27) A recipe has the ingredients "mąka" and "cukier". The user adds an ingredient with the name `"  jajko "` and the quantity `" 2 "`. The list is now "mąka", "cukier", "jajko" with the quantity "2", the new one at the end. Steps work the same way: a recipe has the steps "Pokrój" and "Gotuj", the user adds the step `"  Podawaj "`, and the steps are now "Pokrój", "Gotuj", "Podawaj".
- **AC-10** (LR-27) When adding a step, an empty value or only spaces do not change the recipe. The same holds for an ingredient whose name and quantity are both empty or only spaces. An ingredient with the quantity "2" and an empty name is refused with a message at the name field, and nothing is saved.
- **AC-11** (LR-28) The user edits the ingredient "śmietana" with the quantity "200 ml" in place, changing the name to "śmietana 18%" and the quantity to "250 ml". After saving, the ingredient is "śmietana 18%" with the quantity "250 ml". If the user clears the name, the old name stays. If the user clears the quantity, the ingredient has no quantity.
- **AC-12** (LR-28) After a click on × next to the ingredient "sól", that ingredient disappears from the recipe and the other ingredients stay. When the recipe has two ingredients "sól", only the one clicked disappears.
- **AC-13** (LR-29) A recipe has the steps "Pokrój", "Gotuj". The user edits the second step to "Gotuj 10 minut" and then deletes the first. The recipe has one step: "Gotuj 10 minut", with the ID the second step had. The edit form is not needed for this.
- **AC-50** (LR-26) The user pastes the text `"mąka\n\n 2 jajka \nsól"` into the name field of a new ingredient. The recipe gets three new ingredients at the end, with the names "mąka", "2 jajka" and "sól", in that order: one from each line that is not empty, with the whole line as the name.
- **AC-31** (LR-24) Without a search or tag filter, a click on "+ Add recipe" in the category "Soups" opens the edit form of the recipe "New recipe" with empty fields. After saving, the recipe is at the end of the category "Soups".
- **AC-32** (LR-24) With an active search or tag filter, the button "+ Add recipe" is not shown.
- **AC-33** (LR-40) After "+ Add recipe" and then "Cancel" straight away, the category has no new recipe, also after a reload.
- **AC-34** (LR-26, LR-32) In the edit form the name `"  Zupa dyniowa "` is saved as "Zupa dyniowa". Each ingredient has its own field for the name and for the quantity, and each step its own field. Spaces at the start and end of a name, a quantity and a step are removed. A completely empty ingredient or step row is skipped. A row with a quantity but no name is refused with a message at its name field, and nothing is saved. Ingredients and steps the user did not change keep their ID. "Cancel" discards all changes.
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
