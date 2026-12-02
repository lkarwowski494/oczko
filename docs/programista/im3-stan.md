# IM3 — stan sesji (08 fix; KO-275) · 2026-12-02

Polecenie: `docs/koordynacja/polecenia/IM3.md` (gałąź `koordynacja`). Prompt: `prompts` @af4c0a8, `assemble.mjs 08-programista --tryb fix --zadania KO-275`.
Gałąź `claude/im3-u12-druga-kreska-2026-12-02` od a46425fd. Decyzje P-1223, P-1224 (P-1225, P-1226 wolne). Toolchain: swift-6.0.3 w `/opt/swift-tc` (jak IM1/IM2).

## Zrobione
- Hipoteza A (B w oknie podmiany) niewykazana: kod, atrapa W1–W5 10/10, ślad z artefaktu (P-1223). Kod zapisu bez zmian.
- Panel diagnostyczny: `diag` w `e2e-wzor-rozjazdy`, `g h op oryg` w `e2e-wzor-ostatnia-kreska`; `swift test` 48/48 (`im3-swift-test.txt`; verify go nie uruchamia); verify kod 0 (793/8739).
- „wysokosc=8” + brak pasa na zrzucie 102 vs „20” i pas w 127 → zgłoszenie 04/05 (P-1224).
- Przegląd ścieżki wrażliwej: 1 × P1 (test statyczny) naprawione. Raport: `docs/programista/im3.md`.

## Następny krok
Decyzja koordynatora: przebieg iOS (cz. 3 scen. 102 i cz. 4 scen. 127) na tej gałęzi; odczyt panelu wg `im3.md` „Dla koordynatora”.
