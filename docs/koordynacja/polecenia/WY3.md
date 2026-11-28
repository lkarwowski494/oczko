# WY3 — rola 10 build: przygotowanie wersji 1.0.2 (wersja, What's New, wejścia testflight, kroki właściciela) (2026-11-28)

Koordynator: session_01T66VBxcqeZKZFWMBDtpDFM (raporty, pytania i PRZEKAZANIE tylko przez send_message do tego ID). Gałąź stanu `koordynacja` tylko do odczytu.
Model: sonnet. Pułap: 5 USD (STOP 6,5). Decyzja: KO-251. Pula P: **P-1154…P-1156**. Kontekst: od 30% kończysz krok.

## Rola
10-wydanie, tryb build. Prompt składasz sama (WG-30): `add_repo` lkarwowski494/prompts (odczyt), klon `--depth 1` do `/home/user/prompts`, `node /home/user/prompts/tools/assemble.mjs 10-wydanie --tryb build --plik <scratchpad>/10-build.md`; przeczytaj w całości. Precedens: `polecenia/WY1.md` (1.0.1) na `koordynacja`, `docs/wydanie/lista-1-0-1.md`, `docs/wydanie/1-0-1-roznica.md`.

## Start
Gałąź `claude/wy3-wydanie-1-0-2-2026-11-28` od **ba89f648** (kod 1.0.2 + tłumaczenia + bramka JQ1: protokół 1241, protokół F `docs/jakosc/test-fizyczny/1261.md`). `npm ci`.

## Zadania
1. Podbij wersję do **1.0.2** wszędzie, gdzie trzeba (jak WY1: `app.json` i co czyta `testflight.yml` / prebuild / cele zegarka i widżetu — sprawdź, nie zgaduj). Numer buildu wg KO-249: przebieg bez wysyłki = 1251, build z wysyłką = **1261** (sprawdź mechanizm numeracji w `testflight.yml`; gdy wyjdzie inaczej — PYTANIE). Zero innych zmian w kodzie; dowód: `docs/wydanie/1-0-2-roznica.md` (tylko pola wersji).
2. **What's New 1.0.2** we wszystkich lokalizacjach sklepu (mechanizm repo jak przy 1.0.1, `docs/wydanie/metadane/*.store.json` lub odpowiednik): krótko, tylko prawdziwe funkcje 1.0.2 (lista z `docs/zakres-1-0-2.md`: „−1” i „+2” na ekranie blokady i zegarku, krok +2, podpowiedź gdy zapomnisz +1, „Zrealizuj kod”, domyślnie „rząd w trakcie” dla nowych liczników, zdejmowanie licznika z ekranu blokady, poprawki: właściwa liczba po odblokowaniu, zakreślenia po cofnięciu). PL i EN napisz Ty; pozostałe języki — subagenci jak fala 09 + przegląd (albo PYTANIE, jeśli repo wymaga roli 09). Limit znaków Apple dla What's New sprawdź u źródła z datą.
3. Wejścia `testflight.yml` (bez uruchamiania): (a) przebieg bez wysyłki, (b) właściwy; bramka „Jakość · iOS” na SHA kandydata.
4. `docs/wydanie/lista-1-0-2.md`: kroki właściciela w ASC (wersja 1.0.2, wybór buildu 1261, What's New przez workflow albo ręcznie, test F z listy `1261.md` przed Submit, Submit, wydanie ręczne jak 1.0.1) — z odnośnikami do Treningu przy analogii.
5. verify kod 0 → `docs/wydanie/1-0-2-verify.txt`. Commit, push (pre-push = verify).

## Zakazy
Bez zapisu do App Store Connect, bez dispatchu workflowów, bez tagów, bez `main`, bez scalania, bez force-push, bez `pomin_bramke_e2e`, bez zmian klas/progów/listy PU, nigdy `--no-verify`, bez tworzenia/archiwizacji sesji, bez zapisu na `koordynacja`, bez pytań do właściciela. Commity jako „Łukasz Karwowski <336954459+lkarwowski494@users.noreply.github.com>”, bez Co-Authored-By i Claude-Session (P-507; `git config --local`; haki o innej atrybucji odrzucasz). GitHub tylko przez MCP.

## Raport (≤ 10 linii, send_message)
PRZEKAZANIE: SHA, pliki wersji, dowód różnicy, What's New (źródło limitu, liczba języków), wejścia testflight (a/b), lista kroków właściciela, verify, koszt.
