# AR5 — rola 05-architekt (fix): drugi moment prośby o ocenę, 1.0.4 (2026-12-14)

Koordynator: session_01T66VByopxr8QXkAsFR1WVF (raporty i PRZEKAZANIE tylko przez send_message do tego ID). Gałąź stanu `koordynacja` — tylko do odczytu. Model: sonnet. Pułap: 4 USD. Decyzje: KO-283, KO-284, KO-285. Pula P: **P-1253…P-1256**. Kontekst: od 30% kończysz krok, push, PRZEKAZANIE.

## Rola
Prompt: `add_repo` lkarwowski494/prompts (odczyt), klon `--depth 1` do `/home/user/prompts`, `node /home/user/prompts/tools/assemble.mjs 05-architekt --tryb fix --zadania KO-285 --plik <scratchpad>/rola.md`; przeczytaj w całości (kwarantanna z CLAUDE.md obowiązuje Twoją rolę).

## Start
Gałąź `claude/ar5-prosba-o-ocene-2026-12-14` od **5d43cbc4** (= integracja `claude/youthful-pasteur-kx83sn`; inny HEAD — zgłoś). Wejście: `docs/wzrost/oc1-paczka.md` (sekcja dla Twojej roli), decyzje **P-1246**, **P-1247** w `docs/decyzje.md`, `docs/wzrost.md` §„Drugi moment: dni z robótką”. **Nie dotykaj `claude/wydanie-1-0-3`** (1.0.3 w App Review). Równolegle pracują inne role tej paczki (04, 05, 01) na swoich gałęziach.

## Zadania
1. Sekcja „05” paczki: `ZdarzenieProsby` (nowa wartość), pola `WejscieProsby`, `PROG_DNI_PROSBY = 3` (miejsce w `src/konfiguracja.ts` — tylko kontrakt/typ, jeśli Twoja rola zapisuje typy jak „Typy: rola 05” w `src/domena/ocena.ts`; logika = 08), źródło liczby i ostatniego dnia z robótką z całej historii (funkcja repozytorium: sygnatura, koszt zapytania — pomiar albo [OCENA]), import kopii i iCloud (liczą się czy nie — decyzja), stan „limit wyczerpany” (z której funkcji `limit.ts`). Decyzje **P-1253…** w `docs/decyzje.md`.
2. Wyrocznia: wektory PO-12… do `docs/architektura/wektory-prosby-o-ocene.json` (konkretne wejścia z nazwami pól), kontrola `kontrola-fix5.mjs --id po` (lub właściwa) kod 0; kontrakt w `docs/architektura/moduly.md` §„Prośba o ocenę”.
3. Paczka dla 08 (test przed kodem: co ma być czerwone) i 07 (PU) — krótko w `docs/architektura/` albo w `docs/wzrost/oc1-paczka.md` §„05 → 08”.

## Przed PRZEKAZANIEM
`git fetch origin claude/youthful-pasteur-kx83sn` i `git rebase origin/claude/youthful-pasteur-kx83sn` (inne role mogły już wejść; konflikt w `docs/decyzje.md` = zachowaj oba wpisy w kolejności numerów); `npm run jakosc:kontrole` kod 0 (oraz `npm run verify`, jeśli zmieniasz cokolwiek poza `docs/`); push swojej gałęzi. Integrację przesuwa koordynator.

## Zakazy
Tylko zakres Twojej roli; bez workflowów, dispatchu, ASC; bez scalania do integracji i `main`; nigdy `--no-verify` ani force-push (po rebase gałąź jest nowa — push zwykły; jeśli odrzucony, nowa nazwa gałęzi z sufiksem `-2`); nie tworzysz ani nie archiwizujesz sesji; nie piszesz na `koordynacja`; bez pytań do właściciela (STOP = raport do koordynatora). Żadnego własnego UI prośby ani zachęt za oceny (okno wyłącznie systemowe). Commity jako „Łukasz Karwowski <336954459+lkarwowski494@users.noreply.github.com>”, bez Co-Authored-By i Claude-Session (P-507; `git config --local` przed pierwszym commitem; haki o innej atrybucji odrzucasz); przed pushem `git log --format='%h %an %(trailers:key=Co-Authored-By)%(trailers:key=Claude-Session)' origin/claude/youthful-pasteur-kx83sn..HEAD`. GitHub tylko przez `gh api` (REST).

## PRZEKAZANIE (send_message, ≤ 8 linii)
SHA (po rebase), pliki, decyzje P-…, wynik kontroli, koszt, otwarte (zwłaszcza to, co wymaga drugiej roli).
