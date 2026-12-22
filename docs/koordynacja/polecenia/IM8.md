# IM8 — rola 08 fix: przekodowanie zdjęcia bez priorytetu tła (2026-12-22)

Zleca: koordynator (KO-323, właściciel: „A” — naprawa w 1.0.4). Wykonuje podagent koordynatora, Opus 5.6, wysiłek high. Pula P: **P-1322…P-1326**. Workflowy uruchamia koordynator.

## Wejście
`docs/programista/dg5-zdjecia.md` (gałąź `claude/dg5-zdjecia-2026-12-22`, 348a0416). Przyczyna: `expo-image-manipulator` 57.0.21 zleca pracę jako `Task(priority: .background)`; łatka w `node_modules` nie działa, bo CI linkuje gotowy XCFramework. Dotyczy zdjęć projektu, etykiety włóczki i „Share” (`src/platforma/obrazy.ts`).

## Zadanie
Gałąź `claude/im8-zdjecia-2026-12-22` od **d6630797** (integracja).
1. Sprawdź wszystkie użycia biblioteki i dokładny obecny kontrakt adaptera: format, jakość, zmniejszanie, orientacja, przezroczystość, błędy, sprzątanie plików, usuwanie metadanych (P-219: prywatność — GPS nie może przejść).
2. Testy przed kodem: jednostkowe JS oraz testy Swift w istniejącym zadaniu CI `swift-test` na prawdziwych plikach (8 orientacji EXIF, HEIC, duże zdjęcie, uszkodzony plik, brak metadanych na wyjściu).
3. Własne przekodowanie w module natywnym z priorytetem inicjowanym przez użytkownika, za tym samym adapterem i kontraktem. Oszczędnie z pamięcią przy dużych zdjęciach; bez blokowania wątku głównego. Android/inne platformy: jak dziś albo jawnie opisane.
4. Bibliotekę usuń tylko, jeśli nic jej już nie używa (wraz z licencjami i kontrolami repo).
5. ADR (następny wolny numer; 0044 jest zajęty na gałęzi sondy) i wpisy P.

## Zakazy
Bez zmian scenariuszy e2e, limitów czasu i istniejących asercji; bez zmian wyglądu; bez workflowów, ASC, tagów, scalania, `--no-verify`, force-push, pytań do właściciela. Nie pushować z worktree (KO-322). Repo publiczne: bez danych osobowych, bez nazw konkurencji; zdjęcia testowe własne lub wygenerowane, bez prawdziwych lokalizacji.
