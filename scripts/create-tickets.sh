#!/usr/bin/env bash
# One-off: creates the project tickets on GitHub and adds them to the board.
# Needs: gh auth login, gh auth refresh -s project, a GitHub repo and a project called "Przepisy".
set -euo pipefail

PROJECT="Przepisy"

if [ -n "$(git ls-files legacy)" ]; then
  echo "Stop: legacy/ is tracked by Git. It holds private content." >&2
  exit 1
fi

echo "Account: $(gh api user --jq .login)"
echo "Repo:    $(gh repo view --json nameWithOwner --jq .nameWithOwner)"
read -r -p "Create 13 tickets here? [y/N] " answer
[ "$answer" = "y" ] || exit 0

ticket() {
  gh issue create --title "$1" --body "$2" --project "$PROJECT"
}

ticket "1. Analiza starej aplikacji" "Komenda: \`/analyze-legacy legacy/\`

- [ ] Własna lista reguł spisana przed uruchomieniem skilla
- [ ] Tabela reguł z miejscem w kodzie
- [ ] Decyzja przy każdej regule: zostaje, zmieniamy, usuwamy
- [ ] Brak treści prawdziwych przepisów w pliku"

ticket "2. Story i specyfikacja pierwszej wersji" "Komendy: \`/write-story\`, \`/write-spec\`
Zależy od: analiza starej aplikacji

- [ ] Kryteria AC z numerami
- [ ] Słownik pojęć: przepis, składnik, krok, kategoria, tag
- [ ] Diagram ER w Mermaid
- [ ] Otwarte pytania rozstrzygnięte, specyfikacja zatwierdzona"

ticket "3. ADR: stos technologiczny" "Komenda: \`/record-decision\`

- [ ] Dostęp do bazy: co najmniej dwa warianty
- [ ] Składnik jako tekst albo ilość, jednostka i nazwa
- [ ] Hosting aplikacji i bazy
- [ ] Decyzje zaakceptowane"

ticket "4. Szkielet aplikacji" "Zależy od: ADR

- [ ] Next.js, TypeScript strict, PostgreSQL w Dockerze
- [ ] Skrypty: typecheck, lint, test, test:e2e
- [ ] CI uruchamia wszystkie cztery
- [ ] Jeden test Playwright przechodzi
- [ ] README: jak uruchomić projekt"

ticket "5. Lista i podgląd przepisu" "Komendy: \`/plan-tasks\`, \`/implement-task\`

Pierwszy pełny przekrój: tabela, zapytanie, ekran.

- [ ] Migracja i przykładowe własne przepisy
- [ ] Lista z kategoriami i podgląd przepisu
- [ ] Stany: ładowanie, pusto, błąd
- [ ] Test E2E: otwarcie przepisu"

ticket "6. Składniki: odznaczanie i kopiowanie" "- [ ] Reguły zgodne z decyzjami z analizy
- [ ] Testy jednostkowe reguł
- [ ] Test E2E: odznacz, skopiuj, sprawdź schowek"

ticket "7. Wyszukiwanie, kategorie i tagi" "- [ ] Szukanie i filtry zgodne ze specyfikacją
- [ ] Filtr zapisany w adresie strony
- [ ] Komunikat, gdy nic nie znaleziono
- [ ] Test E2E: szukanie połączone z tagiem"

ticket "8. Dodawanie, edycja i usuwanie przepisu" "- [ ] Walidacja danych na serwerze
- [ ] Potwierdzenie usunięcia
- [ ] Zachowanie przy edycji przez dwie osoby naraz
- [ ] Test E2E: dodaj, zmień, usuń"

ticket "9. Logowanie tylko dla wybranych osób" "Musi być gotowe, zanim prawdziwe dane trafią do internetu.

- [ ] ADR: sposób logowania
- [ ] Lista dozwolonych adresów e-mail poza kodem
- [ ] Sprawdzenie na serwerze przy każdym odczycie i zapisie
- [ ] Testy E2E: brak logowania i osoba spoza listy nie widzą przepisów"

ticket "10. Import obecnych przepisów" "- [ ] Skrypt czyta plik z legacy/, pliku nie ma w repo
- [ ] Ponowny import nie tworzy duplikatów
- [ ] Liczba przepisów przed i po się zgadza
- [ ] Raport: co się nie zaimportowało"

ticket "11. Testy końcowe i review całości" "Komendy: \`/write-e2e\`, \`/review-against-spec\`

- [ ] Każde kryterium AC ma test
- [ ] Testy przechodzą trzy razy z rzędu bez powtórek
- [ ] Widok na telefonie i obsługa klawiaturą
- [ ] Uwagi z review poprawione"

ticket "12. Wdrożenie na produkcję" "Komenda: \`/prepare-release\`

- [ ] Osobna baza produkcyjna i migracje
- [ ] Sekrety tylko w ustawieniach hostingu
- [ ] noindex
- [ ] Sprawdzone: niezalogowana osoba nic nie widzi
- [ ] Import prawdziwych przepisów dopiero po tym sprawdzeniu"

ticket "13. Kopia zapasowa, monitoring i wersja pokazowa" "- [ ] Automatyczna kopia bazy i próbne odtworzenie
- [ ] Powiadomienie o błędach
- [ ] Osobna wersja demo z własną bazą i własnymi przepisami
- [ ] README z opisem procesu i linkami do specyfikacji i ADR"
