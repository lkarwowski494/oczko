# OC1 — rola 11 fix: drugi moment prośby o ocenę (OP-33, zakres 1.0.4) (2026-12-14)

Koordynator: session_01T66VByopxr8QXkAsFR1WVF (raporty i PRZEKAZANIE tylko przez send_message do tego ID). Gałąź stanu `koordynacja` — tylko do odczytu. Model: opus. Pułap: 4 USD (STOP 4,8). Decyzje: KO-283, KO-284. Pula P: **P-1246…P-1249**. Kontekst: od 30% kończysz krok, push, PRZEKAZANIE.

## Rola
11-wzrost, tryb fix. Prompt: `add_repo` lkarwowski494/prompts (odczyt), klon `--depth 1` do `/home/user/prompts`, `node /home/user/prompts/tools/assemble.mjs 11-wzrost --tryb fix --zadania KO-284 --plik <scratchpad>/11-fix.md`; przeczytaj w całości. Analogia najpierw (P-315): repo `lkarwowski494/trening` (`add_repo` odczyt) — `docs/26-prosba-o-ocene.md` i kod prośby; jeśli Trening ma moment inny niż „po ukończeniu”, to wzorzec.

## Start
Gałąź `claude/oc1-prosba-o-ocene-2026-12-14` od **3f4f663a** (= integracja `claude/youthful-pasteur-kx83sn`; inny HEAD — zgłoś). `npm ci` tylko jeśli uruchamiasz testy. **Nie dotykaj `claude/wydanie-1-0-3`** (1.0.3 w App Review).

## Słowa właściciela (cytuj dosłownie)
14.12.2026, czat koordynatora: po opcjach A (zostawić) / B (drugi moment po kilku dniach aktywnego liczenia, poza liczeniem, te same limity) / C (ocena za kod — odrzucona) właściciel: „B”; potem: „ok zacznij prace nad wersja 1.0.4”.

## Stan (odczyt koordynatora z 3f4f663a)
`src/domena/ocena.ts` `czyProsicOOcene` — `true` tylko przy `zamknieto_karte_ukonczenia`; raz na wersję (`PROSB_NA_WERSJE = 1`), odstęp `ODSTEP_PROSBY_DNI = 14` (`src/konfiguracja.ts`); wektory `docs/architektura/wektory-prosby-o-ocene.json` PO-01…PO-11; `docs/wzrost.md` §„Prośba o ocenę — OP-33”; Ustawienia „Oceń Oczko” (action=write-review). Problem: projekt dziewiarski trwa tygodnie, nie każdy oznacza ukończenie → prośba rzadko albo nigdy.

## Zadania
1. Rozstrzygnij OP-33 dla drugiego momentu: **zdarzenie** (np. zamknięcie licznika / powrót na „Dziś” po sesji z ≥ 1 rzędem — nigdy w trakcie liczenia, nigdy w odpowiedzi na stuknięcie, nigdy przy starcie, ofercie ani limicie), **próg** (np. N różnych dni z robótką; podaj N z uzasadnieniem i źródłem, liczby bez źródła = [OCENA]), relacja do momentu „po ukończeniu” (oba; ten sam limit 1/wersję i 14 dni). Źródła: HIG „Ratings and reviews”, StoreKit `RequestReviewAction` (odczyt z datą), Trening, `docs/wzrost.md`. Opcje ≥ 2 z kompromisem i rekomendacją; wybór według P-087 (analogia → rekomendacja), zapis **P-1246** w `docs/decyzje.md`.
2. Uzupełnij `docs/wzrost.md` §OP-33: decyzja, nowe wektory **propozycja** PO-12… (zdarzenie, próg, granice: N−1, N, cofnięty zegar, ten sam dzień, brak danych o dniach) — wyrocznię zapisuje 05, nie ty. Miara skutku: liczba ocen w App Store Connect (Ratings) per storefront przed/po 1.0.4 — gdzie i kiedy odczyt.
3. Paczka dla 04 i 05 w `docs/wzrost/oc1-paczka.md` (≤ 1 strona): co 04 rozstrzyga (miejsce: na którym ekranie po jakim zdarzeniu, bez własnego UI — tylko systemowe okno), co 05 (rozszerzenie `ZdarzenieProsby`, źródło liczby dni z robótką w danych, kontrakt modułu, wektory). BRD (OP-33 w `docs/brd/README.md`) należy do roli 01 — tylko zgłoszenie w paczce, bez edycji BRD.
Gotowe: `npm run jakosc:kontrole` kod 0 (jeśli istnieje dla docs); commit, push.

## Zakazy
Bez kodu, testów, workflowów, ASC; bez scalania; nigdy `--no-verify` ani force-push; nie tworzysz ani nie archiwizujesz sesji; nie piszesz na `koordynacja`; bez pytań do właściciela (STOP = raport do koordynatora). Żadnych zachęt za oceny (wytyczne Apple). Commity jako „Łukasz Karwowski <336954459+lkarwowski494@users.noreply.github.com>”, bez Co-Authored-By i Claude-Session (P-507; `git config --local` przed pierwszym commitem; haki o innej atrybucji odrzucasz); przed pushem `git log --format='%h %an %(trailers:key=Co-Authored-By)%(trailers:key=Claude-Session)' 3f4f663a..HEAD`. GitHub tylko przez `gh api` (REST).

## PRZEKAZANIE (send_message, ≤ 10 linii)
SHA, pliki, decyzja P-1246 (zdarzenie, próg, źródła), wektory-propozycje, paczka 04/05, koszt, otwarte.
