# 0002. Each ingredient is its own row with a required name and an optional free-text quantity; each step is its own row with one text

Status: Accepted
Date: 2027-01-02
Decided by: Jakub Lelo

## Context

In the old app a recipe keeps its ingredients and its steps as two blocks of free text, one item per line (LR-26, decision "keep"). The stories of the first version ask for more than a text block can give:

- AC-9 to AC-13: add, edit and delete one ingredient or one step without the edit form.
- AC-18: unchecks survive adding an ingredient, a search, a filter, toggling a tag and collapsing the recipe. A recipe can list the same text twice (e.g. "sól" for the dough and "sól" for the sauce), so an ingredient cannot be found by its text.
- AC-34: the edit form is planned with a separate input per ingredient, and rows the user did not change keep their ID.
- AC-40: a conflict between two tabs is detected for the whole recipe, not per ingredient.

Each of these needs an ingredient to be something with a stable identity, not a line number in a text. The open question is what one ingredient holds: one text, a name and a quantity, or a name, a number and a unit. Real quantities include ranges and descriptions that are not numbers: "40–70 g", "szczypta", "do smaku", "1/2 szklanki".

A shopping list that adds up the same ingredient across recipes is out of scope (story 003), but it is the likely next step, and it needs numbers.

This is expensive to reverse: every ingredient the owner types in the new app is stored in the chosen shape, and going from a coarse shape to a finer one means guessing a split from text, which cannot be done reliably. It also changes LR-26, which the business owner marked "keep".

If we decide nothing, the first migration picks the shape by accident, most likely a text column copied from the old app.

## What matters here

1. **Stable identity per item.** Checking, editing and deleting target one ingredient even when two have the same text, and unchanged rows keep their ID across an edit-form save (AC-9 to AC-13, AC-18, AC-34).
2. **Fast, lossless entry on the phone.** Anything the owner writes today must fit without rewording, including "40–70 g" and "szczypta", and adding an ingredient must stay quick. The epic's measure of success is more recipes with ingredients (3 of 61 today, target 15), so every extra field works against it.
3. **Cost to reverse and path to summing.** A later shopping-list sum should be reachable by adding to the data, not by re-parsing everything the owner typed.

AC-40 does not separate the options: all of them keep the conflict check on the recipe (see Consequences).

## Options

All three options store each ingredient as its own row with an ID and a position in the recipe; they differ only in the fields. Steps are one text per row in every option.

| Option | For | Against | Cost to reverse |
|---|---|---|---|
| **A. One text per ingredient row** ("2 jajka", "śmietana 200 ml") | Closest to the old app and to how people write a list; one input per row, fastest to type; anything fits. Meets criterion 1 like the others. | The name cannot be told from the quantity: "2 jajka", "jajka 2", "jajka, 2 szt." are three spellings of the same thing. A later sum has to guess the name and the number from the whole line. Search, sorting or grouping by ingredient name inherit the same guess. | High towards B or C: a split has to be parsed from text and checked by hand per recipe. |
| **B. Name (required) and quantity (free text, optional)**, e.g. "jajka" / "2", "śmietana" / "200 ml", "sól" / "szczypta" | The name is stored apart, so grouping the same ingredient across recipes later starts from the name field, not from the whole line. The quantity accepts ranges and descriptions as typed. A later sum only has to read a number and a unit from a short quantity text, not from the whole line. Two inputs per row, the second can be left empty. | Still no numbers: summing needs a parser for the quantity text (e.g. "200 ml", "1/2", "1,5 kg", "40–70 g") and has to skip what does not parse, such as "szczypta". Grouping by name is not a plain comparison either: forms of the same word, such as "cebula" and "cebule", must be merged, which needs a list of variants or Polish lemmatisation. Shown as name then quantity ("jajka 2"), which differs from the usual Polish order "2 jajka" the owner may be used to. The owner decides for each line which part is the name. | Low towards C: a number and a unit can be added as new nullable columns filled by parsing the quantity, with the text kept as the fallback. Back to A: join the two fields, no loss. |
| **C. Name, number, unit**, e.g. "śmietana" / 200 / "ml" | Summing and scaling portions work directly on numbers. Units can come from a fixed list. | "40–70 g" needs a range (two numbers), "szczypta" and "do smaku" have no number, "1/2" needs fractions or decimals with a Polish comma. Each exception adds a field or a fallback text, so C grows into B plus extra fields. Three inputs per row slow down entry on the phone, against criterion 2. A fixed unit list needs a glossary and translations (AC-48) for what is today the user's own text. | Medium back to B: join number and unit into text. High if the data was squeezed to fit (a range stored as one number cannot be restored). |

Also considered: keeping today's solution, one text block per recipe for ingredients and one for steps. It fails criterion 1: an item has no ID, two equal lines cannot be told apart for AC-12 and AC-18, and an edit-form save cannot keep IDs for AC-34. It stays possible only if those criteria are dropped.

No library version, limit or price affects this choice. PostgreSQL `text` has no length limit that matters here ([PostgreSQL character types](https://www.postgresql.org/docs/current/datatype-character.html)); field length limits, if any, belong in the spec.

## Decision

We choose **B**.

- An ingredient is its own row with an ID, its position in the recipe, a required name and an optional quantity as free text. It is shown as the name, then the quantity.
- A step is its own row with an ID, its position in the recipe and one text.
- Single-item actions (edit, delete, uncheck) address an ingredient or a step by its ID, never by its text or position.
- The ingredient and step tables and their constraints are designed in the spec of story 002, because that story shows them and comes first. The edit form and the save that keeps IDs are designed in the spec of story 005.

What settled it: criterion 3 given criterion 2. B keeps every quantity the owner writes, costs one optional extra input, and leaves a summing shopping list as an additive step (parse the short quantity into new columns) instead of a re-parse of whole lines. C would give numbers now, at the cost of entry speed and of fields for ranges and descriptions that B already holds as text.

## Consequences

- Easier: AC-12 and AC-18 work with two equal ingredients, because each has its own ID; unchecks are kept per ingredient ID while the recipe is open.
- Easier: a later shopping-list sum parses only the quantity, not the whole line.
- Harder: that sum must still merge forms of the same name, such as "cebula" and "cebule"; comparing names is not enough.
- Harder: the edit form has two inputs per ingredient and must match submitted rows to existing IDs, so that unchanged rows keep their ID (AC-34). New rows get new IDs; removed rows are deleted.
- Harder: every change to an ingredient or a step, including single-item edits, must raise the recipe's version in the same transaction, because the conflict check of AC-40 is on the whole recipe. Ingredient and step rows have no version of their own.
- Harder: the clipboard copy (AC-15) and search (AC-20) need a rule for how name and quantity are joined; this belongs in their specs.
- This changes LR-26, which the business owner had marked "keep"; it is now "change".
- We revisit this when: a summing or scaling shopping list is specified (add parsed number and unit next to the quantity text), or the owner finds the name-first order or the second input gets in the way when typing recipes on the phone.

