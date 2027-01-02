# Glossary

Terms only, no behaviour. If a concept is missing here, propose a term and ask before you use it in code.

| Term in code | Polish | Meaning in one sentence | Not to be confused with |
|---|---|---|---|
| `Recipe` | przepis | A dish the owner keeps, with a name, ingredients, steps, an optional link and tags, placed in exactly one category. | |
| `Category` | kategoria | A named group of recipes, such as "Soups", kept in the owner's order. | Tag; the start category Other (Polish "Inne") is not the tag "inne". |
| `Tag` | tag | A label for where a recipe comes from, shown as "Source:"; for example "Ania" is the source Ania Gotuje, not a person. | Category; the tag "inne" is not the start category Other (Polish "Inne"). |
| `Ingredient` | składnik | One item of a recipe's ingredient list, with a required name and an optional quantity. | Step |
| `Step` | krok | One item of a recipe's preparation instructions, a single text. | Ingredient |
| `Quantity` | ilość | The optional free-text amount of an ingredient, such as "200 ml", "40–70 g" or "szczypta". | A number or a unit, which are not stored separately. |
| `Link` | link | The `http` or `https` address of the page a recipe comes from. | Tag, which names the source but has no address. |
| `StartCategory` | kategoria startowa | One of the 7 categories the app creates on first start, each with an English and a Polish name. | A category the user adds, whose name is not translated. |
| `DefaultTag` | tag domyślny | One of the 4 tags that exist from the start: "Kociołek", "Ania", "Lidl" and "inne". | A tag the user adds. |
| `Language` | język | The language of the interface, English or Polish. | The browser language, which only sets the first choice; what the user typed has no language. |
