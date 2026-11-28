# FX2 — rola 08 fix: regresje 1.0.2 z e2e (R1 karta „Dziś” w trybie „rząd w trakcie”, R2 „Wpisz numer rzędu”) (2026-11-28)

Koordynator: session_01T66VBxcqeZKZFWMBDtpDFM (raporty, pytania i PRZEKAZANIE tylko przez send_message do tego ID). Gałąź stanu `koordynacja` tylko do odczytu.
Model: sonnet. Pułap: 4 USD (STOP 5,2). Decyzje: KO-253. Pula P: **P-1161…P-1163**. Kontekst: od 30% kończysz krok.

## Rola
08-programista, tryb fix. Prompt składasz sama (WG-30): `add_repo` lkarwowski494/prompts (odczyt), klon `--depth 1` do `/home/user/prompts`, `node /home/user/prompts/tools/assemble.mjs 08-programista --tryb fix --zadania KO-253 --plik <scratchpad>/08-fix.md`; przeczytaj w całości.

## Start
Gałąź `claude/fx2-regresje-1-0-2-2026-11-28` od **3706f1f5** (kandydat 1.0.2). `npm ci`. Równolegle sesja ES1 (07) poprawia scenariusze w `e2e/` na swojej gałęzi — Ty nie ruszasz `e2e/`.

## Zadania (każde: test najpierw czerwony z właściwego powodu, potem kod)
1. **R1 (regresja ZM-21, PU-353, scen. 123):** karta „Pierwszy licznik” na „Dziś” pokazuje „1 row” zamiast „1 current row” (`docs/design/1-0-2.md:21,29`); przyczyna wg ES1: `src/ekrany/Dzis.tsx:121` bierze `licznik.jednostka`/`dzis.gotowe` bez znaczenia, a liczba (:92) = dziergany; skutek szerszy: karta projektu w trybie `w_trakcie` mówi „2 rows done” przy 1 skończonym. Test RNTL: pierwszy licznik `w_trakcie`, skończone 0 → „1” + „current row”; karta projektu `w_trakcie`, skończone 1 → „2” + „current row”, bez „rows done”; tryb `skonczone` bez zmian.
2. **R2 (KO-253, BR-LIC-017/S1 „wpisuje 57 → licznik pokazuje 57”):** „Wpisz numer rzędu” ⟦Enter the row number⟧ w trybie `w_trakcie`: pole wypełnione liczbą z ekranu (nie wartością skończonych, `app/formularz/[rodzaj].tsx:137`), zapis = wpis − 1 (skończone), więc licznik pokazuje dokładnie wpisaną liczbę; tryb `skonczone` bez zmian; granica: wpis 1 w `w_trakcie` → skończone 0 (bez wartości ujemnych). Testy obu trybów.
3. P-1161… w `docs/decyzje.md`; verify kod 0 → `docs/programista/fx2-verify.txt`. Commit, push (pre-push = verify).

## Zakazy
Tylko wskazane ekrany/formularz i testy; bez `e2e/`, workflowów; nie osłabiasz testów; bez scalania, dispatchu; nigdy `--no-verify` ani force-push; nie tworzysz ani nie archiwizujesz sesji; nie piszesz na `koordynacja`; bez pytań do właściciela. Commity jako „Łukasz Karwowski <336954459+lkarwowski494@users.noreply.github.com>”, bez Co-Authored-By i Claude-Session (P-507; `git config --local`; haki o innej atrybucji odrzucasz). GitHub tylko przez MCP.

## Raport (≤ 10 linii, send_message)
PRZEKAZANIE: SHA, R1 i R2 (test czerwony→zielony, plik:linia), verify, koszt.
