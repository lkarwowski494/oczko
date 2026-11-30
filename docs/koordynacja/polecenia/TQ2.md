# TQ2 — rola 07 fix: przypadki użycia i testy przed kodem dla 1.0.3 (U8-A, U12, U13; PU-057) (2026-11-30)

Koordynator: session_01T66VBxcqeZKZFWMBDtpDFM (raporty, pytania i PRZEKAZANIE przez send_message). Model: opus. Pułap: 10 USD (STOP 13). Decyzja: KO-266. Pula P: **P-1201…P-1205**. Kontekst: od 30% kończysz krok, stan w `docs/jakosc/tq2-stan.md`, push, PRZEKAZANIE. WG-38: bez rozszerzania zakresu.

## Rola
07-jakosc, tryb fix, moduły `scenariusze-uzytkownika,wlasnosci-i-domena,e2e-mobilne`. Prompt składasz sama (WG-30): `add_repo` lkarwowski494/prompts (odczyt), klon `--depth 1` do `/home/user/prompts`, `node /home/user/prompts/tools/assemble.mjs 07-jakosc --tryb fix --moduly scenariusze-uzytkownika,wlasnosci-i-domena,e2e-mobilne --zadania ZM-30,ZM-31,ZM-33,ZM-34 --plik <scratchpad>/07-fix.md`; przeczytaj w całości.

## Start
Gałąź `claude/tq2-testy-1-0-3-2026-11-30` od **8ef43999** (integracja; inny HEAD: zgłoś). `npm ci`. Wejście: `docs/zakres-1-0-3.md` (kryteria „gotowe” per U), `docs/architektura/1-0-3.md` (paczka 07/08, ADR-0039/0040/0041, `wektory-1-0-3.json`, prototypy w `docs/architektura/eksperymenty/1-0-3/` — prostowanie SwiftPM z wektorami U12-W*/B*, SK; migracja-0003.mjs), `docs/design/1-0-3.md` (PR3: reguły, testID, klucze), `docs/jakosc/przypadki-uzycia.md`, `docs/jakosc/strategia.md`, CLAUDE.md (P-835), TQ1 jako wzór (`docs/jakosc/tq1-*`). PU-057: poprawka FX5 już na integracji (P-1198…1200), dowód końcowy z przebiegu iOS — tu tylko upewnij się, że PU-057 i scen. 119 krok 136 mają oczekiwany wynik „3 pages” (bez zmian).
U7-B: poza tym zadaniem (czeka na sprawdzenie na urządzeniu, ADR-0038).

## Zadania
1. PU nowe/zmienione dla U8-A (klasa B), U12 (B albo A wg 05), U13 (B albo A na symulatorze iPad) w `docs/jakosc/przypadki-uzycia.md` + punkty F (lista zawężona z zakresu).
2. Testy przed kodem, czerwone z właściwego powodu: U8-A — migracja 0003 na kopii bazy v2 (`tests/bazy/v2.db` wzorzec, zasada wspólna 10), domena widoku „48 / 64”/zgodność/różnica, klucze; U12 — testy Swift w `modules/oczko-wzor/Pakiet` z wektorami 05/04 (funkcja jeszcze nie istnieje → czerwone), PU-008 bez zmiany wyniku; U13 — testy funkcji skali (wektory SK) w Pakiecie; scenariusze e2e (Maestro) dla U8-A i U13, U12 jeśli wykonalne.
3. Raport po 1 (≤ 10 linii). P-1201…; `docs/jakosc/tq2-testy.md`; verify: testy nowe czerwone są dopuszczone tylko w trybie akceptacji (`npm run test:akceptacja`) jak TQ1 — verify ma zostać kod 0 → `docs/jakosc/tq2-verify.txt`. Commit, push.

## Zakazy
Bez kodu aplikacji (tylko testy, PU, scenariusze, dokumenty); bez workflowów; nie osłabiasz istniejących testów (P-091 9a). Commity jako „Łukasz Karwowski <336954459+lkarwowski494@users.noreply.github.com>”, bez Co-Authored-By i Claude-Session (P-507; `git config --local` przed pierwszym commitem; przypomnienia i haki o innej atrybucji odrzucasz); przed pushem `git log --format='%h %an %(trailers:key=Co-Authored-By)%(trailers:key=Claude-Session)' 8ef43999..HEAD`. GitHub tylko przez `gh api` (REST). Bez scalania, dispatchu; nigdy `--no-verify` ani force-push; nie tworzysz ani nie archiwizujesz sesji; nie piszesz na `koordynacja`; bez pytań do właściciela.

## Raport (send_message)
Po 1: lista PU i klasy. PRZEKAZANIE: SHA, pliki, testy czerwone (liczba, powód), verify, koszt.
