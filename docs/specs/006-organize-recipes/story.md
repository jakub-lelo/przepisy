# Organize recipes

Status: Draft
Epic: [epic.md](../001-legacy-recipes-migration/epic.md)

## Story

As the recipe owner, I want to tag recipes with their source, add my own categories and move recipes into them, so that I keep my recipes in the order that suits me.

## Acceptance criteria

- **AC-26** (LR-15) The tag "Zima" is shown in the filter only while at least one recipe has it. After it is removed from the last recipe, it disappears from the filter. The default tags "Kociołek", "Ania", "Lidl" and "inne" stay in the filter even when no recipe has them (AC-25).
- **AC-28** (LR-17) A recipe has the tag "Lidl". Adding `" lidl "` does not change the recipe, and the tag is still called "Lidl". Across the app, "lidl" and "Lidl" are one tag, spelled as the one created first.
- **AC-29** (LR-17) Adding an empty tag or only spaces does not change the recipe. A click on a tag on a recipe switches it on or off, default tags included.
- **AC-42** (LR-35) The user adds the category "Śniadania". The category appears at the end of the category list and in the category filter, stays after a reload and has the icon 🍽️.
- **AC-43** (LR-35) Adding a category with an empty name or only spaces is refused with a message and creates no category. The same happens for a name that repeats an existing category's name ignoring case, e.g. "śniadania" when "Śniadania" exists, and for the name of a start category in either language, e.g. "soups", "ZUPY" or "Wege".
- **AC-44** (LR-35) The user moves the recipe "Alfa" from "Soups" to "Vegetarian". "Alfa" disappears from "Soups" and appears at the end of "Vegetarian", also after a reload.

## Today

Categories are fixed in the code, and a recipe cannot be moved to another category (LR-35). Tags are case-sensitive, so "lidl" and "Lidl" are two different tags (LR-17).

## Out of scope

- Renaming, reordering and deleting categories. LR-35 covers only adding categories and moving recipes.
- Renaming and deleting the default tags ("Kociołek", "Ania", "Lidl", "inne").
