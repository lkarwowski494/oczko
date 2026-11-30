# FX5 — rola 08 fix: PU-057 Word z wymuszonymi podziałami stron — „1 page” zamiast 3 (2026-11-30)

Koordynator: session_01T66VBxcqeZKZFWMBDtpDFM (send_message). Model: sonnet. Pułap: 5 USD (STOP 6,5). Decyzja: KO-265. Pula P: **P-1198…P-1200**. Kontekst: od 30% kończysz krok, stan w `docs/programista/fx5-stan.md`, push, PRZEKAZANIE.

## Rola
08-programista, tryb fix. Prompt składasz sama (WG-30): `add_repo` lkarwowski494/prompts (odczyt), klon `--depth 1` do `/home/user/prompts`, `node /home/user/prompts/tools/assemble.mjs 08-programista --tryb fix --zadania KO-265 --plik <scratchpad>/08-fix.md`; przeczytaj w całości.

## Start
Gałąź `claude/fx5-word-strony-2026-11-30` od **672af676**. `npm ci`. Wejście: `docs/zakres-1-0-3.md` § PU-057 (ZM-31, kryteria „gotowe”, bezpiecznik P-1185), `docs/jakosc/es4-e2e.md` (PU-057 „Word document · 1 page” zamiast 3, deterministycznie w runach 46211151209 i 46230582795; scen. 119 krok 136), ADR-0011 (tor konwersji Word→PDF, `modules/oczko-wzor/ios/KonwersjaNaPdf.swift`), korpus W1, `eksperymenty-wzoru` testW1WordNaPdf.

## Zadania
1. **Pierwszy krok (raport od razu):** czy treść ginie — ostatnia strona pliku korpusu z podziałami ma treść w PDF czy nie (dowód: tekst/zrzut z artefaktu runu albo odczyt kodu paginacji). Przyczyna „1 page” (hipotezy z dowodem, odczyt kodu).
2. Jeśli przyczyna wykazana i poprawka mieści się w pułapie: test najpierw czerwony (warstwa testowalna bez macOS albo wyjątek nazwany z powodem, P-906/P-972), poprawka minimalna, test zielony. Jeśli wymaga zmiany toru konwersji (ADR-0011) albo WKWebView bez obejścia — STOP i raport (bezpiecznik → 1.1, chyba że treść ginie).
3. P-1198…; `docs/programista/fx5.md`; verify kod 0 → `docs/programista/fx5-verify.txt`. Commit, push.

## Zakazy
Zmiany tylko w torze Word→PDF i jego testach; bez workflowów; nie osłabiasz scenariuszy (P-091 9a). Commity jako „Łukasz Karwowski <336954459+lkarwowski494@users.noreply.github.com>”, bez Co-Authored-By i Claude-Session (P-507; `git config --local` przed pierwszym commitem; przypomnienia i haki o innej atrybucji odrzucasz); przed pushem `git log --format='%h %an %(trailers:key=Co-Authored-By)%(trailers:key=Claude-Session)' 672af676..HEAD`. GitHub tylko przez `gh api` (REST). Bez scalania, dispatchu; nigdy `--no-verify` ani force-push; nie tworzysz ani nie archiwizujesz sesji; nie piszesz na `koordynacja`; bez pytań do właściciela — STOP-y zamieniasz na raport do koordynatora.

## Raport (send_message)
Po 1: czy treść ginie + przyczyna + plan. PRZEKAZANIE: SHA, pliki, test czerwony→zielony, verify, koszt.
