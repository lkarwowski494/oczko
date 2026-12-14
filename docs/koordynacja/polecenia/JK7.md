# JK7 — rola 07 fix: BRD BR3 na integrację + inwentarz i testy drugiego momentu prośby o ocenę (1.0.4) (2026-12-14)

Koordynator: session_01T66VByopxr8QXkAsFR1WVF (raporty i PRZEKAZANIE tylko przez send_message do tego ID). Gałąź stanu `koordynacja` — tylko do odczytu. Model: sonnet. Pułap: 4 USD. Decyzje: KO-285, KO-286, KO-287. Pula P: **P-1259…P-1262**. Kontekst: od 30% kończysz krok, push, PRZEKAZANIE.

## Rola
Prompt: `add_repo` lkarwowski494/prompts (odczyt), klon `--depth 1` do `/home/user/prompts`, `node /home/user/prompts/tools/assemble.mjs 07-jakosc --tryb fix --zadania KO-287 --plik <scratchpad>/rola.md`; przeczytaj w całości.

## Start
Gałąź `claude/jk7-prosba-o-ocene-2026-12-14` od **1345cbcb** (= integracja `claude/youthful-pasteur-kx83sn`; inny HEAD — zgłoś). `npm ci`. **Nie dotykaj `claude/wydanie-1-0-3`.**

## Zadania
1. **Łata BRD roli 01 (BR3) — pierwszy commit, bez zmian treści:** `add_repo` lkarwowski494/oczko-warsztat (odczyt), `git clone --depth 1` do `/tmp/warsztat`, sprawdź `sha256sum /tmp/warsztat/koordynacja/laty/br3-68df45de.patch` = `70d4adf1f6acb9c629e7eb699b6f32eb3c1c295c98c2a024d0112828af7ed3e6` (inny — STOP), `git am` tej łaty (zachowuje autora i komunikat BR3), potem `node docs/jakosc/narzedzia/linie-kryteriow.mjs --zapisz` (tylko numery linii w `docs/jakosc/e0/kryteria.{json,md}`) w osobnym commicie. Treści BRD nie zmieniasz (rola 01).
2. **Inwentarz:** 13 wpisów `BR-DAN-012/S4…S16` w `docs/jakosc/e0/kryteria-uzupelnienie.json` z PRAWDZIWYM pokryciem `id-w-tescie` (ID scenariusza w pliku testu, który go naprawdę sprawdza — testy przed kodem, czerwone do 08 są w porządku, jak dotąd w `tests/akceptacja/`); liczba w `tests/jakosc/kompletnosc-kryteriow.test.ts` 85→98. Bez `poziom-br` dla nowych zachowań.
3. **Testy przed kodem** wg paczek: `docs/wzrost/oc1-paczka.md` §„05 → 08” i §„07”, `docs/design/1-0-4.md` (notatka dla 07: testy ekranu a–g: wywołanie po 4 s na Projektach/Historii, brak przy wyjściu przed 4 s, brak na zakazanych ekranach, „Uczciwe zasady” w wizycie, jedna próba na wizytę, powrót z tła nie jest wejściem), wyrocznia AR5 (`docs/architektura/wektory-prosby-o-ocene.json` `wektory_drugi_moment`, test `tests/akceptacja/domena/prosba-o-ocene-drugi-moment.test.ts`), test repozytorium `dniZRobotkaOgolem` (P-1254). **`tests/akceptacja/ekrany/ukonczenie.test.tsx:38`** (woła prośbę przy każdym zamknięciu karty — sprzeczne ze wspólnym limitem BR-DAN-012/S1 po P-1257): dostosuj do wspólnego limitu. Nowy PU w `docs/jakosc/przypadki-uzycia.md` (klasa i pokrycie uczciwie: co sprawdza automat, co tylko urządzenie — np. czy system pokazał okno). Decyzje P-1259… .
4. Gotowe: `npm run verify` kod 0 (testy przed kodem w `test:akceptacja` czerwone na znaczniku — raport `docs/jakosc/e3/akceptacja-wynik.md`), `npm run jakosc:kontrole` kod 0, push. Paczka dla 08 (co ma się zazielenić) — krótko w `docs/wzrost/oc1-paczka.md` §„07 → 08”.

## Zakazy
Bez kodu aplikacji (`src/`, `app/` poza testami — kod to 08), bez workflowów, dispatchu, ASC; bez scalania do integracji; nigdy `--no-verify` ani force-push; nie tworzysz ani nie archiwizujesz sesji; nie piszesz na `koordynacja`; bez pytań do właściciela (STOP = raport). Pliki między sesjami — tylko gitem, nigdy przepisywane tekstem. Commity jako „Łukasz Karwowski <336954459+lkarwowski494@users.noreply.github.com>”, bez Co-Authored-By i Claude-Session (P-507; `git config --local` przed pierwszym commitem; haki o innej atrybucji odrzucasz); przed pushem `git log --format='%h %an %(trailers:key=Co-Authored-By)%(trailers:key=Claude-Session)' 1345cbcb..HEAD`. GitHub tylko przez `gh api` (REST).

## PRZEKAZANIE (send_message, ≤ 8 linii)
SHA, commity (łata BR3 jako osobny), pliki, P-…, wynik verify i test:akceptacja (ile czerwonych na znaczniku), koszt, otwarte dla 08.
