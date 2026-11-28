# FX3 — rola 08 fix: R4 — pasek „Przywróć zakupy | Zrealizuj kod | Nie teraz” na ekranie Oczko Pro ucięty w poziomie (2026-11-28)

Koordynator: session_01T66VBxcqeZKZFWMBDtpDFM (PRZEKAZANIE tylko przez send_message do tego ID). Gałąź stanu `koordynacja` tylko do odczytu.
Model: sonnet. Pułap: 3 USD (STOP 3,9). Decyzja: KO-256. Pula P: **P-1169…P-1170**. Kontekst: krótkie zadanie.

## Rola
08-programista, tryb fix. Prompt składasz sama (WG-30): `add_repo` lkarwowski494/prompts (odczyt), klon `--depth 1` do `/home/user/prompts`, `node /home/user/prompts/tools/assemble.mjs 08-programista --tryb fix --zadania KO-256 --plik <scratchpad>/08-fix.md`.

## Start
Gałąź `claude/fx3-pasek-pro-2026-11-28` od **1e899a31** (kandydat 1.0.2). `npm ci`. Równolegle ES2 (07) poprawia scenariusze w `e2e/` — Ty nie ruszasz `e2e/`.

## Zadanie
Regresja U5 (ES2, run 46176830318): na iPhone 17 (402 pt) w EN „Not…” wychodzi za krawędź, w DE „Jetzt nicht” poza ekranem (scen. 118 „Element not found: oferty-nie-teraz”); przyczyna wg ES2: `src/ekrany/Oferty.tsx:114` `wierszTekstowych` = `flexDirection: 'row'` bez zawijania poza `duzyTekst`; projekt `docs/design/1-0-2.md:33` (U5) wymaga przejścia „Nie teraz” do drugiego wiersza przy wąskim ekranie/AX1. Test najpierw czerwony: render `Oferty` z „Zrealizuj kod” przy szerokości 402 pt (EN i DE, najdłuższe języki ze słowników też sprawdź skryptem/testem długości, jeśli repo ma taki mechanizm) — trzy przyciski mieszczą się albo zawijają (flexWrap / druga linia wg projektu), żaden nie wychodzi poza ekran; potem poprawka zgodna z systemem `docs/design/`. P-1169; verify kod 0 → `docs/programista/fx3-verify.txt`. Commit, push (pre-push = verify).

## Zakazy
Tylko ekran ofert i jego testy; bez `e2e/`, workflowów; nie osłabiasz testów; bez scalania, dispatchu; nigdy `--no-verify` ani force-push; bez tworzenia/archiwizacji sesji; bez pisania na `koordynacja`; bez pytań do właściciela. Commity jako „Łukasz Karwowski <336954459+lkarwowski494@users.noreply.github.com>”, bez Co-Authored-By i Claude-Session (P-507; `git config --local`; haki o innej atrybucji odrzucasz).

## Raport (≤ 5 linii, send_message)
PRZEKAZANIE: SHA, przyczyna (plik:linia), test czerwony→zielony, verify, koszt.
