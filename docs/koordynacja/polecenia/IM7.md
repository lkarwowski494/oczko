# IM7 — rola 08: sonda AlarmKit (ADR-0044 §2, kod jednorazowy) (2026-12-21)

Koordynator: session_01T66VByopxr8QXkAsFR1WVF (PRZEKAZANIE tylko send_message). `koordynacja` tylko do odczytu. Model: sonnet. Pułap: 4 USD. Decyzja: KO-309. Pula P: **P-1306…P-1309**. Kontekst: od 30% domykasz krok, push, PRZEKAZANIE.

## Rola
08-programista, tryb fix (prompt: `add_repo` lkarwowski494/prompts, `assemble.mjs 08-programista --tryb fix --zadania KO-309`).

## Wejście
ADR-0044 §2 (punkty 1–5, test urządzenia 0–4). Start: gałąź `claude/sonda-alarmkit-2026-12-21` od **a48b278c**. Ta gałąź **nigdy nie trafia do integracji ani App Store** (kod jednorazowy).

## Zadania
1. Zbuduj sondę dokładnie wg ADR-0044 §2: `NSAlarmKitUsageDescription` (tekst roboczy), moduł natywny `sondaAlarmKitStart(licznikId)` / stop pod `if #available(iOS 26, *)`, karta `AlarmAttributes` w rozszerzeniu widżetu z przyciskami „+1 (sonda)” (ta sama intencja `OczkoStuknij`), „Wznów/Pauza”, „Stop”; wejście „Sonda AlarmKit” w aplikacji (najprostsze, np. w Ustawieniach, tekst roboczy). Cel wdrożenia 18.0 bez zmian; `if #available` w `WidgetBundle` — jeśli się nie kompiluje, wybierz najmniejsze działające obejście i opisz.
2. Bez zmian w bazie, dzienniku, `OczkoStuknij` (migawka X-DZ-10).
3. `npm run verify` kod 0 (testów nie osłabiasz; jeśli kontrola repo blokuje coś typowo „sondowego”, STOP do koordynatora zamiast obchodzić). Commit, push. Kompilacji Swift nie sprawdzisz lokalnie — zrobi to CI (rola 10/koordynator).

## Zakazy
Bez workflowów, dispatchu, ASC, tagów, scalania; bez `--no-verify`, force-push, sesji, pytań do właściciela. Commity jako „Łukasz Karwowski <336954459+lkarwowski494@users.noreply.github.com>” bez Co-Authored-By/Claude-Session (P-507).

## PRZEKAZANIE (≤ 8 linii)
SHA, diff (pliki), co niepewne w kompilacji, verify, P-…, koszt, otwarte.
