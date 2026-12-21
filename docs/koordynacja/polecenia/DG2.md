# DG2 — rola 05 fix: +1 z Live Activity nadal wymaga Face ID po ADR-0042 A (2026-12-21)

Koordynator: session_01T66VByopxr8QXkAsFR1WVF (PRZEKAZANIE tylko send_message). `koordynacja` tylko do odczytu. Model: opus. Pułap: 5 USD. Decyzja: KO-304, KO-305. Pula P: **P-1293…P-1297**. Kontekst: od 30% domykasz krok, push, PRZEKAZANIE.

## Rola
05-architekt, tryb fix (prompt: `add_repo` lkarwowski494/prompts, `assemble.mjs 05-architekt --tryb fix --zadania KO-305`).

## Fakty
- ADR-0042 (opcja A: `static var authenticationPolicy: IntentAuthenticationPolicy = .alwaysAllowed` w `targets/widget/_shared/Stuknij.swift`) jest w buildzie 1311 (tag `v1.0.4-b1311` = 129510c1).
- Test K4 właściciela na 1311, 21.12: „Gdy ekran zrobi sie czarny i sie w niego stuknie, pojawia sie widget ale po kliknieciu +1 dalej probuje wywolac face id”. Opcja A **nie działa**; H1 z ADR-0042 nierozstrzygnięta co do mechanizmu.
- Właściciel 21.12: 1.0.4 czeka na poprawkę („Czekamy na poprawke”).
- W `targets/` brak `widgetURL`, `Link(`, `openAppWhenRun` (git grep 21.12); przycisk `Button(intent:)` w `targets/widget/Aktywnosc.swift`.

## Zadanie
1. Nowe hipotezy ze źródeł pierwotnych (developer.apple.com, WWDC; fora tylko wskazówka, P-017), każda z oceną realności i dowodem. Sprawdź m.in. (to są pytania, nie ustalenia): w którym procesie wykonuje się `perform()` LiveActivityIntent i czy intencja musi być w celu aplikacji i rozszerzenia (członkostwo w targetach, `targets/widget` + plugin Expo); czy system traktuje stuknięcie jako otwarcie aplikacji (co wymaga odblokowania); `supportedModes` (iOS 26); polityka dla przycisków Live Activity vs widżetów ekranu blokady; ochrona danych pliku/App Group. Sprawdź też repo `lkarwowski494/trening` (P-315) — czy ma przycisk na ekranie blokady i jak działa.
2. **Test rozróżniający na urządzeniu** (≤ 5 min dla właściciela), który wskaże przyczynę, np. +1 na ekranie blokady po cichym Face ID: czy licznik rośnie bez otwarcia aplikacji, czy aplikacja się otwiera.
3. Opcje naprawy (≥ 2, kompromis, rekomendacja), w tym uczciwa opcja „ograniczenie iOS — nie da się” z dowodem, jeśli tak wychodzi. Jak sprawdzić bez urządzenia (statycznie / metadane xcarchive) i co tylko na urządzeniu.
5. **Drugi błąd (właściciel 21.12, zrzut ekranu blokady na 1311):** „Do tego ucina liczbę powyżej 100” — Live Activity „Sweter”: między „−1” a „Teraz rząd 100” liczba pokazuje się jako „1…” (trzy cyfry nie mieszczą się). Przyczyna w `targets/widget/Aktywnosc.swift` (szerokość, rozmiar czcionki, brak `minimumScaleFactor`/`lineLimit`?) i opcje: zmniejszanie czcionki vs inny układ; wygląd tylko z `docs/design/` (wskaż, czy potrzebna decyzja 04). Sprawdź też 4 cyfry (≥ 1000) i Dynamic Island.
6. Uzupełnienie ADR-0042 (albo nowy ADR) + P-… w `docs/decyzje.md`. **Bez zmian kodu** (kod zrobi 08 po decyzji koordynatora).

Start: gałąź `claude/dg2-ekran-blokady-2026-12-21` od integracji (129510c1). Zakazy: bez workflowów/dispatchu/ASC/tagów/scalania, bez `--no-verify`, force-push, sesji, pytań do właściciela; commity jako „Łukasz Karwowski <336954459+lkarwowski494@users.noreply.github.com>” bez Co-Authored-By/Claude-Session (P-507). Repo publiczne: bez imion i danych z FB.

## PRZEKAZANIE (≤ 10 linii)
SHA, hipotezy (ekran blokady), przyczyna i opcje ucinania liczby, (pewność + źródło), test rozróżniający, opcje i rekomendacja, P-…, koszt, otwarte.
