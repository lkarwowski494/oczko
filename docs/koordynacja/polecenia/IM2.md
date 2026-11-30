# IM2 — rola 08 build: implementacja 1.0.3 — U12 prosta kreska zakreślacza (2026-11-30)

Koordynator: session_01T66VBxcqeZKZFWMBDtpDFM (send_message). Model: opus. Pułap: 13 USD (STOP 17; WG-38 aktualizacja). Decyzja: KO-270. Pula P: **P-1214…P-1217**. Kontekst: od 30% kończysz krok, stan w `docs/programista/im2-stan.md`, push, PRZEKAZANIE.

## Rola
08-programista, tryb build. Prompt składasz sama (WG-30): `add_repo` lkarwowski494/prompts (odczyt), klon `--depth 1` do `/home/user/prompts`, `node /home/user/prompts/tools/assemble.mjs 08-programista --tryb build --zadania ZM-33 --plik <scratchpad>/08-build.md`; przeczytaj w całości.

## Start
Gałąź `claude/im2-u12-2026-11-30` od **c466cd37** (IM1 = TQ2 + U8-A + U13; inny HEAD: zgłoś). `npm ci`. Wejście: `docs/programista/im1-stan.md` § „Następny krok” (kroki U12 spisane przez IM1), `docs/programista/im1.md`, ADR-0040 + `docs/architektura/1-0-3.md` (podmiana kreski w zdarzeniu płótna, jeden wpis historii, reguła echa KR-03), prototyp `docs/architektura/eksperymenty/1-0-3/prostowanie/` (ProstowanieKreski, PolitykaKreski — przenieść do `modules/oczko-wzor/Pakiet/Sources/OczkoWzorLogika` bez zmian), `docs/design/1-0-3.md` (reguła 04 P-1194, wektory U12-W1…W9), `docs/jakosc/tq2-testy.md` (PU-Z17, testy Swift poza pakietem P-1203), KO-258 i `PolitykaZapisuRysunku` (PU-008 i zapis od razu po kresce — bez zmiany zachowania).

## Zadania
1. Przeniesienie funkcji do Pakietu; testy U12 (W/B, KR) czerwone → zielone (`swift test`, toolchain /opt/swift-tc lub tarball swift-6.0.3 ubuntu24.04 jak FB2/IM1).
2. Podmiana w `WidokWzoru.swift` (koniec kreski zakreślacza → odcinek wg reguły; Pen bez zmian), jeden wpis historii, zapis i licznik zakreśleń bez zmian; panel `e2e-wzor-ostatnia-kreska` (tylko build E2E, P-1205); scen. 127, PU-Z17 → PU-372; kontrola zm33-zm34 → tests/adaptery (wg im1-stan.md).
3. verify kod 0 → `docs/programista/im2-verify.txt`; P-1214…; `docs/programista/im2.md`; commit, push. Przegląd ścieżki wrażliwej (zapis rysunku) przez niezależnego subagenta jak IM1.

## Zakazy
Tylko U12; nie osłabiasz testów (P-091 9a), PU-008 bez zmiany wyniku; bez workflowów; bez scalania, dispatchu; nigdy `--no-verify` ani force-push; nie tworzysz ani nie archiwizujesz sesji; nie piszesz na `koordynacja`; bez pytań do właściciela. Commity jako „Łukasz Karwowski <336954459+lkarwowski494@users.noreply.github.com>”, bez Co-Authored-By i Claude-Session (P-507; `git config --local` przed pierwszym commitem; haki o innej atrybucji odrzucasz); przed pushem `git log --format='%h %an %(trailers:key=Co-Authored-By)%(trailers:key=Claude-Session)' c466cd37..HEAD`. GitHub tylko przez `gh api` (REST).

## Raport (send_message)
PRZEKAZANIE: SHA, pliki, testy czerwone→zielone, verify, ryzyka (Swift niekompilowany bez Xcode), koszt.
