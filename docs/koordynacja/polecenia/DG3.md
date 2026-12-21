# DG3 — rola 05: wykonalność +1 z ekranu blokady przez AlarmKit (2026-12-21)

Koordynator: session_01T66VByopxr8QXkAsFR1WVF (PRZEKAZANIE tylko send_message). `koordynacja` tylko do odczytu. Model: opus. Pułap: 4 USD. Decyzja: KO-308. Pula P: **P-1301…P-1305**. Kontekst: od 30% domykasz krok, push, PRZEKAZANIE.

## Rola
05-architekt, tryb fix (prompt: `add_repo` lkarwowski494/prompts, `assemble.mjs 05-architekt --tryb fix --zadania KO-308`).

## Fakty
- ADR-0042 + uzupełnienia DG2/DG2-b (H6 potwierdzona K5: zwykły przycisk Live Activity wymaga Face ID; intencja działa po uwierzytelnieniu). Rejestr Apple 24f (AlarmKit).
- K5 krok 6 (właściciel, iOS 27.2.1): minutnik Apple „da się pauzować i anulować z widżetu przy zasłoniętej kamerze”.
- Właściciel 21.12: „Spróbujmy zrobić oddzielną wersję z mechanizmem AlarmKit. Jak odrzucą, to zgłosimy tę, co mamy.”

## Zadanie (bez kodu)
1. Ze źródeł Apple (dokumentacja AlarmKit, WWDC25 „Wake up to the AlarmKit API”, przykładowy projekt Apple, nagłówki SDK): które przyciski Live Activity AlarmKit (pauza, wznowienie, stop, przycisk dodatkowy / `secondaryIntent`, własne `LiveActivityIntent` w widoku alarmu) wykonują się **bez uwierzytelnienia** na zablokowanym urządzeniu — rozróżnij „obsługuje system” od „intencja aplikacji”. Czy w Live Activity AlarmKit (stan odliczania/pauzy, nie dzwoniący alert) można umieścić własny przycisk „+1 rząd”, który działa bez Face ID? Każda teza z cytatem i adresem; czego nie da się ustalić ze źródeł — [DO USTALENIA na urządzeniu].
2. Projekt minimalnego prototypu do sprawdzenia na urządzeniu (TestFlight, nie App Store): co dokładnie zbudować (np. sesja liczenia = odliczanie AlarmKit w pauzie, przycisk +1 jako …), wymagania (iOS 26+, `@available` przy celu iOS 18, `NSAlarmKitUsageDescription`, zgoda użytkownika), test urządzenia ≤ 5 min.
3. Ryzyka: App Review (wytyczne 2.5.x, 4.x — cytuj punkt, jeśli istnieje; brak przepisu = [DO USTALENIA]), UX (prośba o zgodę na alarmy w aplikacji do dziergania, dźwięk/alert przy końcu odliczania), dane (ADR-0008, dziennik bez zmian).
4. Werdykt: wykonalne / niewykonalne / tylko test rozstrzyga — z pewnością. Opcje (≥ 2) i rekomendacja. ADR-0044 (proponowana) + P-… w `docs/decyzje.md`.

Start: gałąź `claude/dg3-alarmkit-2026-12-21` od **9509a29f**. Zakazy: bez zmian kodu, workflowów, dispatchu, ASC, tagów, scalania, `--no-verify`, force-push, sesji, pytań do właściciela; commity jako „Łukasz Karwowski <336954459+lkarwowski494@users.noreply.github.com>” bez Co-Authored-By/Claude-Session (P-507). Repo publiczne: bez danych osobowych.

## PRZEKAZANIE (≤ 10 linii)
SHA, odpowiedź na pyt. 1 (pewność + źródło), prototyp i test, ryzyka, werdykt i rekomendacja, P-…, koszt, otwarte.
