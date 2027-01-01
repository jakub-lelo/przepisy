# <Title>: spec

Status: Draft
Story: [story.md](story.md)
Decisions: <links to ADRs>
Pattern to follow: <path to the closest existing feature>

## Summary

<What changes, for whom, and the smallest version that is useful>

## Open questions

- [ ] <Question>. Recommended: <answer>, because <reason>

## Business rules

| ID | Rule | Example with values | If violated |
|---|---|---|---|
| BR-1 | | | |

## Data model

<Tables, columns, constraints, indexes. A Mermaid `erDiagram` if more than two tables are involved.>

Migration: <new, backfill, or breaking in two releases>

## API

| Method and path | Who may call it | Input | Success | Errors |
|---|---|---|---|---|

## Screens

| Route | Actions | Loading, empty, error, no permission |
|---|---|---|

## Flow

<A Mermaid `sequenceDiagram` if another system, a queue or a second user is involved>

## Edge cases

| Case | Expected behaviour |
|---|---|
| Two people edit the same record | |
| External system doesn't answer | |

## Tests

| Criterion or rule | Level (unit, integration, e2e) | What it proves |
|---|---|---|
| AC-1 | | |

## Release

<Flag, order of deployment, rollback, what to watch afterwards>
