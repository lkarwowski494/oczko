# AR2 — stan (2026-11-30, rola 05 fix, KO-265; moduły dane-lokalne-sqlite, pakiety-tresci, tlo-i-sensory-ios)

Gałąź `claude/ar2-architektura-1-0-3-2026-11-30` od 672af676. Polecenie: `docs/koordynacja/polecenia/AR2.md` (gałąź `koordynacja`). Pula P-1186…P-1192 (użyte P-1186…P-1189).

- U7-B (ZM-29): ADR-0038, P-1186 — sprawdzenie na urządzeniu osobnym buildem z 1.0.2 + prototyp (M1–M3, log `ActivityState`); bez łączenia z kandydatem.
- U8-A (ZM-30): ADR-0039, P-1187 — `licznik.cel_oczek` lokalna, migracja 0003; `eksperymenty/1-0-3/migracja-0003.mjs` kod 0 (19/19).
- U12 (ZM-33): ADR-0040, P-1188 — podmiana w danych w tym samym zdarzeniu płótna; `ProstowanieKreski` (`swift test` kod 0).
- U13 (ZM-34): ADR-0041, P-1189 — szerokość obszaru bez zapamiętanego powiększenia; `SkalaWzoru` (`swift test` kod 0).
- Paczka dla 07/08: `docs/architektura/1-0-3.md`; wektory `docs/architektura/wektory-1-0-3.json` + `eksperymenty/1-0-3/prostowanie/Tests/ProstowanieTests/wektory-u1{2,3}.json`; kontrola `sprawdz.mjs` kod 0.
- verify: `docs/architektura/ar2-verify.txt`.
- Następny krok: weto koordynatora (P-1186…P-1189); U7-B build sprawdzenia (08 + 10, zgoda właściciela); 04 (reguły U12/U13, B3); 07 PU i testy; 08-A/08-B.
