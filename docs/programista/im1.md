# IM1 — raport 08 build 1.0.3: U8-A, U13 (U12 przekazane) · 2026-11-30

## Zmienione pliki (główne)
- U8-A: `src/dane/migracje/0003.sql`, `sql.ts`, `src/konfiguracja.ts` (`WERSJA_SCHEMATU = 3`, `CEL_OCZEK_MAKS`), `src/domena/cel-oczek.ts`, `src/domena/icloud/kontrakt.ts`, `src/przypadki-uzycia/{licznik,projekt,widok-licznika}.ts`, `src/kompozycja/{licznik-stan,licznik-ustawienia}.ts`, `src/ekrany/{FormularzeProjektu,UstawieniaLicznika,Licznik,LicznikCelOczek,Liczba,LicznikStyl,LicznikTypy,Arkusz}.tsx/ts`, `app/formularz/[rodzaj].tsx`, i18n en/pl/en-XA, `docs/architektura/{schemat.sql,dane.md,icloud-tabele.json}`, `docs/lokalizacja/oczekujace.json`.
- U13: `modules/oczko-wzor/Pakiet/Sources/OczkoWzorLogika/SkalaWzoru.swift` (prototyp 05), `StaleWzoru.swift` (+ kopia share), `modules/oczko-wzor/ios/{WidokWzoru,OczkoWzorModule}.swift`, `modules/oczko-wzor/index.ts`, `src/ekrany/WzorWidokNatywny.tsx`, `src/kompozycja/e2e/{skala-wzoru-stan.tsx,panele.tsx}`, `scripts/natywne/generuj-stale.mjs`.

## Testy przed → po
| Zestaw | Przed | Po |
|---|---|---|
| TQ2 U8-A (TS, 39) | 24 znacznik `NIEZAIMPLEMENTOWANE`, 14 asercja, 1 ZIELONY-OK | 39/39 zielone w `tests/{dane,domena,ekrany}` |
| Kompozycja R1 (dopisany, 2) | mutanty: brak `celOczek` w stanie ekranu → „Unable to find licznik-cel-oczek”; brak zapisu celu → czerwony | 2/2 |
| TQ2 U13 (Swift, 3: SK ×12, ZG ×5, obrót) | zaślepka: „SK-01: nil ≠ szerokosc”, „nil, nil” | `swift test` 41/41 |
| Panel `e2e-wzor-skala` (dopisany, 3) | mutant (odpięte `onSkala`) → „Unable to find e2e-wzor-skala” | 3/3 |
| verify | 784 zestawy / 8673 testy, kod 0 | 790 / 8719, kod 0 |

Istniejące testy zmienione bez osłabienia (powody w P-1209, P-1210): `zm24-migracja-0002` (wersja docelowa 3), `schemat-migracje` (opis v3), `formularze-projektu` (`celOczek: null` w dokładnym porównaniu), `e2e-noc-2026-11-02` (+125, +126 bez pomiaru), `krytyczne`, `pierwsze-w-fali-154`, `pu-175` (wyjątek nazwany `OCZEKUJACE_DO_FALI_1_0_3`), StaleTests (+ `marginesWzoruPt`).

Przegląd ścieżek wrażliwych (subagent, diff f7e689fa..4cc7be27, zasady 10–14): „brak uwag”.

## Czego nie zrobiono
- U12 (ZM-33) — przekazane do nowej sesji (`im1-stan.md` „Następny krok”).
- Zrzuty ekranów U8-A (jasny/ciemny) — Linux bez symulatora; lista dla 04/właściciela: „Dodaj licznik” z polem celu, „Ustawienia licznika” licznika oczek, licznik 48 / 64, 64 / 64 „Count matches”, 66 / 64 „2 stitches too many” (390 i 320 pt, AX5).
- Kompilacja `WidokWzoru.swift`/`OczkoWzorModule.swift` — tylko `swiftc -parse` (UIKit/PDFKit poza Linuksem).

## Zgłoszenia
- 07: scen. 125 — asercje `licznik-wartosc` przy celu sprawdzają pełne zdanie VoiceOver (P-1212); szkielety 125/126 poprawione do reguł repo (asercja po akcji, `scrollUntilVisible`, tag `stan-licznika`); kontrola `zm33-zm34-swift` przejściowo czerwona/„zielona przed kodem” do U12.
- 04: VoiceOver przeczyta stan celu dwa razy (etykieta liczby + wiersz stanu, P-1212); podpis pola przez `accessible={false}` (P-1211); wartość 0,42 cząstki „/ 64” i rama 12 pt nie są tokenami (stałe w kodzie z P-1193/P-1195).
- 09: 7 kluczy U8-A tylko en/pl — bramka `--wydanie` czerwona do fali (P-1210).

## Ryzyka do sprawdzenia na urządzeniu
U13: wartość `scaleFactorForSizeToFit` i marginesy na iPadzie (scen. 126 rozstrzyga [DO USTALENIA] ADR-0041); `go(to:)` jako „góra strony u góry”; brak zapisu powiększenia po obrocie bez gestu. U8-A: migracja 0003 na prawdziwych danych (PU-363, F); VoiceOver „48 z 64 oczek”.
