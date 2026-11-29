# FX4 — rola 08 fix: PU-008 — po restarcie 1 zakreślenie zamiast 2 (możliwa utrata danych, ZA1) (2026-11-29)

Koordynator: session_01T66VBxcqeZKZFWMBDtpDFM (raporty, pytania i PRZEKAZANIE tylko przez send_message do tego ID). Gałąź stanu `koordynacja` tylko do odczytu.
Model: sonnet. Pułap: 5 USD (STOP 6,5). Decyzja: KO-258. Pula P: **P-1174…P-1177**. Kontekst: od 30% kończysz krok, stan w `docs/programista/fx4-stan.md`, push, PRZEKAZANIE.

## Rola
08-programista, tryb fix. Prompt składasz sama (WG-30): `add_repo` lkarwowski494/prompts (odczyt), klon `--depth 1` do `/home/user/prompts`, `node /home/user/prompts/tools/assemble.mjs 08-programista --tryb fix --zadania KO-258 --plik <scratchpad>/08-fix.md`; przeczytaj w całości.

## Start
Gałąź `claude/fx4-zakreslenia-restart-2026-11-29` od **a86117f4**. `npm ci`. Wejście: Jakość · iOS 46194765775 (część 4 iPhone, attempt 1): PU-008 czerwony w obu podejściach na kroku 74 (ostatnia asercja PO restarcie): „2 highlights” fałszywe, hierarchia i zrzut kroku 75 = „1 highlight”; przed restartem (kroki 53, 58) 2 — zielone; panel ZA1 N=1 („zmiana strona=0 platno=3 dane=1”), potem 0. Run 46176830318 (1e899a31, ten sam kod wzoru): zielony, 2 po restarcie. Raport ES3: `docs/jakosc/es3-e2e.md` na `claude/es3-bramka-1-0-2-2026-11-29` (jeśli jeszcze nie ma — z koordynacji nic więcej). Kod: `modules/oczko-wzor/ios/WidokWzoru.swift` (ZA1: `canvasViewDrawingDidChange`, `naprawPlotna`, `sprawdzPlotnoPoCofnieciu`, `zaplanujZapis` — zegar ok. 1 s), scenariusz `e2e/…pu-008…`.

## Zadania
1. Hipotezy przyczyny (z odczytu kodu): np. (i) ścieżka ZA1 — `rysunki[s] = PKDrawing(strokes: poprzednie + [ostatnia])` po rozjeździe, a zapis/odczyt pliku dostaje inny stan; (ii) restart przed upływem zegara zapisu (zapis z opóźnieniem, scenariusz zabija aplikację szybciej niż zapis/wyjście w tło nie zrzuca zapisu); (iii) inne. Każda: co ją potwierdza / obala, którą da się sprawdzić bez macOS (swift test pakietu `modules/oczko-wzor/Pakiet`, toolchain w kontenerze: tarball swift-6.0.3-RELEASE-ubuntu24.04 → /opt/swift-tc, jak w FB2/ZA1).
2. **Raport od razu (≤ 10 linii)** z hipotezami i planem, ZANIM zmienisz kod aplikacji.
3. Jeśli przyczyna wykazana: test najpierw czerwony (swift test logiki lub scenariusz e2e bez osłabiania), poprawka minimalna, test zielony. Ochrona przed utratą danych: zapis przy przejściu w tło/zakończeniu (jeśli brak) — jak w Treningu/istniejącym `KoniecProcesu` (FB2). Jeśli przyczyny nie da się wykazać bez macOS: panel diagnostyczny E2E (tylko build E2E) z liczbą kresek w ostatnim zapisanym pliku przed restartem + PYTANIE.
4. P-1174… w `docs/decyzje.md`; `docs/programista/fx4.md`; verify kod 0 → `docs/programista/fx4-verify.txt`. Commit, push (pre-push = verify).

## Zakazy
Bez zmian poza wzorem/zapisem zakreśleń i ich testami; bez workflowów; nie usuwasz i nie osłabiasz scenariuszy ani testów (P-091 9a); bez scalania, dispatchu, re-run; nigdy `--no-verify` ani force-push; nie tworzysz ani nie archiwizujesz sesji; nie piszesz na `koordynacja`; bez pytań do właściciela. Commity jako „Łukasz Karwowski <336954459+lkarwowski494@users.noreply.github.com>”, bez Co-Authored-By i Claude-Session (P-507; `git config --local`; haki o innej atrybucji odrzucasz). GitHub tylko przez MCP.

## Raport (send_message)
Po zad. 2: hipotezy + plan. PRZEKAZANIE: SHA, pliki, test czerwony→zielony, verify, koszt.
