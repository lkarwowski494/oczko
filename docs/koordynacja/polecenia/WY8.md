# WY8 — rola 10 build: protokół 1302, domknięcie 1.0.3 w dokumentach (2026-12-16)

Koordynator: session_01T66VByopxr8QXkAsFR1WVF (raporty i PRZEKAZANIE tylko send_message). `koordynacja` tylko do odczytu. Model: sonnet. Pułap: 4 USD. Decyzje: KO-292, KO-293, KO-294. Pula P: **P-1273…P-1276**. Kontekst: od 30% domykasz krok, push, PRZEKAZANIE.

## Rola
10-wydanie, tryb build (prompt jak WY7: `add_repo` lkarwowski494/prompts, `assemble.mjs 10-wydanie --tryb build --zadania KO-294`). Precedens: `polecenia/WY6.md`, `WY7.md`.

## Fakty (koordynator, sprawdzone)
- Build **1302** = testflight run 30 attempt 2 (49568914156), success 16.12 17:49 UTC, tag `v1.0.4-b1302` → 38033803 (`git ls-remote`). Run 29 odrzucony przez regułę `release` (KO-292), run 30 attempt 1 bez maszyny (KO-293). Buildów 1291 i 1301 nie ma.
- 1.0.3 (1281): zgoda właściciela na wysłanie 14.12 12:39 UTC („Zgoda na wysłanie 1.0.3 (1281) do App Review”); akceptacja Apple 14.12 ok. 18:50 UTC (mail „Review of your submission has been completed. It is now eligible for distribution.”); wydanie automatyczne; właściciel 14.12 ok. 19:05 UTC: „pobralem 1.0.3 - dziala, dane nie przepadly” (z App Store).

## Start
Gałąź `claude/wy8-1-0-4-protokol-2026-12-16` od **38033803** (= `claude/wydanie-1-0-4` = integracja; inny HEAD → zgłoś). `npm ci`, `git fetch --tags`.

## Zadania
1. **Wyjątek KO-293:** `git mv docs/jakosc/test-fizyczny/1301.md 1302.md`; w pliku numer, przebieg (run 30 attempt 2), tag `v1.0.4-b1302`, nota o wyjątku (protokół przemianowany po buildzie; kod buildu = 38033803); linia `Przegląd` w `docs/jakosc/przypadki-uzycia.md` → 1302; `lista-1-0-4.md` §2 i kroki 2–4 zaktualizuj (stan: build zrobiony). Wyniki puste (słowa właściciela przez koordynatora).
2. **Krok 17 listy 1.0.3:** wiersz „Wydanie 1.0.3 (1281)” w `docs/wydanie/dziennik.md` z faktami powyżej; linia „Etap” w `CLAUDE.md` (z datą, wydana 1.0.3, 1.0.4 w TestFlight).
3. `_opis` w `docs/wydanie/metadane/co-nowego-1-0-4.store.json` opisuje 1.0.3 — popraw na 1.0.4 (P-1271, opcja B); test przechodzi.
4. Dowody: `recenzja 1281` kod 0; `recenzja 1302` kod 1 (puste — oczekiwane); katalog kod 0 → `docs/wydanie/wy8-bramka.txt`; `npm run verify` kod 0 → `docs/wydanie/wy8-verify.txt`. Commit(y), push.

## Zakazy
Bez kodu aplikacji; bez workflowów, dispatchu, ASC, tagów; bez scalania; nigdy `--no-verify` ani force-push; bez sesji; bez pisania na `koordynacja`; bez pytań do właściciela (STOP = raport). Commity jako „Łukasz Karwowski <336954459+lkarwowski494@users.noreply.github.com>”, bez Co-Authored-By i Claude-Session (P-507); sprawdź `git log --format='%h %an %(trailers:key=Co-Authored-By)%(trailers:key=Claude-Session)' 38033803..HEAD`. GitHub tylko `gh api` (REST).

## PRZEKAZANIE (send_message, ≤ 8 linii)
SHA, pliki, P-…, dowody (kody), koszt, otwarte.
