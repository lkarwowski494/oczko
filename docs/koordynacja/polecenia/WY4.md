# WY4 — rola 10 build (z zadaniem 07 JAK-19): przygotowanie wydania 1.0.3 — wersja, What's New, protokół F, lista kroków (2026-12-03)

Koordynator: session_01T66VBxcqeZKZFWMBDtpDFM (send_message). Model: sonnet. Pułap: 6 USD (STOP 7,8). Decyzja: KO-278. Pula P: **P-1235…P-1238**. Kontekst: od 30% kończysz krok, stan w `docs/wydanie/wy4-stan.md`, push, PRZEKAZANIE.

## Rola
10-wydanie, tryb build. Prompt składasz sama (WG-30): `add_repo` lkarwowski494/prompts (odczyt), klon `--depth 1` do `/home/user/prompts`, `node /home/user/prompts/tools/assemble.mjs 10-wydanie --tryb build --zadania KO-278 --plik <scratchpad>/10-build.md`; przeczytaj w całości. Precedensy na `koordynacja`: `polecenia/WY3.md` (1.0.2), `polecenia/JQ1.md` (protokół F 1261); w repo: `docs/wydanie/lista-1-0-2.md`, `docs/wydanie/1-0-2-roznica.md`, `docs/jakosc/test-fizyczny/1261.md`.

## Start
Gałąź `claude/wy4-wydanie-1-0-3-2026-12-03` od **cff8cbc1** (gałąź LO2 = integracja 6895f482 + tłumaczenia U8-A; kod 1.0.3 kompletny). `npm ci`. Zakres 1.0.3: `docs/zakres-1-0-3.md` (U8-A, U12, U13, PU-057; U7-B warunkowo — NIE w tym buildzie, wynik próby nieznany; U11 → 1.1), PU F: PU-363, PU-364, PU-365 (+ PU-057 punkt F z zakresu), `docs/jakosc/es6-e2e.md` (znane informacyjne).

## Zadania
1. Pola wersji 1.0.2 → 1.0.3 (jak WY3: app.json, pakiety, zegarek, widżet), dowód różnicy skryptem `scripts/wydanie/roznica-wersji.mjs` (baza: cff8cbc1) → `docs/wydanie/1-0-3-roznica.md`.
2. „What's New” 1.0.3 w `docs/wydanie/metadane/co-nowego-1-0-3.store.json` (+ en.store.json) — tylko to, co jest w buildzie (U8-A, U12, U13, poprawka Worda); bez obietnic U7-B/U11; limity znaków; notatka dla App Review 1.0.3.
3. Protokół F kandydata: `docs/jakosc/test-fizyczny/<N>.md` — numer N z ADR-0014/KO-249 (`run_number × 10 + attempt + przesunięcie`): UWAGA — przebiegi próby U7-B (PB2, ten sam `testflight.yml`) też zwiększają `run_number`; zapisz regułę i ryzyko (jak P-1151), zaproponuj N dla dwóch kolejności (najpierw kandydat / najpierw próba). Treść: PU-363, PU-364 (palec iPhone+iPad; „kreska B tuż po kresce A” — ES5/ES6), PU-365, PU-057 (3 pliki Word), aktualizacja 1.0.2→1.0.3 bez utraty danych (migracja 0003), ok. 20–30 min.
4. **Bramka przypadków:** kontrola 3 czyta protokół poprzedniego wysłanego buildu = **1261 (pusty — właściciel nie zrobił testu F)**. Opisz skutek (build 1.0.3 zablokowany do wypełnienia 1261) i opcje (A: właściciel robi F 1261 przed buildem 1.0.3; B: wyjątek nazwany jak P-1207 — tylko gdy 1.0.2 nie pójdzie do recenzji; C: inne) — decyzja koordynatora/właściciela, nie Twoja.
5. `docs/wydanie/lista-1-0-3.md` — kroki właściciela (wzór lista-1-0-2), gałąź wydania na SHA z zieloną bramką (KO-262), zgody. P-1235…; verify kod 0 → `docs/wydanie/wy4-verify.txt`; commit, push.

## Zakazy
Bez kodu logiki; bez workflowów; bez dispatchu, ASC, tagów; bez scalania; nigdy `--no-verify` ani force-push; nie tworzysz ani nie archiwizujesz sesji; nie piszesz na `koordynacja`; bez pytań do właściciela. Commity jako „Łukasz Karwowski <336954459+lkarwowski494@users.noreply.github.com>”, bez Co-Authored-By i Claude-Session (P-507; `git config --local` przed pierwszym commitem; haki o innej atrybucji odrzucasz); przed pushem `git log --format='%h %an %(trailers:key=Co-Authored-By)%(trailers:key=Claude-Session)' cff8cbc1..HEAD`. GitHub tylko przez `gh api` (REST).

## Raport (send_message)
PRZEKAZANIE: SHA, pliki, numer N (warianty), skutek pustego protokołu 1261 z opcjami, verify, koszt.
