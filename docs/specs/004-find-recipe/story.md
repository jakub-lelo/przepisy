# Find a recipe

Status: Draft
Epic: [epic.md](../001-legacy-recipes-migration/epic.md)

## Story

As the recipe owner, I want to search recipes by name, ingredients and steps and filter them by category and tags, so that I find a recipe quickly without remembering its exact name and without typing Polish characters on the phone keyboard.

## Acceptance criteria

- **AC-3** (LR-22) Without filters, the header of a category with 5 recipes shows the number 5. With a search that matches 1 of them, the header shows 1.
- **AC-4** (LR-23) Without a search or tag filter, an empty category is visible. With an active search or tag filter, categories without matches are hidden.
- **AC-5** (LR-23) With an active filter that no recipe matches, the app shows "No recipes match this filter.".
- **AC-20** (LR-19) The search `" MĄKA "` finds a recipe with an ingredient named "mąka pszenna". Letter case and spaces at the start and end do not matter. The search `500 g` does not find a recipe in which "500 g" is only the quantity of an ingredient.
- **AC-21** (LR-19) The search `zurek` finds the recipe named "Żurek domowy", and `losos` finds the recipe named "Łosoś pieczony". The search `maka` finds a recipe in which "mąka" appears only in the steps.
- **AC-22** (LR-19) The search `Lidl` does not find a recipe in which "Lidl" is only a tag or part of the link.
- **AC-23** (LR-20) With the tags "Lidl" and "Ania" selected, the recipes that have at least one of them are shown.
- **AC-24** (LR-20, LR-21) With the category "Soups", the tag "Lidl" and the search `pomidor`, only soups with the tag "Lidl" that match the word "pomidor" are shown. "All" shows all categories again.
- **AC-25** (LR-15) With an empty database, on first start, the tag filter shows "Kociołek", "Ania", "Lidl" and "inne", each with the number 0.
- **AC-27** (LR-22) The number next to a tag in the filter is the number of all recipes with that tag. Neither the search nor the category filter changes it.

## Today

Search does not ignore Polish characters (`zurek` does not find "Żurek") and does not search steps (LR-19).

## Out of scope

- Filtering by several categories at once (LR-21: all or one).
