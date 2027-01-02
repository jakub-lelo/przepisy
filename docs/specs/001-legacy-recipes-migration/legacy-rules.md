# Legacy rules: "Moje przepisy" single-file app

Source analysed: `legacy/Moje przepisy.html` (233 lines, one inline `<script>`) and `legacy/Moje przepisy.md` (rendered snapshot of the current content).
`legacy/` is private. All examples below are invented; no recipe text from `legacy/` is copied here.

Status: Draft. Decisions entered by the business owner on 2027-01-01: keep, change (with the new behaviour), drop, or later (photos, decided in a later change). A rule without a decision blocks migration of that part.

Terms: the glossary (`docs/domain/glossary.md`) is still empty. This document uses the proposed terms *recipe* (przepis), *category* (kategoria), *tag* (tag, shown as "Skąd:"), *ingredient* (składnik), *step* (krok), *photo* (zdjęcie), *link* (link). They must be approved in the glossary before use in code.

## 1. Entry points

There is no server, no API, no jobs and no database. Everything runs in one browser page for one person on one device.

| Entry point | What it does | Source |
|---|---|---|
| Page load | Loads data from `localStorage`, applies one-off migrations and seeds, renders, saves immediately, then loads photos from IndexedDB | `html:121`, `html:131`, `html:229-230` |
| Search box | Filters recipes by text | `html:90`, `html:228` |
| Category chips | Shows all categories or one | `html:212` |
| Tag chips | Filters by one or more tags, with a "Wyczyść" button | `html:213-215` |
| Recipe list (`<details>`) | Expand/collapse a recipe | `html:202-208` |
| Recipe view | Rename, tags, photo, link, ingredients (check, edit, delete, add), steps (add), copy ingredients, edit, delete | `html:167-188` |
| Edit form | Edit name, ingredients, steps, link as raw text | `html:190-200` |
| "+ Dodaj przepis" | Adds a recipe to a category | `html:225` |
| Copy ingredients (export) | Copies checked ingredients to the clipboard, offers a link to Google Keep | `html:134-143`, `html:184` |
| Photo upload (import) | File picker, image is resized and stored | `html:150` |
| Storage | `localStorage` key `przepisy-v2` (all data except photos); IndexedDB `przepisy-img`, store `p`, key = recipe id, value = JPEG data URL | `html:97`, `html:121-122`, `html:146-148` |

Users: one person (the owner). No login, no sharing, no sync between devices.

Stored shape (from the code): an ordered array of categories `{name, items[]}`; each item is a recipe `{id, n: name, i: ingredients text, r: steps text, l: link, t: tags[], s, sr, sx, st, sp: one-off seed flags}`.

## 2. Rules

