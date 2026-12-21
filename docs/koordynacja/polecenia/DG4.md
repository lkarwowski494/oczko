# DG4 — rola 08 fix: dlaczego e2e sondy AlarmKit jest czerwone (2026-12-21)

Koordynator: session_01T66VByopxr8QXkAsFR1WVF (PRZEKAZANIE tylko send_message). `koordynacja` tylko do odczytu. Model: sonnet. Pułap: 4 USD. Decyzja: KO-317. Pula P: **P-1314…P-1317**. Kontekst: od 30% domykasz krok, push, PRZEKAZANIE.

## Rola
08-programista, tryb fix (prompt: `add_repo` lkarwowski494/prompts, `assemble.mjs 08-programista --tryb fix --zadania KO-317`).

## Fakty
- Gałąź sondy `claude/sonda-alarmkit-2026-12-21` (HEAD 323254d7; kod sondy ADR-0044 §2 z IM7 + WY10), baza a48b278c = kod 129510c1 (+ dokumenty). Na 129510c1 Jakość · iOS 50651655957 był w pełni zielony; na integracji d6630797 (L2) też.
- Sonda, przebieg 50763454532 (e9e62e60, attempt 2), e2e część 4 iphone (job 156685513811) ✗: BR-DAN-006/S1 (`eksport-wynik`), PU-135 AX5, PU-066 („Tap a row to place your marker.” niewidoczne), PU-168 (licznik ≠ 3).
- Po poprawce 323254d7 (`panelE2e={E2E ? panelE2e : <PanelSondy />}`) przebieg 50796880773: część 4 ✓, 2 ✓, ipad ✓; **część 3 iphone (job 156779636646) ✗**: PU-292 (`licznik-wzor` niewidoczny), PU-288 (`zdjecia-miniatura`, potem arkusz udostępniania), PU-358 (`licznik-plus` z „+2” niewidoczny); część 1 „not acquired”. Artefakty: `e2e-czesc-3-iphone` (17447315026), `oczko-sim-app` (17438371525).
- Scenariusze z asercją licznika nie są ponawiane (P-091 10a) — nie „przepychamy” ponowieniem.

## Zadanie
1. Ustal przyczynę z logów i artefaktów (`gh api repos/lkarwowski494/oczko/actions/jobs/<id>/logs`, `.../actions/artifacts/<id>/zip`): zrzuty Maestro przy błędzie, kolejność scenariuszy, co różni build sondy od 129510c1 w trybie E2E (moduł natywny `oczko-sonda-alarmkit` w ExpoModulesProvider, `app.json`, Pakiet widżetu, czas startu, okna systemowe). Odróżnij: wina sondy / niestabilność maszyny-symulatora (dowód: te same scenariusze na innych przebiegach) — z pewnością i dowodem.
2. Jeśli wina sondy: najmniejsza poprawka na gałęzi sondy (bez zmian scenariuszy i testów; nie osłabiasz), verify, push. Jeśli niestabilność: nic nie zmieniaj, opisz dowód.
3. Wynik w PRZEKAZANIU; dokument krótki w `docs/programista/dg4-e2e-sondy.md` na gałęzi sondy.

Start: gałąź `claude/sonda-alarmkit-2026-12-21` (commit na niej). Zakazy: bez workflowów (dispatch/rerun robi koordynator), ASC, tagów, scalania, `--no-verify`, force-push, sesji, pytań do właściciela. Commity jako „Łukasz Karwowski <336954459+lkarwowski494@users.noreply.github.com>” bez Co-Authored-By/Claude-Session (P-507).

## PRZEKAZANIE (≤ 8 linii)
SHA, przyczyna (pewność + dowód: plik/linia logu/zrzut), poprawka (diff) albo „bez zmian”, verify, P-…, koszt, otwarte.
