# ZK2 — stan (2026-11-30, rola 03 fix, moduł zmiany-zakresu; KO-263)

Gałąź `claude/zk2-zakres-1-0-3-2026-11-30` od 9c001ef0. Prompt: `prompts` @af4c0a8, `assemble.mjs 03-zakres --tryb fix --moduly zmiany-zakresu --zadania KO-263` (kod 0).

- Zrobione: ZM-29…ZM-36 (U7-B, U8-A, PU-057, U11, U12, U13; sygnały 25 i 27 na listę 1.1) w `docs/scope-contract.md`; zmienione F-01, F-04, F-11, F-25, F-26, F-28, F-55, F-56; paczka dla 04 i 05, kolejność, bezpieczniki, lista 1.1, test F: `docs/zakres-1-0-3.md`; decyzje P-1181 (zakres, wynik bramki, warianty A/B/C), P-1182 (forma U7-B), P-1183 (U11 → 1.1, rekomendacja), P-1184 (formy U12, U13), P-1185 (kolejność, bezpieczniki) — wszystkie do weta.
- Kontrole: `zakres-oczko.mjs docs/scope-contract.md --brd docs/brd --apetyt 45` (warsztat `03-zakres/2026-10-22-build/`) — przed kod 0 (0 błędów, 4 uwagi), po kod 0 (0 błędów, 4 uwagi; wynik poza rankingiem bez różnic). Macierz U → ZM → F → „Gotowe” i lista 1.1 (skrypt w scratchpadzie sesji): przed kod 1 („brak wiersza ZM-29…ZM-36”, 8 błędów), po kod 0 („OK: 6 usprawnień i 2 pozycje listy 1.1”); mutant (usunięte ZM-33 z wiersza F-56) → kod 1 „wiersz F-56 bez odwołania do ZM-33”. `npm run verify`: `docs/zk2-verify.txt`.
- Decyzja koordynatora KO-264 (2026-11-30): wariant A; U11 → 1.1 (ZM-32 PÓŹNIEJ); U7-B warunkowo (build TestFlight z ukrytym przełącznikiem, jeśli 05 uzna za możliwe; bez dowodu → 1.1); U12 warunkowo.
- Otwarte: weto właściciela P-1181…P-1185 i KO-264; sesja 05 (U7-B, U8-A, U12, U13), sesja 04 (U8-A, U12, U13), 08 PU-057 od razu, 07 PU przed kodem, ER dla 01.
- Następny krok: koordynator zleca 05, 04 i 08 (PU-057) według `docs/zakres-1-0-3.md` („Kolejność ról”).
