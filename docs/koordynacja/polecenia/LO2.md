# LO2 — rola 09 build: fala tłumaczeń 1.0.3 (klucze U8-A z docs/lokalizacja/oczekujace.json, 33 języki) (2026-12-03)

Koordynator: session_01T66VBxcqeZKZFWMBDtpDFM (send_message). Model: sonnet. Pułap: 6 USD (STOP 7,8). Decyzja: KO-277. Pula P: **P-1231…P-1234**. Kontekst: od 30% kończysz krok, stan w `docs/lokalizacja/lo2-stan.md`, push, PRZEKAZANIE.

## Rola
09-lokalizacja, tryb build, moduły `tlumaczenie,i18n-expo`. Prompt składasz sama (WG-30): `add_repo` lkarwowski494/prompts (odczyt), klon `--depth 1` do `/home/user/prompts`, `node /home/user/prompts/tools/assemble.mjs 09-lokalizacja --tryb build --moduly tlumaczenie,i18n-expo --plik <scratchpad>/09-build.md`; przeczytaj w całości. Wzór procesu: fala LO1 (1.0.2, P-1146…P-1149, `git log --oneline --grep='LO1'`).

## Start
Gałąź `claude/lo2-fala-1-0-3-2026-12-03` od **6895f482** (integracja = 1.0.3 + IM3 + ES6; inny HEAD: zgłoś). `npm ci`. Wejście: `docs/lokalizacja/oczekujace.json` (klucze U8-A z IM1, P-1210), `docs/design/1-0-3.md` (PR3: teksty PL/EN, kontekst, długości, liczba mnoga `licznik.cel_oczek_za_duzo_*`, `licznik.cel_oczek_a11y_*`), `docs/lokalizacja/` (glosariusz, zasady, krytyczne).

## Zadania
1. Przekład kluczy na 33 języki (poza pl/en) w `src/i18n/slowniki/*.json`, długości w granicach (AX5), liczba mnoga (`plural.ts`), terminologia z glosariusza („oczko” = stitch itd.).
2. Przegląd wg modułu (treść krytyczna: kontrola jak w LO1, jeśli klucz jest w `krytyczne.json`).
3. Po fali: `oczekujace.json` pusta, wyjątek P-1210 w testach i18n usunięty tak, by testy wróciły do wymagań „po fali” i bramka `--wydanie` przechodziła — bez osłabiania kontroli.
4. P-1231…; verify kod 0 → `docs/lokalizacja/lo2-verify.txt`; commit, push (pre-push = verify).

## Zakazy
Tylko słowniki, docs lokalizacji i wskazane testy i18n (powrót do „po fali”); bez kodu logiki, workflowów; bez scalania, dispatchu; nigdy `--no-verify` ani force-push; nie tworzysz ani nie archiwizujesz sesji; nie piszesz na `koordynacja`; bez pytań do właściciela. Commity jako „Łukasz Karwowski <336954459+lkarwowski494@users.noreply.github.com>”, bez Co-Authored-By i Claude-Session (P-507; `git config --local` przed pierwszym commitem; haki o innej atrybucji odrzucasz); przed pushem `git log --format='%h %an %(trailers:key=Co-Authored-By)%(trailers:key=Claude-Session)' 6895f482..HEAD`. GitHub tylko przez `gh api` (REST).

## Raport (send_message)
PRZEKAZANIE: SHA, liczba kluczy × języków, przegląd, stan testów „po fali”, verify, koszt.