| ID | Rule in business language | Source (`file:line`) | Example input and output | Decision |
|---|---|---|---|---|
| LR-1 | On first use (nothing stored) the app starts with 7 categories in a fixed order: Makarony, Zupy, Mięso, Wege, Sałatki, Słodkie, Inne, each pre-filled with recipe names built into the code. | `html:110-120` | Empty storage → 7 categories, built-in recipes with empty ingredients and steps. | change: on first use only the categories are created; no recipes built into the code. |
| LR-2 | Built-in recipe names get their first letter upper-cased when first created. Names typed later by the user are not changed. **suspicious**: inconsistent, only applies to seed data. | `html:119-120` | Built-in `"kompot z rabarbaru"` → `"Kompot z rabarbaru"`; user renames to `"kompot z rabarbaru"` → stays `"kompot z rabarbaru"`. | drop |
| LR-3 | A category named "Desery" is renamed to "Słodkie" on every load. **suspicious**: one-off data migration of an old version. | `html:121` | Stored `Desery` → `Słodkie`. | drop |
| LR-4 | If no category "Słodkie" exists, an empty one is inserted directly before "Inne", or at the end if "Inne" is missing. **suspicious**: one-off migration. | `html:121` | `[Zupy, Inne]` → `[Zupy, Słodkie, Inne]`; `[Zupy]` → `[Zupy, Słodkie]`. | drop |
| LR-5 | If stored data is unreadable, not an array or an empty array, the app silently starts from the built-in data and saves it over the old data on load. **suspicious**: silent data loss; deleting all categories is not possible in the UI, so only corruption triggers it. | `html:121`, `html:229` | Stored `"{broken"` → built-in data, old value overwritten. | drop |
| LR-6 | Failed saves (e.g. storage full) are ignored without telling the user. **suspicious**. | `html:122`, `html:147` | Storage full → change visible until reload, then lost. | change: a failed save shows an error to the user. |
| LR-7 | Built-in ingredients, steps, link and tags are added to a recipe by exact name match, once per field, and only when that field is empty. Once applied, a flag prevents it from being applied again even if the user clears the field. **suspicious**: keyed by name, so a renamed recipe never gets its seed; only meaningful for the original owner's data. | `html:131`, `html:123-130` | Recipe `"Kompot z rabarbaru"` with empty ingredients and a seed for that name → ingredients filled, flag `s=1`; user clears them → stay empty. | drop |
| LR-8 | A built-in link is set only if the recipe has no link; built-in source tags replace tags only if the recipe has none; a second kind of built-in tags is merged into existing tags without duplicates. | `html:131` | Tags `["A"]` + merged seed `["A","B"]` → `["A","B"]`. | drop |
| LR-9 | Every recipe gets an 8-character random id on load if it has none. **suspicious**: random, not guaranteed unique; a recipe added in the session has no id until the next load or until a photo is added. | `html:131`, `html:145`, `html:150`, `html:225` | New recipe → `id` missing until reload → `id = "k3f9x0qa"`. | drop |
| LR-10 | A built-in photo is attached once to a recipe by exact name, only if it has no photo and the user has never set or removed one. | `html:149` | Recipe with built-in photo, `sp` unset, no photo → photo stored, `sp=1`. | drop |
| LR-11 | An uploaded photo must be an image; it is scaled down to at most 720 px wide (never enlarged), keeping proportions, and stored as JPEG at quality 0.75. One photo per recipe; a new one replaces the old. **suspicious**: height is not limited. | `html:150` | 1440×960 PNG → 720×480 JPEG; 400×300 → 400×300 JPEG. | later (photos) |
| LR-12 | A photo that cannot be read shows "Nie udało się wczytać zdjęcia." and nothing changes. | `html:150` | Broken file → message, no photo. | later (photos) |
| LR-13 | Removing a photo deletes it and marks the recipe so a built-in photo is never re-applied. | `html:165` | Remove → no photo, `sp=1`. | drop |
| LR-14 | Deleting a recipe needs two clicks: "Usuń" changes to "Na pewno?", the second click deletes the recipe and its photo. There is no undo. All expanded recipes collapse afterwards. | `html:186-187` | Click "Usuń" → "Na pewno?"; click again → recipe and photo gone. | change: deleting asks in a normal confirmation dialog. |
| LR-15 | There are always 4 default tags: "Kociołek", "Ania", "Lidl", "inne", shown even when no recipe uses them. Other tags exist only while at least one recipe uses them. **suspicious**: "Ania" looks like a person; "inne" (lowercase) can be confused with category "Inne". | `html:98`, `html:151` | No recipe tagged "Ania" → chip "Ania · 0" still shown. Tag "Zima" on no recipe → not shown. | change: the 4 tags are start-up data in the database and are shown even when no recipe uses them. |
| LR-16 | Tags describe the source of a recipe (label "Skąd:"). A recipe can have any number of tags. | `html:155` | — | keep |
| LR-17 | A new tag is trimmed; empty and already-present tags (exact, case-sensitive) are ignored. Clicking a tag chip on a recipe toggles it. | `html:156-157` | `" Lidl "` on a recipe with `Lidl` → no change; `"lidl"` → added as a second tag. | change: tags are case-insensitive; `lidl` and `Lidl` are one tag and the existing spelling is kept. |
| LR-18 | Tag colour: fixed hues for the 4 default tags (28, 330, 212, 268); any other tag gets hue = running hash (`h*31 + charCode) mod 360`. | `html:98`, `html:152` | `"AB"` → (65·31+66) mod 360 = 281. | keep |
| LR-19 | Search is a case-insensitive substring match on the recipe name plus its ingredients. Steps, tags and link are not searched. The query is trimmed. Polish letters are not folded (`zurek` does not find `żurek`). | `html:153`, `html:228` | Query `" MĄKA "` → finds a recipe with ingredient `"mąka pszenna"`; does not find one whose steps only mention `"mąka"`. | change: search ignores Polish diacritics and also searches the steps. Of an ingredient only the name is searched, not the quantity (ADR 0002). |
| LR-20 | Tag filter: a recipe matches if it has at least one of the selected tags (OR). Search, tag filter and category filter are combined with AND. | `html:153`, `html:217-221` | Tags `[A,B]` selected → recipes with A or B. | keep |
| LR-21 | Category filter shows all categories ("Wszystkie") or exactly one. | `html:212`, `html:220` | — | keep |
| LR-22 | Category header shows the number of visible recipes; tag chips show the number of all recipes with that tag, ignoring filters. | `html:213-214`, `html:223` | Search active, 1 of 5 recipes matches → header "· 1"; tag count unchanged. | keep |
| LR-23 | While a search or tag filter is active, categories with no match are hidden, and "Brak przepisów dla tego filtra." is shown if nothing matches. Without filters, empty categories are shown. | `html:218`, `html:222` | — | keep |
| LR-24 | "+ Dodaj przepis" is available per category only without search or tag filter. A new recipe is called "Nowy przepis", has empty fields, is added at the end and opens in the edit form. | `html:225` | Click → "Nowy przepis" at the end, edit form open. | keep |
| LR-25 | Recipes keep insertion order inside a category; there is no sorting. Categories keep stored order. | `html:219-224` | — | keep |
| LR-26 | Ingredients and steps are stored as free text, one per line. Shown lines are trimmed; empty lines are hidden. Ingredients are not parsed (no quantity, unit or scaling). | `html:168`, `html:173` | `"2 jajka\n\n  sól "` → shown `["2 jajka","sól"]`. | change: each ingredient is its own item with a required name and an optional quantity as free text, shown name first; each step is its own item with one text ([ADR 0002](../../adr/0002-ingredient-rows-with-name-and-quantity.md)). |
| LR-27 | Adding an ingredient or a step: text is trimmed, empty input is ignored, the item is appended at the end. After adding, the stored text is normalised (trimmed lines, blank lines removed). | `html:171`, `html:178` | Stored `"a\n\n b"`, add `"c"` → `"a\nb\nc"`. | change: the name, the quantity and the step are trimmed; an ingredient with a quantity but no name is refused with a message at the name field and nothing is saved; an empty ingredient or step is ignored; the new item is appended at the end. |
| LR-28 | Editing one ingredient inline: the new text is trimmed; an empty value means "no change" (deletion is a separate ×). Deleting one ingredient removes that line. | `html:170` | Edit `"sól"` → `""` → stays `"sól"`. | change: an empty name keeps the old name; an empty quantity removes the quantity. |
| LR-29 | Steps cannot be edited, deleted or reordered one by one; only through the edit form. Ingredients cannot be reordered except in the edit form. | `html:174-180` | — | change: steps can be edited and deleted one by one. |
| LR-30 | Shopping copy: all ingredients start checked; a button toggles all ("Zaznacz/Odznacz wszystkie"). "Kopiuj składniki" copies the checked ingredients, one per line, to the clipboard. It is disabled without ingredients and needs at least one checked ("Zaznacz przynajmniej jeden składnik."). Checks are not saved. | `html:170`, `html:183-184` | 3 ingredients, 1 unchecked → clipboard `"a\nc"`. | change: unchecked ingredients stay unchecked while the recipe is open and survive adding an ingredient; after the app is closed all are checked again. Each copied line is the name, a space and the quantity, or the name alone without a quantity. |
| LR-31 | After copying, a message "Skopiowano składników: N." with a link "Otwórz Keep" (keep.google.com) is shown for 7 seconds; if copying fails: "Nie udało się skopiować. Zaznacz składniki ręcznie." | `html:138-143` | 2 copied → "Skopiowano składników: 2. Otwórz Keep". | keep |
| LR-32 | Edit form "Zapisz": name is trimmed and an empty name keeps the old one; ingredients and steps are saved as typed (not trimmed); link is trimmed. "Anuluj" discards. | `html:198-199` | Name `"  "` → old name kept. | change: spaces at the start and end of each ingredient name, quantity and step are removed in the edit form too; an empty name keeps the old one. |
| LR-33 | Rename: trimmed; empty input is ignored; Enter saves, Escape cancels. Names need not be unique and have no length limit. | `html:154` | Two recipes may both be "Nowy przepis". | keep |
| LR-34 | A link can be any text. It is clickable (new tab) only if it starts with `http://` or `https://` (any case) and is shown as the host name without `www.`; otherwise the raw text is shown. **suspicious**: no validation. | `html:158-161` | `"https://www.example.com/a"` → link "example.com"; `"notatka"` → plain text "notatka". | change: a link must be a valid `http` or `https` URL. |
| LR-35 | Categories have fixed icons; an unknown category gets 🍽️. Categories cannot be added, renamed, reordered or deleted in the UI, and recipes cannot be moved between categories. | `html:109`, `html:212`, `html:223` | — | change: the user can add own categories and move recipes between categories. |
| LR-36 | Which recipes are expanded is remembered only for the session, by position (category index + item index). **suspicious**: after a delete the positions shift, so the code collapses everything. | `html:203-204`, `html:187` | — | drop |
| LR-37 | `render()` is called twice at start-up. **suspicious**: dead/duplicate code, no visible effect. | `html:229-230` | — | drop |
| LR-38 | Every redraw of the page (adding, editing or deleting an ingredient, adding a step, toggling a tag, changing the link, search, any filter) rebuilds the ingredient list with all ingredients checked again, so unchecked items are lost. **suspicious**. | `html:170` (`cb.checked=true`), `html:171`, `html:178`, `html:210` | 3 ingredients, user unchecks 2, then adds a fourth → all 4 checked. | change: unchecked ingredients stay unchecked while the recipe is open and survive adding an ingredient; after the app is closed all are checked again. |
| LR-39 | Unsaved changes in the edit form are lost when the page redraws, e.g. on typing in the search box, clicking a tag filter or a category chip: the form is rebuilt from the stored values. If the filter hides the recipe, the form disappears. **suspicious**. | `html:207`, `html:192-195`, `html:212`, `html:214`, `html:228` | Edit form open, user types a new step, then types in the search box → form shows the old steps. | change: unsaved edits are not lost. |
| LR-40 | "+ Dodaj przepis" saves "Nowy przepis" immediately, before the edit form is filled; "Anuluj" only closes the form, so an empty "Nowy przepis" remains. **suspicious**. | `html:225`, `html:199` | "+ Dodaj przepis" → "Anuluj" → empty "Nowy przepis" stays in the category, also after reload. | change: "Anuluj" does not leave an empty recipe. |
| LR-41 | After the first click on "Usuń", "Na pewno?" stays until the recipe is deleted or the page is reloaded; collapsing the recipe, searching or working on other recipes does not reset it. Then one click deletes. **suspicious**. | `html:132`, `html:186-187` | Click "Usuń", collapse, open later → button shows "Na pewno?", one click deletes. | change: deleting asks in a normal confirmation dialog. |
| LR-42 | Each open tab keeps its own copy of all data loaded at start and saves the whole list on every change; there is no reaction to changes from another tab. With two open tabs the last save overwrites the other tab's changes. **suspicious**. | `html:121-122`, `html:132` (no `storage` event listener in the file) | Tab 1 adds recipe A, tab 2 then renames recipe B → after reload B is renamed, A is gone. | change: the app warns when someone else changed the recipe in the meantime. |

## 3. Tests for rules marked keep

Not written yet (deliberately, per owner's instruction). Rules marked keep: LR-16, 18, 20, 21, 22, 23, 24, 25, 31, 33. Each gets a characterization test with invented, anonymised values and the ID in the test name (e.g. `LR-26 hides empty ingredient lines`), first run against recorded results from the legacy page, then against the new code. Rules marked change get tests for the new behaviour from the spec, not from legacy.

Recording legacy results needs the page run in a browser with controlled `localStorage`; this has not been done (see section 5).

## 4. Data to migrate

Counted from `legacy/Moje przepisy.md` (the rendered snapshot). The real store is the owner's browser `localStorage` and IndexedDB, which I could not read.

| Data | Count | Values that may break new constraints |
|---|---|---|
| Categories | 7 (one, "Słodkie", is empty) | Names are fixed strings with emoji icons kept in code, not data. |
| Recipes | 61 (8 / 17 / 26 / 7 / 2 / 0 / 1 per category) | No stable id in the snapshot; ids in storage are random 8 chars and may be missing for recipes added in the last session (LR-9). Names are not unique by rule (none duplicated today); longest ≈ 54 chars. |
| Recipes with ingredients | 3 (37 ingredient lines in total) | Free text, quantity and unit not separated (LR-26). |
| Recipes with steps | 3 (18 steps in total) | 58 recipes have neither ingredients nor steps: name only. |
| Links | 3 (to 3 different recipe sites) | Free text; a non-URL value would fail URL validation (none today). |
| Tags | 2 used (one on 3 recipes, one on 2), 2 default tags unused | Case-sensitive duplicates possible (LR-17); tags exist only inside recipes, not as their own list. |
| Photos | 1: the snapshot repeats one recipe's name on its own line where the photo is (the photo's alt text is the recipe name, `html:165`); it is the recipe that also has the 1 built-in photo in the code | The image itself is not in the snapshot: stored as a JPEG data URL in IndexedDB, needs export from the browser. The built-in photo comes from a third-party site. Photo rules are decided later (LR-11, LR-12). |
| Seed flags `s, sr, sx, st, sp` | per recipe | Internal to the legacy seeding; likely dropped. |
| Built-in seed content in the code | ingredients/steps for a few recipes, 1 photo | Copied from third-party websites: must not go into seeds, tests or commits. |

## 5. Not read or not run

- The owner's real `localStorage` (`przepisy-v2`) and IndexedDB (`przepisy-img`): not accessible from here. The counts above come from the Markdown snapshot, which may differ (it marks where a photo is, but does not contain the image).
- The page was not run in a browser, so no legacy results were recorded.
- Clipboard behaviour (`navigator.clipboard` with `execCommand` fallback, `html:134-137`) depends on the browser; not tested.
- CSS (`html:7-83`) and the decorative background (`html:100-108`) were not analysed for rules.
