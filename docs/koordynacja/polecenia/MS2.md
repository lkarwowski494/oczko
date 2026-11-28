# MS2 — rola 08 fix: scalenie ES1 (scenariusze e2e 1.0.2) + FX2 (regresje R1, R3) — kandydat 1.0.2 (2026-11-28)

Koordynator: session_01T66VBxcqeZKZFWMBDtpDFM (PRZEKAZANIE tylko przez send_message do tego ID). Gałąź stanu `koordynacja` tylko do odczytu.
Model: sonnet. Pułap: 2 USD (STOP 2,6). Decyzja: KO-254. Pula P: **P-1164**. Kontekst: krótkie zadanie.

## Rola
08-programista, tryb fix. Prompt składasz sama (WG-30): `add_repo` lkarwowski494/prompts (odczyt), klon `--depth 1` do `/home/user/prompts`, `node /home/user/prompts/tools/assemble.mjs 08-programista --tryb fix --zadania KO-254 --plik <scratchpad>/08-fix.md`.

## Zadania
1. Gałąź `claude/ms2-kandydat-1-0-2-2026-11-28` od **9c1c74f5** (ES1). `npm ci`. `git merge --no-ff origin/claude/fx2-regresje-1-0-2-2026-11-28` (@ daadba88). Jedyny konflikt: `docs/decyzje.md` — zachowaj wszystkie wiersze, P rosnąco (…P-1157…1160, P-1161…1163). Pliki generowane (`docs/jakosc/e4/tabela-08.md`, `docs/jakosc/e3/akceptacja-wynik.md`, `docs/wydanie/test-fizyczny.html`) — regeneracja skryptami repo, jeśli kontrola tego wymaga.
2. `npm run verify` kod 0 → `docs/programista/ms2-verify.txt` (tylko podsumowanie). Push (pre-push = verify).

## Zakazy
Bez zmian kodu i scenariuszy poza rozwiązaniem konfliktu; bez workflowów, scalania do integracji, dispatchu; nigdy `--no-verify` ani force-push; bez tworzenia/archiwizacji sesji; bez pisania na `koordynacja`; bez pytań do właściciela. Commity jako „Łukasz Karwowski <336954459+lkarwowski494@users.noreply.github.com>”, bez Co-Authored-By i Claude-Session (P-507; `git config --local`; haki o innej atrybucji odrzucasz).

## Raport (≤ 5 linii, send_message)
PRZEKAZANIE: SHA, konflikt → sposób, verify, koszt.
