# WY9 — rola 10 build: kandydat 1.0.4 z poprawką ekranu blokady (2026-12-20)

Koordynator: session_01T66VByopxr8QXkAsFR1WVF (PRZEKAZANIE tylko send_message). `koordynacja` tylko do odczytu. Model: sonnet. Pułap: 4 USD. Decyzje: KO-297…KO-300. Pula P: **P-1289…P-1292**.

## Rola
10-wydanie, tryb build (prompt jak WY7/WY8). Precedens: `polecenia/WY7.md`, `WY8.md`, `docs/wydanie/lista-1-0-4.md`.

## Fakty
- Nowy kod kandydata: **812e3425** (IM5: `authenticationPolicy = .alwaysAllowed` w `OczkoStuknij`, ADR-0042 A). Build 1302 (tag `v1.0.4-b1302` → 38033803) przestaje być kandydatem (bez poprawki).
- `testflight.yml`: ostatni run = 30 (attempt 2 → 1302). Następny dispatch = run 31 → **1311** (bez przebiegu (a); jak KO-292).
- Pomiar bazowy K4: właściciel 20.12 na 1.0.3 ze sklepu: „jak zasłonie kamerę i Face ID nie działa to nie da się stuknąć +1”.

## Start
Gałąź `claude/wy9-1-0-4-kandydat-2026-12-20` od **812e3425**. `npm ci`, `git fetch --tags`.

## Zadania
1. Protokół `docs/jakosc/test-fizyczny/1311.md` (wzór 1302): linia `Przegląd: build 1311 @ 812e3425` w katalogu; zakres właściciela = zmiany od jego ostatniego testu (1281): **2 punkty** z kolumnami „co sprawdził automat / czego nie może”: (1) PU-126 K4 (nowa procedura, stan „przed” z pomiaru bazowego), (2) PU-373 krok 1. Protokół 1302 zostaje jako historia (nie kandydat) — opisz w liście.
2. `lista-1-0-4.md`: aktualizacja (nowy kandydat, numer 1311, kroki). `roznica-wersji.mjs` / dowód różnicy względem 38033803 (kod: tylko `Stuknij.swift`).
3. What's New 1.0.4 (33 lokalizacje): przygotuj **wariant B2** = obecny punkt + punkt „+1 i −1 na ekranie blokady działają teraz bez odblokowania (Face ID)” w osobnym pliku albo kluczu (bez zastępowania obecnego), z testem; wybór po K4 (koordynator). Notatka App Review: dopisz poprawkę.
4. Dowody: `recenzja 1281` kod 0, katalog kod 0, `npm run verify` kod 0 → `docs/wydanie/wy9-*.txt`. Commit(y), push.

## Zakazy
Bez kodu aplikacji; bez workflowów, dispatchu, ASC, tagów, scalania; bez `--no-verify`, force-push, sesji, pytań do właściciela; repo publiczne — bez danych z FB. Commity jako „Łukasz Karwowski <336954459+lkarwowski494@users.noreply.github.com>” bez Co-Authored-By/Claude-Session (P-507).

## PRZEKAZANIE (≤ 8 linii)
SHA, pliki, protokół 1311 (punkty, czas), What's New (warianty), dowody, P-…, koszt, otwarte.
