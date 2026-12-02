# ES5 — rola 07 fix: bramka czerwona na 1.0.3 f45a1a24 (Jakość · iOS 46843622173 attempt 2) — BR-DAN-006/S1 i BR-WZR-008/S1 (2026-12-02)

Koordynator: session_01T66VBxcqeZKZFWMBDtpDFM (send_message). Model: sonnet. Pułap: 6 USD (STOP 7,8). Decyzja: KO-273. Pula P: **P-1219…P-1222**. Kontekst: od 30% kończysz krok, stan w `docs/jakosc/es5-stan.md`, push, PRZEKAZANIE.

## Rola
07-jakosc, tryb fix, moduł `e2e-mobilne`. Prompt składasz sama (WG-30): `add_repo` lkarwowski494/prompts (odczyt), klon `--depth 1` do `/home/user/prompts`, `node /home/user/prompts/tools/assemble.mjs 07-jakosc --tryb fix --moduly e2e-mobilne --zadania KO-273 --plik <scratchpad>/07-fix.md`; przeczytaj w całości.

## Start
Gałąź `claude/es5-bramka-1-0-3-2026-12-02` od **f45a1a24** (integracja = 1.0.3: U8-A migracja 0003 + cel w kopii/archiwum, U13 skala, U12 podmiana kreski zakreślacza w WidokWzoru.swift, FX5). `npm ci`. Wejście: run **46843622173 attempt 2** — build zielony (Swift kompiluje), cz. 1–3 iPhone i iPad zielone, **cz. 4 iPhone czerwona** w bramce: `08-br-dan-006-s1-eksport-import` („Harbor” is visible fałszywe, 5m 19s) i `26-br-wzr-008-s1-zakreslenie` („1 highlight” po restarcie fałszywe). Informacyjnie w cz. 2: PU-292 „2 highlights” fałszywe (wcześniej padał na `licznik-wzor`); PU-372 (U12) i PU-367 (U8-A) zielone; PU-057 zielony. Odniesienie: run 46211151209 attempt 2 (3258b386 = 1.0.2) — te dwa zielone. Artefakt `e2e-czesc-4-iphone` (attempt 2; pobierz do scratchpada, rozpakuj tylko katalogi tych scenariuszy), `e2e-czesc-2-iphone` dla PU-292. Kod zmian: `git diff 8ef43999 f45a1a24 -- src modules` (IM1, IM2), `docs/programista/im1.md`, `im2.md`.

## Zadania
1. Dla obu: krok, asercja, zrzut, hierarchia, panele E2E (`e2e-wzor-rozjazdy` „saved:”, `e2e-wzor-ostatnia-kreska`); klasyfikacja (b) regresja 1.0.3 (wskaż zmianę: U12 podmiana/zapis — PU-008/KO-258; U8-A archiwum/import — migracja 0003, kopia) albo (c) maszyna z dowodem jak ES3/ES4. **Raport od razu po klasyfikacji (≤ 10 linii)** — regresja = utrata danych, priorytet.
2. (b): NIE poprawiasz kodu — opis z dowodem + test najpierw czerwony dla 08 (warstwa testowalna bez macOS, jeśli się da).
3. P-1219…; `docs/jakosc/es5-e2e.md`; verify kod 0 → `docs/jakosc/es5-verify.txt`; commit, push.

## Zakazy
Bez kodu aplikacji; bez workflowów; nie osłabiasz scenariuszy (P-091 9a); bez scalania, dispatchu, re-run; nigdy `--no-verify` ani force-push; nie tworzysz ani nie archiwizujesz sesji; nie piszesz na `koordynacja`; bez pytań do właściciela. Commity jako „Łukasz Karwowski <336954459+lkarwowski494@users.noreply.github.com>”, bez Co-Authored-By i Claude-Session (P-507; `git config --local` przed pierwszym commitem; haki o innej atrybucji odrzucasz); przed pushem `git log --format='%h %an %(trailers:key=Co-Authored-By)%(trailers:key=Claude-Session)' f45a1a24..HEAD`. GitHub tylko przez `gh api` (REST).
