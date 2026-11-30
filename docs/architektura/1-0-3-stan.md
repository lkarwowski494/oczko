# AR2 — stan (2026-11-30, rola 05 fix, KO-265; moduły dane-lokalne-sqlite, pakiety-tresci, tlo-i-sensory-ios)

Gałąź `claude/ar2-architektura-1-0-3-2026-11-30` od 672af676. Polecenie: `docs/koordynacja/polecenia/AR2.md` (gałąź `koordynacja`). Pula P-1186…P-1192 (wykorzystana w całości).

- U7-B (ZM-29): ADR-0038 przyjęta, P-1186 (przyjęte), P-1192 — build sprawdzenia 1.0.3 (1265) z 1.0.2 + prototyp, wygaszany po teście.
- U8-A (ZM-30): ADR-0039 przyjęta, P-1187 (przyjęte) — `licznik.cel_oczek` lokalna, migracja 0003; `migracja-0003.mjs` kod 0 (19/19).
- U12 (ZM-33): ADR-0040, P-1188 + P-1191 (geometria = reguła 04 P-1194) — `ProstowanieKreski`, `swift test` kod 0.
- U13 (ZM-34): ADR-0041, P-1189 + P-1190 (≤ 1,01 = brak; 1.0.2 zapisuje tylko po geście) — `SkalaWzoru`, `swift test` kod 0.
- Paczka dla 07/08: `docs/architektura/1-0-3.md`; wektory `wektory-1-0-3.json` (CE, KR) + `eksperymenty/1-0-3/prostowanie/Tests/ProstowanieTests/wektory-u1{2,3}.json`.
- verify: `docs/architektura/ar2-verify.txt`.
- Następny krok: weto koordynatora (P-1188…P-1192); U7-B build 1265 (08 + 10, zgoda właściciela); 07 PU i testy; 08-A/08-B; test A U13 (dopasowanie systemu, rama).
