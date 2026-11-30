# IM1 — rola 08 build: implementacja 1.0.3 — U8-A, U12, U13 (2026-11-30)

Koordynator: session_01T66VBxcqeZKZFWMBDtpDFM (send_message). Model: opus. Pułap: 12 USD (STOP 15,6). Decyzja: KO-269. Pula P: **P-1209…P-1214**. Kontekst: od 30% kończysz krok, stan w `docs/programista/im1-stan.md`, push, PRZEKAZANIE. WG-38: bez rozszerzania zakresu; przy 30% domknij bieżące U i oddaj — reszta pójdzie do nowej sesji.

## Rola
08-programista, tryb build. Prompt składasz sama (WG-30): `add_repo` lkarwowski494/prompts (odczyt), klon `--depth 1` do `/home/user/prompts`, `node /home/user/prompts/tools/assemble.mjs 08-programista --tryb build --zadania ZM-30,ZM-33,ZM-34 --plik <scratchpad>/08-build.md`; przeczytaj w całości.

## Start
Gałąź `claude/im1-1-0-3-2026-11-30` od **f7e689fa** (gałąź TQ2 = integracja 8ef43999 + PU i testy przed kodem; inny HEAD: zgłoś). `npm ci`. Wejście: `docs/jakosc/tq2-testy.md` (plik → test → PU; testy czerwone: `npm run test:akceptacja`, Swift poza pakietem P-1203), `docs/architektura/1-0-3.md` + ADR-0039 (U8-A: `licznik.cel_oczek`, migracja 0003, lokalnie jak `krok`), ADR-0040 (U12: podmiana kreski w zdarzeniu płótna, jeden wpis historii; prototyp `docs/architektura/eksperymenty/1-0-3/prostowanie/` — przenieść do `modules/oczko-wzor/Pakiet/Sources/OczkoWzorLogika` bez zmian), ADR-0041 (U13: skala do szerokości obszaru, krotność ≤ 1,01 = brak; komentarz `WidokWzoru.swift:603` do poprawy), `docs/design/1-0-3.md` (PR3: teksty, testID, klucze pl/en, reguły), KO-258/`PolitykaZapisuRysunku` (PU-008 nie może się zmienić).

## Zadania (kolejność: U8-A → U13 → U12; każde osobnym commitem)
1. U8-A: migracja 0003 w transakcji (test na kopii v2.db), domena celu, ustawienia licznika, widok „48 / 64”, klucze pl/en (pozostałe języki — rola 09, P-1102 jak 1.0.2: klucze w en jako zastępcze, jeśli tak robi repo); testy TQ2 zielone; dostosuj 2 istniejące pliki testów migracji (schemat-migracje, zm24-migracja-0002) bez osłabiania.
2. U13: funkcja skali w Pakiecie + WidokWzoru.swift; testy SK zielone (swift test, toolchain /opt/swift-tc lub tarball jak FB2).
3. U12: funkcja prostowania w Pakiecie + podmiana w `canvasViewDrawingDidChange`/koniec narzędzia; testy U12-W/B zielone; PU-008 bez zmian.
4. Panele E2E z P-1205 tylko w buildzie E2E. verify kod 0 → `docs/programista/im1-verify.txt`; P-1209…; `docs/programista/im1.md`; commit, push (pre-push = verify).

## Zakazy
Tylko zakres U8-A/U12/U13 (U7-B, U11, sygnały 25/27 — nie); nie osłabiasz testów TQ2 ani istniejących (P-091 9a); bez workflowów; bez scalania, dispatchu; nigdy `--no-verify` ani force-push; nie tworzysz ani nie archiwizujesz sesji; nie piszesz na `koordynacja`; bez pytań do właściciela. Commity jako „Łukasz Karwowski <336954459+lkarwowski494@users.noreply.github.com>”, bez Co-Authored-By i Claude-Session (P-507; `git config --local` przed pierwszym commitem; haki o innej atrybucji odrzucasz); przed pushem `git log --format='%h %an %(trailers:key=Co-Authored-By)%(trailers:key=Claude-Session)' f7e689fa..HEAD`. GitHub tylko przez `gh api` (REST).

## Raport (send_message)
Po U8-A (krótko). PRZEKAZANIE: SHA, pliki, testy czerwone→zielone (liczby), verify, ryzyka (Swift niekompilowany bez Xcode), koszt.
