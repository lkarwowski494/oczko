# ES2 — rola 07 fix: czerwone e2e na kandydacie 1.0.2 (Jakość · iOS 46176830318, druga partia) — diagnoza i poprawki scenariuszy (2026-11-28)

Koordynator: session_01T66VBxcqeZKZFWMBDtpDFM (raporty, pytania i PRZEKAZANIE tylko przez send_message do tego ID). Gałąź stanu `koordynacja` tylko do odczytu.
Model: sonnet. Pułap: 6 USD (STOP 7,8). Decyzja: KO-255. Pula P: **P-1165…P-1168**. Kontekst: od 30% kończysz krok, stan w `docs/jakosc/es2-stan.md`, push, PRZEKAZANIE.

## Rola
07-jakosc, tryb fix, moduł `e2e-mobilne`. Prompt składasz sama (WG-30): `add_repo` lkarwowski494/prompts (odczyt), klon `--depth 1` do `/home/user/prompts`, `node /home/user/prompts/tools/assemble.mjs 07-jakosc --tryb fix --moduly e2e-mobilne --zadania KO-255 --plik <scratchpad>/07-fix.md`; przeczytaj w całości.

## Start
Gałąź `claude/es2-e2e-1-0-2-2026-11-28` od **1e899a31** (integracja = kandydat 1.0.2 po ES1 i FX2). `npm ci`. Wejście: run **46176830318** na 1e899a31 (failure, koniec 21:02) — artefakty `e2e-czesc-*-iphone` / `-ipad`; poprzednia partia: `docs/jakosc/es1-e2e.md` (ES1 ostrzegał: Maestro nie biegł, teksty liczone ze skończonych — baner „Back to N”, „N of 40 rows”, historia, cel, całość — mogą wymagać drugiej partii), `docs/jakosc/dg4-e2e.md` (znane: 95 niestabilny/zator, PU-168 wada scenariusza informacyjna), scen. 100 panel ZA1 „stroke mismatches: N”, P-091 9a/10a, KO-253 (R2 wycofane: „Rows already finished” → licznik = wpis+1 w w_trakcie).

## Zadania
1. Lista wszystkich porażek (scenariusz, krok, asercja, zrzut) — końcówki logów i artefakty, nie całe logi. Klasyfikacja każdej: (a) oczekiwany skutek zmiany 1.0.2 (ZM-21 i in.) — scenariusz do poprawy, (b) realna regresja aplikacji, (c) niestabilność/maszyna (z dowodem jak DG4), (d) wada scenariusza.
2. (a) i (d): popraw scenariusze w `e2e/` z odnośnikiem do ZM/P- w komentarzu, bez osłabiania (asercja zmienia wartość oczekiwaną zgodnie z nową regułą, nie znika); zmiana zachowania = PYTANIE.
3. (b): NIE poprawiasz kodu — dla każdej regresji opis z dowodem i propozycja testu najpierw czerwonego dla 08 (raport do koordynatora od razu po wykryciu, nie na końcu).
4. Scen. 100 (PU-008): odczytaj panel „stroke mismatches: N” (ZA1/KO-244): N>0 = hipoteza ZA1 prawdziwa, N=0 przy „3 highlights” = fałszywa → zgłoś.
5. P-1157… w `docs/decyzje.md`; `docs/jakosc/es2-e2e.md` (tabela porażek); verify kod 0 → `docs/jakosc/es2-verify.txt`. Commit, push (pre-push = verify). Bez dispatchu — przebieg iOS na wyniku uruchomi koordynator.

## Zakazy
Bez kodu aplikacji; bez workflowów; nie usuwasz i nie osłabiasz scenariuszy ani testów (P-091 9a: bez ponowień asercji); bez scalania, dispatchu; nigdy `--no-verify` ani force-push; nie tworzysz ani nie archiwizujesz sesji; nie piszesz na `koordynacja`; bez pytań do właściciela. Commity jako „Łukasz Karwowski <336954459+lkarwowski494@users.noreply.github.com>”, bez Co-Authored-By i Claude-Session (P-507; `git config --local`; haki o innej atrybucji odrzucasz). GitHub tylko przez MCP; artefakty pobierasz do scratchpada.

## Raport (≤ 10 linii, send_message)
Po zadaniu 1: liczba porażek per klasa + regresje (b) od razu. PRZEKAZANIE: SHA, poprawione scenariusze, regresje dla 08, scen. 100, verify, koszt.
