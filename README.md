# Zestaw do pracy z agentami: od potrzeby do produkcji

Własny zestaw instrukcji, skilli, subagentów, hooków i evali do Claude Code. Agent pisze, człowiek decyduje w trzech miejscach: specyfikacja, decyzja architektoniczna (ADR), commit.

## Przepływ

| Krok | Komenda | Wynik |
|---|---|---|
| 0. Stary system (przy migracji) | `/analyze-legacy <ścieżka>` | lista reguł biznesowych i testy dzisiejszego zachowania |
| 1. Potrzeba | `/write-story <opis>` | `story.md` z kryteriami AC-1, AC-2… |
| 2. Specyfikacja | `/write-spec <folder>` | `spec.md`; zatrzymuje się na otwartych pytaniach |
| 3. Decyzja architektoniczna | `/record-decision <pytanie>` | ADR z wariantami i konsekwencjami |
| 4. Diagramy UML | `draw-diagram` (agent sięga sam) | Mermaid w specyfikacji |
| 5. Plan | `/plan-tasks <folder>` | `tasks.md`, małe kroki od bazy po ekran |
| 6. Implementacja | `/implement-task <folder> T1` | najpierw test, potem kod |
| 7. E2E | `/write-e2e <folder>` | testy Playwright |
| 8. Review | `/review-against-spec <folder>` | tabela: kryterium, kod, test |
| 9. Wydanie | `/prepare-release <folder>` | plan wdrożenia i wycofania |
| 10. Nauka | `/capture-lesson <co poszło źle>` | test, reguła lintera, hook albo eval |

`<folder>` to nazwa z `docs/specs/`, np. `001-product-substitutes`.

## Kto czego pilnuje

- **Zawsze (konfiguracja):** hook blokuje edycję zatwierdzonych migracji i plików generowanych. Hook na końcu tury nie przepuszcza błędów typów i lintera. Reguły uprawnień chronią `.env` i blokują force push.
- **Ocena modelu (instrukcje):** `AGENTS.md`, reguły w `.claude/rules/` ładowane tylko przy pasujących plikach, skille.
- **Świeże spojrzenie:** `spec-reviewer` i `code-reviewer` nie widzą rozmowy, w której powstała specyfikacja lub kod.

## Testy i evale

```bash
node --test "tests/*.test.mjs"    # testy hooków i oceniania: zawsze ten sam wynik, bez modelu
node evals/run.mjs --runs 3       # evale: prawdziwy model, wynik np. 2/3; zużywa limit lub tokeny
```

Eval sprawdza zachowanie agenta, np. czy przy niejasnej story pyta, zamiast zgadywać. Zmieniasz skill? Uruchom eval przed zmianą i po niej.

## Użycie w nowym projekcie

1. Skopiuj `.claude/`, `AGENTS.md`, `CLAUDE.md`, `docs/`, `evals/`, `tests/` i `.gitignore` do projektu.
2. Dopasuj sekcję `Commands` w `AGENTS.md`. Hook na końcu tury używa skryptów `typecheck` i `lint` z `package.json`.
3. Uruchom `claude` i sprawdź `/context all` oraz `/hooks`.
