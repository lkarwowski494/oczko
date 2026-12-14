# AR5 — stan (2026-12-14, rola 05 fix, KO-285; moduły dane-lokalne-sqlite, pakiety-tresci, tlo-i-sensory-ios)

Gałąź `claude/ar5-prosba-o-ocene-2026-12-14` od 5d43cbc4 (= integracja `claude/youthful-pasteur-kx83sn`, zgodnie z poleceniem). Polecenie: `docs/koordynacja/polecenia/AR5.md` (gałąź `koordynacja`). Pula P: P-1253…P-1256 (wykorzystana w całości).

- OC1 (KO-283, KO-284; P-1246, P-1247): drugi moment prośby o ocenę `wejscie_na_spokojny_ekran` — kontrakt `moduly.md` §„Prośba o ocenę” → „Drugi moment”; decyzje P-1253 (zdarzenie, pola, wektory), P-1254 (źródło dni, koszt), P-1255 (limit), P-1256 (import i iCloud) — wszystkie do weta.
- Typy i stałe: `src/domena/ocena.ts`, `PROG_DNI_PROSBY = 3` i (po rebase na P-1250) `OPOZNIENIE_PROSBY_MS = 4000` w `src/konfiguracja.ts`; funkcja bramki bez zmian (08). `inneOkno` = „w tej wizycie” (P-1251).
- Wyrocznia: `wektory-prosby-o-ocene.json` → `wektory_drugi_moment` (PO-12–PO-27, 40 wektorów); `node docs/architektura/narzedzia/kontrola-fix5.mjs` → 16/16 (11 mutantów wzorca ginie).
- Test oczekujący: `tests/akceptacja/domena/prosba-o-ocene-drugi-moment.test.ts` — 44 przypadki czerwone na znaczniku (`node scripts/jakosc/akceptacja-raport.mjs`, kod 0).
- Zapytanie dni: `eksperymenty/1-0-4/dni-zrobotka-ogolem.mjs` (+ `.out`) — równoważność 200 baz losowych, p95 11 ms / 150 000 zdarzeń (Linux; urządzenie `[DO USTALENIA]`).
- Paczka dla 08 i 07: `docs/wzrost/oc1-paczka.md` §„05 → 08 i 07”.
- Następny krok: weto koordynatora (P-1253…P-1256); 04 (miejsce i opóźnienie), 07 (PU, test repozytorium), 08 (funkcja, repozytorium, przypadek użycia).
