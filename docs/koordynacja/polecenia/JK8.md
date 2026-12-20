# JK8 — rola 07 fix: testy przed kodem dla ADR-0042 (2026-12-20)

Koordynator: session_01T66VByopxr8QXkAsFR1WVF (PRZEKAZANIE tylko send_message). `koordynacja` tylko do odczytu. Model: sonnet. Pułap: 3 USD. Decyzje: KO-297, KO-298. Pula P: **P-1282…P-1285**. Kontekst: od 30% domykasz krok, push, PRZEKAZANIE.

## Rola
07-jakosc, tryb fix (prompt: `add_repo` lkarwowski494/prompts, `assemble.mjs 07-jakosc --tryb fix --zadania KO-298`).

## Wejście
ADR-0042 (opcja A wybrana przez koordynatora, KO-298) w `docs/adr/0042-…md` sekcja „Potwierdzenie”: K1, K2, K4. Start: gałąź `claude/jk8-ekran-blokady-2026-12-20` od **b0645b5f** (= integracja).

## Zadania
1. **K1** (Jest, przed kodem): asercja w `tests/narzedzia/intencja-migawka.test.ts` (albo pliku wskazanym w ADR) — dokładnie jedna deklaracja `static (var|let) authenticationPolicy: IntentAuthenticationPolicy = .alwaysAllowed` w `OczkoStuknij`; **czerwona dziś**, wpisana do akceptacji (`npm run test:akceptacja` oczekujące) tak, jak robi to projekt dla testów przed kodem; migawka nazw X-DZ-10 bez zmian.
2. **K2**: specyfikacja XCTest dla 08 (`tests/wspolne/xctest-specyfikacja.md` lub odpowiednik) — `XCTAssertEqual(OczkoStuknij.authenticationPolicy, .alwaysAllowed)`.
3. **PU-126** w `docs/jakosc/przypadki-uzycia.md`: nowa procedura K4 (zablokuj, zasłoń kamerę TrueDepth / odwróć wzrok, +1 ×3; oczekiwane: liczba rośnie, kłódka zamknięta, brak prośby o Face ID/kod) — klasa F; inwentarz/kontrole zielone.
4. Paczka dla 08 (co dokładnie zmienić, które testy mają zazielenieć). `npm run verify` kod 0 (z testem K1 jako oczekującym zgodnie z mechanizmem akceptacji), commit, push.

## Zakazy
Bez kodu aplikacji; bez workflowów, dispatchu, ASC, tagów, scalania; bez `--no-verify`, force-push, sesji, pytań do właściciela. Commity jako „Łukasz Karwowski <336954459+lkarwowski494@users.noreply.github.com>” bez Co-Authored-By/Claude-Session (P-507).

## PRZEKAZANIE (≤ 8 linii)
SHA, pliki, testy (stan: czerwone/oczekujące), P-…, koszt, otwarte.
