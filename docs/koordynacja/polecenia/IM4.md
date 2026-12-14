# IM4 — rola 08 fix: kod drugiego momentu prośby o ocenę (1.0.4) (2026-12-14)

Koordynator: session_01T66VByopxr8QXkAsFR1WVF (raporty i PRZEKAZANIE tylko przez send_message do tego ID). Gałąź stanu `koordynacja` — tylko do odczytu. Model: sonnet. Pułap: 6 USD. Decyzje: KO-287, KO-288. Pula P: **P-1263…P-1267**. Kontekst: od 30% kończysz krok, push, PRZEKAZANIE.

## Rola
Prompt: `add_repo` lkarwowski494/prompts (odczyt), klon `--depth 1` do `/home/user/prompts`, `node /home/user/prompts/tools/assemble.mjs 08-programista --tryb fix --zadania KO-288 --plik <scratchpad>/rola.md`; przeczytaj w całości.

## Start
Gałąź `claude/im4-prosba-o-ocene-2026-12-14` od **17260ee0** (= integracja `claude/youthful-pasteur-kx83sn`; inny HEAD — zgłoś). `npm ci`. **Nie dotykaj `claude/wydanie-1-0-3`** (1.0.3 w App Review).

## Wejście
`docs/wzrost/oc1-paczka.md` §„05 → 08” i §„07 → 08”; `docs/design/1-0-4.md` (P-1250, P-1251); kontrakt `docs/architektura/moduly.md` §„Prośba o ocenę → Drugi moment” (P-1253…P-1256); BRD BR-DAN-012 S4–S16; testy przed kodem (`npm run test:akceptacja` — 119 czerwonych na znaczniku: domena 44, dni-z-robotka-ogolem 13, przypadek użycia 21, wizyta 41); propozycja kształtu 07 (P-1260: `src/ekrany/prosba-wizyty.ts`, `prosbaNaSpokojnymEkranie`) — możesz zmienić bez osłabienia asercji.

## Zadania
1. Kod: gałąź `wejscie_na_spokojny_ekran` w `czyProsicOOcene`, `dniZRobotkaOgolem` (repozytorium, z LIMIT wg P-1254), przypadek użycia prośby drugiego momentu, znacznik wizyty (AppState, P-1251) i podpięcie zakładek Projekty/Historia z opóźnieniem `OPOZNIENIE_PROSBY_MS` i anulowaniem (P-1250). Bez nowego UI, tekstów i kluczy i18n; okno tylko systemowe.
2. Testy przed kodem przenieś do zestawu stałego (jak dotąd w partiach 08), wszystkie zielone; ścieżki w `docs/jakosc/e0/kryteria-uzupelnienie.json` zaktualizuj; PU-Z19 → PU-374 w katalogu; asercji nie osłabiasz (zmiana asercji tylko z uzasadnieniem i decyzją P-…).
3. Rozstrzygnij [DO USTALENIA] z paczki, które są w Twojej roli (stan nietypowy a próba wizyty, zerowanie wizyty przez AppState) — P-…; resztę (pomiar na urządzeniu, E2E i requestReview) zostaw jako otwarte w raporcie.
4. Gotowe: `npm run verify` kod 0, `npm run test:akceptacja` — 0 czerwonych dla prośby drugiego momentu, `npm run typecheck` kod 0; commit(y), push. Push zmienia `src/`/`app/` → uruchomi Jakość · iOS (nie czekaj na nią; wynik oceni koordynator).

## Zakazy
Bez workflowów, dispatchu, ASC; bez zmiany wersji aplikacji (1.0.4 ustawia 10); bez scalania do integracji; nigdy `--no-verify` ani force-push; nie tworzysz ani nie archiwizujesz sesji; nie piszesz na `koordynacja`; bez pytań do właściciela (STOP = raport). Pliki między sesjami tylko gitem. Commity jako „Łukasz Karwowski <336954459+lkarwowski494@users.noreply.github.com>”, bez Co-Authored-By i Claude-Session (P-507; `git config --local` przed pierwszym commitem; haki o innej atrybucji odrzucasz); przed pushem `git log --format='%h %an %(trailers:key=Co-Authored-By)%(trailers:key=Claude-Session)' 17260ee0..HEAD`. GitHub tylko przez `gh api` (REST).

## PRZEKAZANIE (send_message, ≤ 8 linii)
SHA, pliki, P-…, verify/typecheck/test:akceptacja, koszt (get_session), otwarte.
