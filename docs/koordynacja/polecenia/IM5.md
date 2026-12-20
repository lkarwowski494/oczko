# IM5 — rola 08 fix: jawna polityka uwierzytelniania intencji (ADR-0042 A) (2026-12-20)

Koordynator: session_01T66VByopxr8QXkAsFR1WVF (PRZEKAZANIE tylko send_message). `koordynacja` tylko do odczytu. Model: sonnet. Pułap: 3 USD. Decyzje: KO-298, KO-299. Pula P: **P-1286…P-1288**. Kontekst: od 30% domykasz krok, push, PRZEKAZANIE.

## Rola
08-programista, tryb fix (prompt: `add_repo` lkarwowski494/prompts, `assemble.mjs 08-programista --tryb fix --zadania KO-299`).

## Wejście
`docs/jakosc/jk8-paczka-08.md` (paczka JK8), ADR-0042 opcja A. Start: gałąź `claude/im5-ekran-blokady-2026-12-20` od **a45042a2** (= integracja).

## Zadania
1. W `targets/widget/_shared/Stuknij.swift` w `OczkoStuknij` jedna linia `static var authenticationPolicy: IntentAuthenticationPolicy = .alwaysAllowed` (nazwy typu, parametru, inicjatorów bez zmian — migawka X-DZ-10). Sprawdź dostępność API dla celu wdrożenia (iOS 18, ADR-0006) — jeśli wymaga `@available`, zastosuj wzorzec zgodny z paczką i opisz.
2. K1: przenieś test z `tests/akceptacja/kontrole/` do głównego zestawu (jak w paczce), zielony; test:akceptacja bez oczekujących dla K1.
3. K2: zostaje specyfikacją (KO-299 b) — bez nowego celu XCTest.
4. `npm run verify` kod 0 → `docs/programista/im5-verify.txt`; typecheck kod 0. Commit, push.

## Zakazy
Tylko ta zmiana kodu; bez workflowów, dispatchu, ASC, tagów, scalania; bez `--no-verify`, force-push, sesji, pytań do właściciela. Commity jako „Łukasz Karwowski <336954459+lkarwowski494@users.noreply.github.com>” bez Co-Authored-By/Claude-Session (P-507). Testów nie osłabiasz.

## PRZEKAZANIE (≤ 6 linii)
SHA, diff (pliki), testy, P-…, koszt, otwarte.
