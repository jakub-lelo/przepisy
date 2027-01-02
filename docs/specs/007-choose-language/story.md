# Choose the language

Status: Draft
Epic: [epic.md](../001-legacy-recipes-migration/epic.md)

## Story

As the recipe owner, I want to use the app in Polish or in English, so that I read the interface in the language I prefer.

## Acceptance criteria

- **AC-46** On the first visit the app takes the first language in the browser's language list. When it is Polish (e.g. `pl-PL`) the app is in Polish, when it is English (e.g. `en-US`) the app is in English. When it is any other language (e.g. `de-DE`, even if Polish or English comes later in the list) or the browser sends none, the app is in Polish.
- **AC-47** The user changes the language. The whole interface is shown in the new language at once, without a reload. After a reload the chosen language stays. The choice is kept only in this browser: another browser or device still starts as in AC-46.

## Today

The old app has its interface texts in Polish only (quoted in `legacy-rules.md`).
