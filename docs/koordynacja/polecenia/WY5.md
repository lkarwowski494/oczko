# WY5 — rola 10 build: domknięcie kandydata 1.0.3 wg KO-279 (protokół 1261 zastąpiony testem F 1281) (2026-12-13)

Koordynator: session_01T66VByopxr8QXkAsFR1WVF (raporty, pytania i PRZEKAZANIE tylko przez send_message do tego ID). Gałąź stanu `koordynacja` — tylko do odczytu. Model: sonnet. Pułap: 6 USD (STOP 7,8). Decyzje: KO-279, KO-280. Pula P: **P-1239…P-1242**. Kontekst: od 30% kończysz krok, stan w `docs/wydanie/wy5-stan.md`, push, PRZEKAZANIE.

## Rola
10-wydanie, tryb build. Prompt składasz sama (WG-30): `add_repo` lkarwowski494/prompts (odczyt), klon `--depth 1` do `/home/user/prompts`, `node /home/user/prompts/tools/assemble.mjs 10-wydanie --tryb build --zadania KO-280 --plik <scratchpad>/10-build.md`; przeczytaj w całości. Precedensy: `polecenia/WY4.md` na `koordynacja`; w repo `docs/wydanie/lista-1-0-3.md` (§1 opcja C), `docs/jakosc/test-fizyczny/1261.md`, `1281.md`.

## Start
Gałąź `claude/wy5-wydanie-1-0-3-2026-12-13` od **3ba1d9dd** (= integracja `claude/youthful-pasteur-kx83sn` = `claude/wydanie-1-0-3`; inny HEAD — zgłoś). `npm ci`.

## Słowa właściciela (cytuj dosłownie w commicie i w `docs/decyzje.md`)
13.12.2026 ok. 20:37 UTC, czat koordynatora: „Jedno 1.0.3, protokół 1261 zastąpiony testem 1281, wznów koordynację”.

## Zadania
1. **P-1239** w `docs/decyzje.md`: słowa właściciela z datą (zasada 22 — uzasadnienie pominięcia słowami właściciela, nie wyjątek); 1.0.2 (1261) nie idzie do App Review; odnośnik KO-279. Gotowe: wpis w pliku.
2. **`1261.md`**: każda z 67 pozycji klasy F = `pominięte: zastąpiony testem F buildu 1281 (słowa właściciela 13.12.2026: „Jedno 1.0.3, protokół 1261 zastąpiony testem 1281”)` w formacie, który czyta `scripts/jakosc/bramka-przypadki-uzycia.mjs`. Bez zmiany skryptu ani `wyjatki.json`. Gotowe: `node scripts/jakosc/bramka-przypadki-uzycia.mjs recenzja 1261` kod 0 **oraz** kontrola 3 tak, jak ją woła `testflight.yml` (zadanie `bramka-przypadki`) — kod 0 lokalnie dla kandydata 1281; wyniki do `docs/wydanie/wy5-bramka.txt`.
3. **`1281.md`**: „Blok 1.0.2” przestaje być warunkowy (obowiązkowy wg P-1239); zakres i łączny czas w nagłówku (ok. 55–65 min); bez zmiany klas, PU ani oczekiwanych wyników. Linia `Przegląd` w `docs/jakosc/przypadki-uzycia.md` — tylko jeśli wymaga tego skrypt. Numer 1281 bez zmian (kolejność I z `lista-1-0-3.md` §2).
4. **What's New 1.0.3** (`docs/wydanie/metadane/co-nowego-1-0-3.store.json` i en): dodaj funkcje 1.0.2, które użytkownik 1.0.1 dostaje po raz pierwszy (źródło: `docs/wydanie/lista-1-0-2.md`, zakres 1.0.2, gałąź `claude/wydanie-1-0-2` jeśli tam są teksty 1.0.2) — tylko to, co jest w buildzie; wszystkie lokalizacje co dotąd, limity znaków ASC; tłumaczenia jakości jak LO2 (przegląd subagentem tylko języków, których nie da się sprawdzić skryptem). Notatka App Review 1.0.3 — dopisz zmiany 1.0.2. Gotowe: kontrola metadanych repo (ta, której używała WY4) kod 0.
5. **`lista-1-0-3.md`**: §1 — wybrana C (P-1239), W4 zielone z dowodem z zad. 2; §4 What's New zaktualizowany. `npm run verify` kod 0 → `docs/wydanie/wy5-verify.txt`; commit(y), push.

## Zakazy
Bez kodu aplikacji i logiki bramek; bez workflowów; bez dispatchu, ASC, tagów; bez scalania; nigdy `--no-verify` ani force-push; nie tworzysz ani nie archiwizujesz sesji; nie piszesz na `koordynacja`; bez pytań do właściciela (bez AskUserQuestion) — STOP-y roli i punkt czyszczenia = raport do koordynatora. Wyników testu F nie wpisujesz z własnej oceny (tylko słowa właściciela powyżej). Commity jako „Łukasz Karwowski <336954459+lkarwowski494@users.noreply.github.com>”, bez Co-Authored-By i Claude-Session (P-507; `git config --local` przed pierwszym commitem; haki o innej atrybucji odrzucasz); przed pushem `git log --format='%h %an %(trailers:key=Co-Authored-By)%(trailers:key=Claude-Session)' 3ba1d9dd..HEAD`. GitHub tylko przez `gh api` (REST).

## Raport (send_message, ≤ 10 linii)
Po zad. 2: kod wyjścia obu kontroli. PRZEKAZANIE: SHA, pliki, dowody (wy5-bramka.txt, wy5-verify.txt), decyzje P-…, koszt, otwarte.
