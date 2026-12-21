# IM6 — rola 08 fix: liczba na Live Activity bez ucinania (ADR-0043 L2) (2026-12-21)

Koordynator: session_01T66VByopxr8QXkAsFR1WVF (PRZEKAZANIE tylko send_message). `koordynacja` tylko do odczytu. Model: sonnet. Pułap: 3 USD. Decyzja: KO-307. Pula P: **P-1298…P-1300**. Kontekst: od 30% domykasz krok, push, PRZEKAZANIE.

## Rola
08-programista, tryb fix (prompt: `add_repo` lkarwowski494/prompts, `assemble.mjs 08-programista --tryb fix --zadania KO-307`).

## Wejście
ADR-0043 (opcja L2) i ADR-0042 „Uzupełnienie DG2/DG2-b”. Start: gałąź `claude/im6-liczba-2026-12-21` od **9509a29f** (= integracja 129510c1 + dokumenty DG2, fast-forward).

## Zadania
1. **Najpierw test (K-L1):** w `tests/narzedzia/` (wzór `intencja-migawka.test.ts`) test tekstowy źródła Swift: `Liczba` w `EkranBlokady` oraz w compact trailing i minimal Dynamic Island ma `.lineLimit(1)` i `.minimumScaleFactor(0.5)`. Pokaż, że jest czerwony przed zmianą (wynik w PRZEKAZANIU).
2. **Kod (L2):** w `targets/widget/Aktywnosc.swift` dodaj `.lineLimit(1).minimumScaleFactor(0.5)` dla liczby w tych miejscach. Smart Stack (zegarek, `fixedSize`) bez zmian. Nic więcej w układzie (L3 to osobna decyzja 04). Linia `authenticationPolicy` z ADR-0042 zostaje.
3. `npm run verify` kod 0 → `docs/programista/im6-verify.txt`; typecheck kod 0. Commit, push.

## Zakazy
Tylko ta zmiana kodu; bez workflowów, dispatchu, ASC, tagów, scalania; bez `--no-verify`, force-push, sesji, pytań do właściciela. Commity jako „Łukasz Karwowski <336954459+lkarwowski494@users.noreply.github.com>” bez Co-Authored-By/Claude-Session (P-507). Testów nie osłabiasz.

## PRZEKAZANIE (≤ 6 linii)
SHA, diff (pliki), test czerwony→zielony, verify, P-…, koszt, otwarte.
