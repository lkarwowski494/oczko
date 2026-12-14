# WY7 — rola 10 build: przygotowanie wydania 1.0.4 (prośba o ocenę, drugi moment) (2026-12-14)

Koordynator: session_01T66VByopxr8QXkAsFR1WVF (raporty i PRZEKAZANIE tylko przez send_message do tego ID). Gałąź stanu `koordynacja` — tylko do odczytu. Model: sonnet. Pułap: 6 USD. Decyzje: KO-283…KO-289. Pula P: **P-1268…P-1272**. Kontekst: od 30% kończysz krok, push, PRZEKAZANIE.

## Rola
10-wydanie, tryb build. Prompt: `add_repo` lkarwowski494/prompts (odczyt), klon `--depth 1` do `/home/user/prompts`, `node /home/user/prompts/tools/assemble.mjs 10-wydanie --tryb build --zadania KO-289 --plik <scratchpad>/rola.md`; przeczytaj w całości. Precedensy: `polecenia/WY4.md`, `WY5.md` na `koordynacja`; w repo `docs/wydanie/lista-1-0-3.md`, `docs/jakosc/test-fizyczny/1281.md`.

## Start
Gałąź `claude/wy7-wydanie-1-0-4-2026-12-14` od **ee1ddd13** (= integracja; inny HEAD — zgłoś). `npm ci`. **Nie dotykaj `claude/wydanie-1-0-3`** (1.0.3 w App Review; po akceptacji tag `v1.0.3-b1281` zostaje najwyższym tagiem).

## Zadania
1. Wersja **1.0.4** (app.json, package.json/lock, testy wersji — jak WY3/WY4).
2. **Numer buildu i protokół F** (ADR-0014 D3a, KO-249, P-1151): następny `testflight.yml` to run 29 → (a) 1291 bez wysyłki, run 30 → (b) **1301**; protokół `docs/jakosc/test-fizyczny/1301.md`. Katalog PU: linia `Przegląd` od buildu 1281. **Lista dla właściciela zawężona** (fakt: testuje tylko zmiany od swojego ostatniego testu) i **przy każdym punkcie oznaczone, co sprawdził automat (plik testu / scenariusz), a czego automat nie może** — lekcja koordynatora z 14.12 (`stan.md`: właściciel „po co dales mi punkty ktore byly przetestowane automatcznie?”). Uwaga: w TestFlight `isAvailableAsync()` = false (PO-08) — okno oceny na urządzeniu z TestFlight się NIE pokaże; PU-373 nazwij uczciwie (po wydaniu, nie w teście buildu) z rekomendacją. Kontrola 3 bramki dla 1301 czyta protokół **1281** (najwyższy tag) — sprawdź `node scripts/jakosc/bramka-przypadki-uzycia.mjs recenzja 1281` i `POMIN=true … bramka` kod 0 (z pobranymi tagami).
3. **What's New 1.0.4** we wszystkich lokalizacjach sklepu jak 1.0.3 (33 w repo; `sl` w asc-metadane null — bez zmian) + notatka App Review 1.0.4; limity znaków ASC; tłumaczenia jakości jak LO2/WY5; kontrola metadanych kod 0. Treść: prośba o ocenę pada też po kilku dniach liczenia — **w What's New niekoniecznie** (to nie funkcja dla użytkownika); zaproponuj ≥ 2 opcje (np. „poprawki i usprawnienia” vs wzmianka) z rekomendacją, P-…
4. `docs/wydanie/lista-1-0-4.md` (kroki właściciela jak lista-1-0-3: reguła gałęzi `claude/wydanie-1-0-4` w `release`, Approve (a)/(b), test F, wersja 1.0.4 w ASC, notatka, build, Submit) z szacunkami czasu.
5. Gotowe: `npm run verify` kod 0 → `docs/wydanie/wy7-verify.txt`; dowody bramki → `docs/wydanie/wy7-bramka.txt`; commit(y), push.

## Zakazy
Bez kodu aplikacji poza wersją; bez workflowów, dispatchu, ASC, tagów; bez scalania; nigdy `--no-verify` ani force-push; nie tworzysz ani nie archiwizujesz sesji; nie piszesz na `koordynacja`; bez pytań do właściciela (STOP = raport). Wyników testu F nie wpisujesz. Pliki między sesjami tylko gitem. Commity jako „Łukasz Karwowski <336954459+lkarwowski494@users.noreply.github.com>”, bez Co-Authored-By i Claude-Session (P-507; `git config --local`; haki o innej atrybucji odrzucasz); przed pushem `git log --format='%h %an %(trailers:key=Co-Authored-By)%(trailers:key=Claude-Session)' ee1ddd13..HEAD`. GitHub tylko przez `gh api` (REST).

## PRZEKAZANIE (send_message, ≤ 10 linii)
SHA, pliki, P-…, protokół 1301 (liczba punktów dla właściciela, czas), What's New (opcja, lokalizacje), verify/bramka, koszt, otwarte.
