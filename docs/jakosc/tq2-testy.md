# TQ2 — przypadki użycia i testy przed kodem 1.0.3 (rola 07 fix, 2026-11-30)

Polecenie TQ2 (KO-266), gałąź `claude/tq2-testy-1-0-3-2026-11-30` od 8ef43999. Prompt: `prompts` @af4c0a8 (`assemble.mjs 07-jakosc --tryb fix --moduly scenariusze-uzytkownika,wlasnosci-i-domena,e2e-mobilne --zadania ZM-30,ZM-31,ZM-33,ZM-34`). Wejście: `docs/zakres-1-0-3.md`, `docs/architektura/1-0-3.md` (ADR-0039…0041, `wektory-1-0-3.json`, prototypy `eksperymenty/1-0-3/`), `docs/design/1-0-3.md`. Decyzje: P-1201…P-1205. Wzór: `tq1-1-0-2.md`.

## Stan
- **Katalog PU** (`przypadki-uzycia.md`): nowe F PU-363 (U8-A), PU-364 (U12), PU-365 (U13); 7 B przed kodem PU-Z12…PU-Z18 w sekcji „Oczekujące 1.0.3”; dopiski „1.0.3, czeka na kod” w PU-008, PU-092, PU-358, PU-359; linia „Przegląd” od buildu 1261. Bramka `katalog` zielona.
- **Testy przed kodem** (`npm run test:akceptacja`, raport `e3/akceptacja-wynik.md`): 45 testów — 24 czerwone na znaczniku `NIEZAIMPLEMENTOWANE:`, 18 na asercji, 3 `[ZIELONY-OK]` (strażnik arkusza rzędów, kontrola wejścia szkiców Swift, zgodność krotności SK/ZG z walidacją miejsca), 0 błędów raportu. Swift (7 testów) poza Jest: czerwień na kopii pakietu i kontrola TS. Dowód spełnialności i czułości (29/29 TS i 45/45 Swift na implementacji wg ADR; 16/16 mutantów): `tq2-dowod-czerwony.txt`.
- **Główny zestaw** (zielony od razu): `tests/dane/wzorzec-v2.test.ts` — strażnik nowego wzorca `tests/bazy/v2.db` (P-1204).
- **PU-057 (ZM-31):** bez zmiany oczekiwanego wyniku; scenariusz 119 linia 74 `assertVisible … "Word document · 3 pages"`; dowód końcowy z przebiegu iOS (P-1200) — poza TQ2.
- **Kod aplikacji nietknięty:** `git diff 8ef43999..HEAD -- src app modules targets` pusty.

## Klasy PU (uzasadnienie, P-1201)
| PU | U / ZM | Klasa | Dlaczego |
|---|---|---|---|
| PU-363 | U8-A / ZM-30 | F | aktualizacja 1.0.2 → 1.0.3 z prawdziwymi danymi (migracja na urządzeniu) i odbiór „48 / 64” — tylko TestFlight; logikę sprawdzają PU-Z12…Z16 |
| PU-364 | U12 / ZM-33 | F | prawdziwy palec i ocena oka; progi 04 to [OCENA] do kalibracji w teście F; rysik — ryzyko szczątkowe (P-226) |
| PU-365 | U13 / ZM-34 | F | czytelność, przewijanie, obrót i szczypanie na prawdziwym iPadzie (Maestro nie szczypie na iOS) |
| PU-Z12 | U8-A | B (jednostkowy) | migracja 0003 na kopii v1 i v2 w Node (`node:sqlite`), ARCH-09 |
| PU-Z13 | U8-A | B → A | domena CE, zapis w Node, ekran w RNTL; szkielet E2E przechodzi do A po zielonym przebiegu |
| PU-Z14 | U8-A | B (komponentowy) | pole tylko przy „Oczka” — RNTL i zapis wystarczają |
| PU-Z15 | U8-A | B (komponentowy) | arkusz „Ustawienia licznika” i zapis celu |
| PU-Z16 | U8-A | B (jednostkowy) | kopia, przywracanie, „Zrób ponownie”, iCloud 1.0.2 — w Node na prawdziwym SQLite |
| PU-Z17 | U12 | B (Swift) → A | wektory U12 i KR w `swift test` (bramka iOS); szkielet E2E z panelem `e2e-wzor-ostatnia-kreska` (P-1205) |
| PU-Z18 | U13 | B (Swift) → A iPad | wektory SK/ZG w `swift test`; szkielet A na symulatorze iPada z panelem `e2e-wzor-skala` rozstrzyga [DO USTALENIA] ADR-0041 |

## Lista dla 08: plik → test → PU
Każdy test z `tests/akceptacja/` 08 przenosi do głównego zestawu w commicie, który go zazielenia (DS-02), razem z wierszem PU-Znn → PU-NNN (numer kolejny, bez dziur). Nazwy w testach to propozycja 07 (P-1202); asercje zostają.

