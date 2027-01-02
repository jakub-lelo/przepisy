# Shopping list

Status: Draft
Epic: [epic.md](../001-legacy-recipes-migration/epic.md)

## Story

As the recipe owner, I want to uncheck the ingredients I already have and copy the rest to the clipboard, so that I have a shopping list in a few seconds, e.g. in Google Keep.

## Acceptance criteria

- **AC-14** (LR-30) When a recipe is opened for the first time after the app starts, all its ingredients are checked. The button "Check/Uncheck all" toggles all of them at once.
- **AC-15** (LR-30) A recipe has the ingredients "jajka" with the quantity "2", "mąka" with the quantity "500 g" and "sól" without a quantity, and "mąka" is unchecked. After "Copy ingredients" the clipboard contains `"jajka 2\nsól"`: each line is the name, a space and the quantity, or the name alone, and the app shows "2 ingredients copied." (plural forms as in AC-49) with a link "Open Keep" to keep.google.com. The message disappears after 7 seconds (LR-31).
- **AC-16** (LR-30) When all ingredients are unchecked, "Copy ingredients" shows "Check at least one ingredient." and does not change the clipboard. For a recipe without ingredients this button is disabled.
- **AC-17** (LR-31) When the browser refuses to write to the clipboard, the app shows "Could not copy. Select the ingredients by hand.".
- **AC-18** (LR-30, LR-38) The user unchecks 2 of 3 ingredients and adds a fourth. The two unchecked ones stay unchecked, and the new one is checked. When a recipe has two ingredients "sól", unchecking one leaves the other checked. Unchecks also stay after typing in the search box, clicking a filter, toggling a tag, and collapsing and expanding the recipe again.
- **AC-19** (LR-30, LR-38) The user unchecks an ingredient, then reloads the page or closes and reopens the app. All ingredients are checked.

## Today

Every page redraw (adding an ingredient, searching, a filter, toggling a tag) checks all ingredients again, so unchecks are lost (LR-38).

## Out of scope

- Combining the ingredients of several recipes into one list.
