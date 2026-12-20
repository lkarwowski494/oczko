# DG1 — rola 05 fix: +1 z Live Activity wymusza odblokowanie (2026-12-20)

Koordynator: session_01T66VByopxr8QXkAsFR1WVF (PRZEKAZANIE tylko send_message). `koordynacja` tylko do odczytu. Model: opus. Pułap: 5 USD. Decyzja: KO-297. Pula P: **P-1277…P-1281**. Kontekst: od 30% domykasz krok, push, PRZEKAZANIE.

## Rola
05-architekt, tryb fix (prompt: `add_repo` lkarwowski494/prompts, `assemble.mjs 05-architekt --tryb fix --zadania KO-297`).

## Zgłoszenie (fakty)
- Użytkowniczka z grupy FB (bez danych osobowych w repo), wersja ze sklepu (1.0.3 lub 1.0.1 — [DO USTALENIA]): „na ekranie blokady nie dodaje mi rzędów … wymusza uwagę (odblokowanie) — mimo że mam Face ID wyłączone dla wydarzeń na żywo i widżetów — więc za każdym razem muszę spojrzeć na telefon żeby zdjął kłódkę”.
- Właściciel 20.12 pyta o to samo („żeby stuknąć +1 to muszę odblokować telefon?”).
- Kod: `targets/widget/_shared/Stuknij.swift` — `OczkoStuknij: LiveActivityIntent`, bez `authenticationPolicy`, `openAppWhenRun`; przycisk `Button(intent:)` w `targets/widget/Aktywnosc.swift:212,227`. ADR-0008 (ryzyko szczątkowe ZAL-030, R-025). Uprawnienia w `app.json` bez data-protection.

## Zadanie
1. Diagnoza ze źródeł pierwotnych (developer.apple.com: LiveActivityIntent, AppIntent `authenticationPolicy` / `IntentAuthenticationPolicy` i jej wartość domyślna w SDK iOS 26 / Xcode 26, „Allow access when locked”, Button(intent:) w Live Activity na ekranie blokady; fora Apple tylko jako wskazówka, P-017). Hipotezy z oceną realności i dowodem (cytat + adres). Sprawdź też, czy SDK, którym budujemy (`select-xcode.sh 26`), zmieniło domyślną politykę.
2. Opcje naprawy (≥ 2, kompromis, rekomendacja) + jak to sprawdzić bez urządzenia (test statyczny/XCTest/kontrola .ipa) i co zostaje tylko na urządzenie.
3. ADR (uzupełnienie ADR-0008 albo nowy) + P-… w `docs/decyzje.md`. **Bez zmian kodu** (kod zrobi 08 po decyzji koordynatora).

Start: gałąź `claude/dg1-ekran-blokady-2026-12-20` od integracji (ff5b1ff0). Zakazy: bez workflowów/dispatchu/ASC/tagów/scalania, bez `--no-verify`, force-push, sesji, pytań do właściciela; commity jako „Łukasz Karwowski <336954459+lkarwowski494@users.noreply.github.com>” bez Co-Authored-By/Claude-Session (P-507). Repo publiczne: bez imion i danych z FB.

## PRZEKAZANIE (≤ 10 linii)
SHA, przyczyna (pewność + źródło), opcje i rekomendacja, P-…, koszt, otwarte.