### 08-A (TypeScript)
| Plik do zmiany (propozycja) | Test przed kodem | PU / wektory |
|---|---|---|
| `src/dane/migracje/0003.sql`, `WERSJA_SCHEMATU = 3`, `sql.ts` (generator), `docs/architektura/schemat.sql`, `dane.md`, `icloud-tabele.json` i `src/domena/icloud/kontrakt.ts` (`licznik.pomin` += `cel_oczek`) | `tests/akceptacja/dane/zm30-migracja-0003.test.ts` | PU-Z12, PU-Z16; ADR-0039 |
| `src/domena/cel-oczek.ts` (`stanCelu`) | `tests/akceptacja/domena/zm30-stan-celu.test.ts` | PU-Z13; CE-01…CE-07 |
| `src/przypadki-uzycia/licznik.ts` (`ustawCelOczek` bez `zmieniono_ms`; `dodajLicznik` z `celOczek` tylko dla „oczka”), `src/przypadki-uzycia/projekt.ts` (`zrobPonownie` kopiuje `cel_oczek`) | `tests/akceptacja/dane/zm30-cel-oczek-zapis.test.ts` | PU-Z13…PU-Z16 |
| `src/ekrany/FormularzeProjektu.tsx` (`formularz-cel-oczek` przy „Oczka”), `src/ekrany/UstawieniaLicznika.tsx` (propsy `rodzaj`, `celOczek`; pole pierwsze), `src/ekrany/Licznik.tsx` (`licznik-cel-oczek`, `licznik-cel-oczek-stan`, etykieta VoiceOver), klucze i18n z `docs/design/1-0-3.md` (en, pl; 33 języki — 09) | `tests/akceptacja/ekrany/zm30-cel-oczek.test.tsx` | PU-Z13, PU-Z14, PU-Z15 |
| kompozycja ekranu licznika i arkusza (stan `celOczek` z bazy, wywołanie `ustawCelOczek`) | brak testu przed kodem dla kompozycji — 08 dopisuje (ryzyko R1) | PU-Z13, PU-Z15 |
| scenariusz E2E | `tests/akceptacja/e2e/pu-z13-cel-oczek-licznik.yaml` | PU-Z13, PU-Z15 |
| **istniejące testy, które zmienią oczekiwanie po 0003** (sprawdzone na implementacji w scratchpadzie): `tests/dane/schemat-migracje.test.ts` (schemat.sql v3), `tests/dane/zm24-migracja-0002.test.ts` (2 testy: `migruj` kończy na 3) | — zmiana wersji docelowej, nie osłabienie (asercje krok/znaczenie zostają) | PU-354 |

### 08-B (Swift)
| Plik do zmiany | Test przed kodem | PU / wektory |
|---|---|---|
| `modules/oczko-wzor/Pakiet/Sources/OczkoWzorLogika/ProstowanieKreski.swift` (prototyp 05 bez zmian) | `tests/akceptacja/swift/OczkoWzorLogikaTests/ProstowanieKreskiTests.swift` + `WektoryRepo.swift` → `Tests/OczkoWzorLogikaTests/` | PU-Z17; U12-W1…W8, U12-B1…B11 |
| `…/PolitykaKreski.swift` (`akcja(liczbaDanych:liczbaPlotna:nowaZakreslacza:czekaNaPodmiane:)`), `WidokWzoru.swift` wg ADR-0040 | `PolitykaKreskiTests.swift` | PU-Z17; KR-01…KR-08 |
| `…/SkalaWzoru.swift` (prototyp 05), `WidokWzoru.swift` wg ADR-0041 (komentarz `:603` — zgłoszenie 05) | `SkalaWzoruTests.swift` | PU-Z18; SK-01…SK-12, ZG-01…ZG-05 |
| kontrola przeniesienia | `tests/akceptacja/kontrole/zm33-zm34-swift.test.ts` → `tests/adaptery/` | PU-Z17, PU-Z18 |
| panele E2E `e2e-wzor-ostatnia-kreska`, `e2e-wzor-skala` (tylko build E2E, P-1205) i scenariusze | `tests/akceptacja/e2e/pu-z17-zakreslacz-prosty-pas.yaml`, `pu-z18-ipad-skala-szerokosc.yaml` | PU-Z17, PU-Z18 |
| adapter Pen (U12-W9: funkcja nie jest wołana dla „Pióro”) | brak testu przed kodem — 08 dopisuje w adapterze albo zostaje F (PU-364) | PU-Z17 |

## Ryzyka i miejsca bez testu automatycznego
- **R1 (realny):** kompozycja ekranu licznika z celem (odczyt `cel_oczek`, zapis z arkusza) — bez testu przed kodem; 08 dopisuje test kompozycji.
- **R2 (realny, wysokie — dane):** druga migracja po wydaniu; PU-Z12 na kopii v1 i v2 jest siecią przed aktualizacją u użytkowników; aktualizacja z danymi na urządzeniu = PU-363 (F).
- **R3 (brzegowy):** U12-W9 (Pen bez zmian) i reguła echa w delegacie płótna — tylko KR na funkcji czystej; zachowanie PencilKit na symulatorze w szkielecie PU-Z17, na urządzeniu PU-364.
- **R4 (realny):** dopasowanie systemu i marginesy PDFKit ([DO USTALENIA] ADR-0041) — rozstrzyga pierwszy przebieg PU-Z18 na symulatorze iPada; do tego czasu SK liczone z założenia 05.
- **Nie sprawdzono:** E2E (szkielety nie biegły — iOS tylko na macOS); ekrany U8-A bez dowodu spełnialności (wymaga kodu UI); Swift tylko na Linuksie (Swift 6.0.3), nie na `macos-26`.
