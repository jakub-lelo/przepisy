# Browse recipes

Status: Approved
Epic: [epic.md](../001-legacy-recipes-migration/epic.md)

## Story

As the recipe owner, I want to browse my recipes grouped in categories, on the phone and on the computer, so that in the kitchen I see the ingredients, steps and source of a recipe right away.

## Acceptance criteria

- **AC-1** (LR-1) With an empty database, on first start the app shows 7 start categories in this order, each with an English and a Polish name: Pasta / Makarony, Soups / Zupy, Meat / Mięso, Vegetarian / Wege, Salads / Sałatki, Sweets / Słodkie, Other / Inne. None contains recipes. Tags and categories the user adds are not translated.
- **AC-2** (LR-25) A category has recipes "Alfa", "Beta", "Gamma", added in that order. After a reload the list shows them in the same order, without sorting. Categories also keep their saved order.
- **AC-6** (LR-26) A recipe has the ingredient "jajka" with the quantity "2" and the ingredient "sól" without a quantity, in that order. The preview shows two ingredients: first the name "jajka", then the quantity "2"; then "sól" alone. A recipe with the steps "Pokrój" and "Gotuj" shows them as two steps in that order.
- **AC-7** (LR-34) The link `https://www.example.com/zupa` is shown in the preview as "example.com" and opens in a new tab.
- **AC-8** (LR-16) A recipe with the tags "Lidl" and "Kociołek" shows both tags next to the label "Source:".
- **AC-30** (LR-18) The same tag always has the same colour: on every recipe, in the tag filter and after a reload. The colour is readable in the light and in the dark theme: the contrast of the tag text against its background is at least 4.5:1 (WCAG AA).

## Out of scope

- Splitting the quantity into a number and a unit, and scaling portions (LR-26, ADR 0002).
