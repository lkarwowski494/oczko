# DG5 — dlaczego dodawanie zdjęcia pada w e2e (PU-052, PU-288) (08 fix, KO-321, 2026-12-22)

**Werdykt.** Zdjęcie nie ginie: operacja kończy się po 62–88 s, już po limicie testu. Czeka **start przekodowania** (`expo-image-manipulator`), a nie wybierak, baza ani widok. Opóźnienie występuje też **bez sondy** (30,2 s na 129510c1, 14,1 s na d6630797). Najbardziej prawdopodobna przyczyna: biblioteka zleca pracę jako `Task(priority: .background)`, a na obciążonej maszynie ta klasa nie dostaje procesora. Pewność: etap i „zdjęcie nie ginie” — bardzo wysoka (pomiar); sonda nie jest konieczna do wystąpienia — bardzo wysoka; priorytet jako przyczyna — wysoka (ok. 90%), bez próby z przełączonym priorytetem. **Poprawki kodu nie ma** (powody niżej). Ustalenie DG4 „awaria dwóch różnych usług systemowych” (P-1314) upada: oba kroki to ta sama funkcja.

Skróty: `A3` = artefakt 17500211866 (b5348ac1, podejście 3), `A1` = 17467242301 (b5348ac1, podejście 1), `S1` = 17447315026 (323254d7), `S0` = 17434963998 (e9e62e60, sonda), `B1` = 17427986551 (d6630797, bez sondy), `B2` = 17381034371 (129510c1, bez sondy). „L” = linia w `device-simulator.log` scenariusza; czasy UTC.

## 1. Etap (zmierzone)
- **Wybierak odpada:** build E2E podmienia go na `e2e-zdjecie-testowe` (JPEG 48 × 36). Stuknięcie doszło („taps accepted: … e2e-zdjecie-testowe 1”).
- **Zrzuty porażek** A3 i A1 (`step-028`), S1 (`step-038`): panel pomiaru pokazuje **„recode running · photo running”**. `dodajZdjecie` (magazyn, baza) i `wczytaj` jeszcze się nie zaczęły; alertu błędu nie ma.
- **Wątek główny działa:** w czasie czekania zrzut hierarchii trwa 0,02–0,04 s (A3 L254099, L261545).
- **Czas** od końca gestu do pierwszego śladu dekodowania obrazu w procesie Oczko (wpis CoreAnalytics, po nim CoreVideo i Metal; ta sama kolejność w zielonych). Dla „Share”: do `UIActivityViewController: initialized`:

| Przebieg | PU-288 zdjęcie | PU-288 „Share” | PU-052 zdjęcie |
|---|---|---|---|
| B2 bez sondy | 7,0 s | 0,1 s | **30,2 s** (L192974 → L398257) |
| B1 bez sondy | 0,4 s | 0,04 s | **14,1 s** (L133263 → L209454) |
| S0 sonda | 0,5 s | 14,0 s | brak w artefakcie |
| S1 sonda | **87,7 s** ✗; ponowienie 47,3 s | ponowienie **63,3 s** ✗ | 0,07 s |
| A1 sonda | 0,08 s | 0,02 s | **62,5 s** ✗ (L185563 → L789734) |
| A3 sonda | 0,3 s | 4,9 s | **64,9 s** ✗ (L251189 → L691982) |

- **Każda porażka to operacja zakończona po teście:** A1 — asercja padła 18:23:23,6, dekodowanie 18:23:25,0; A3 — 01:36:43,4 i 01:36:46,8; S1 „Share” — 13:14:02,7 i 13:14:04,4 (L991777); S1 zdjęcie — 13:08:09,9 i 13:08:35,5. Po dekodowaniu idzie ten sam ciąg CoreVideo/Metal co przy pokazaniu miniatury w zielonych (A1 L790983–791502).
- **„Share” to ta sama ścieżka:** `app/zdjecie.tsx:52` woła `zdjecieBezMetadanych` przed otwarciem arkusza.

## 2. Mechanizm
- **Kod (sprawdzone):** `ImageManipulatorContext.swift:27` i `:38` (57.0.21) — wczytanie i korekta orientacji jako `Task(priority: .background)`. To jedyne takie miejsca w `modules/`, `targets/` i modułach Expo. Zwykłe funkcje modułów Expo idą kolejką `.userInitiated` (`AsyncFunctionDefinition.swift:20`).
- **Oczekiwanie nie ratuje:** w runtime Swift 6.2 i 6.3 (`TaskStatus.cpp`, gałąź `isEnqueued()`, w 6.3 l. 1040) zadanie **już zakolejkowane** nie dostaje podniesionego priorytetu wątku — jest tam TODO i uwaga o „potential priority inversion”. Pilniejsze `renderAsync` czeka więc na zadanie z najniższej klasy. Limitu czasu nie ma.
- **Głód całej klasy tła w systemie (zmierzone):** 10 demonów tła (m.in. `fileproviderd`, `triald`, `adprivacyd`, `storekitd`) milczy przez czas czekania i odzywa się przy jego końcu. Najdłuższe przerwy między sekundami, w których pisały ≥ 4 z nich: A3 01:35:35 → 01:36:44, A1 18:22:05 → 18:23:25, B1 (bez sondy) 10:12:42 → 10:12:54. W szybkim S1/PU-052 piszą niemal bez przerwy (68% sekund). S1 zdjęcie: cisza do 13:08:09, czyli do końca odpytywania przez Maestro; nasze zadanie ruszyło 26 s później. S1 ponowienie (47,3 s): 6 takich sekund w trakcie czekania, cisza niepełna.
- **Obciążenie:** `apsd` symulatora w każdym przebiegu w kółko zestawia połączenia TLS (średnio w scenariuszu do 23 na sekundę); w 30 s przed gestem 2,7–3,9 tys. linii/s w trzech porażkach dodawania zdjęcia wobec 1,1–1,7 tys. w pięciu zmierzonych pozostałych. To korelacja. Zużycia CPU maszyny w artefaktach nie ma, więc głównego winowajcy obciążenia nie wskazuję.

## 3. Sonda
Do wystąpienia opóźnienia niepotrzebna: ≥ 5 s w 3 z 6 operacji bez sondy i w 6 z 12 z sondą. Mechanizmu nie znalazłem: moduł ładuje się dopiero po stuknięciu panelu (wyłączonego w E2E), nie ma zadań przy starcie, `package-lock.json` i kod zdjęć są identyczne z d6630797, AlarmKit jest łączony słabo. **Czego nie wykluczam:** opóźnienia > 60 s są tylko z sondą (4 z 12 wobec 0 z 6) — próba za mała, by odróżnić przypadek od dodatkowego obciążenia. Zakres `apsd` jest podobny (B2: 729–2832 linii/s, przebiegi sondy: 1–4793).

## 4. Wydanie 1.0.4 i użytkownicy
Ten sam kod jest w d6630797, więc **wada dotyczy 1.0.4**: zdjęcia projektu, etykiety włóczki (`app/wloczka.tsx:58`) i „Share”. Ocena: **brzegowa**. Na iPhonie nie zmierzono; wniosek z kodu: opóźnienie wymaga zajętego procesora, zwykle krótkie.
- **Skutek:** po wyborze zdjęcia menu znika i nic nie informuje o pracy; miniatura albo arkusz pojawia się później.
- **Utrata:** samo czekanie nie gubi zdjęcia. Gdy jednak system albo użytkownik zakończy aplikację przed końcem przekodowania, zdjęcie nie trafi do projektu i nie będzie komunikatu. Z biblioteki oryginał zostaje; **zdjęcie z aparatu jest tylko w pamięci podręcznej aplikacji** (kod nie zapisuje go w Zdjęciach), więc w praktyce przepada. Ryzyko małe, skutek nieodwracalny.
- Zachowanie klasy tła w trybie niskiego zużycia energii: nie sprawdzone.

## 5. Dlaczego bez poprawki i co dalej
- **Łatka w `node_modules` byłaby pozorna:** CI linkuje `ExpoImageManipulator` jako gotowy XCFramework (job 156921935304, „Precompiled modules: 📦 ExpoImageManipulator (57.0.21)”). Aktualizacja też nie pomoże: `.background` jest w 57.0.23, 58.0.16 i na `main` Expo.
- **Kierunek poprawki (osobne zlecenie):** przekodowanie we własnym module jako zwykła `AsyncFunction` (kolejka `.userInitiated`), za tym samym adapterem `src/platforma/obrazy.ts`; test na plikach z orientacją EXIF i HEIC. Na Linuksie nie da się tego skompilować ani sprawdzić.
- **Eksperyment A, najtańszy (ok. 5–10 min maszyny macOS, szacunek):** program w Swift na `macos-26`: procesor zajęty, 30 prób „pilne zadanie czeka na `Task(.background)`” na przemian z `.userInitiated`. Potwierdza albo obala mechanizm bez aplikacji.
- **Eksperyment B, rozstrzygający:** gałąź z poprawką, pełny przebieg i dwa ponowienia części 3 iphone = 9 operacji. Build trwał 23 min, część 3 od 93 do 105 min, więc ok. 2 h i dwa razy ok. 1 h 45 min. Dziś ≥ 5 s ma 9 z 18 operacji; 0 z 9 po poprawce dałoby p ≈ 0,002.
- **Obaliłoby werdykt:** opóźnienie ≥ 5 s po poprawce albo brak różnicy priorytetów w A.
- **Do tego czasu** ponowienie części 3 może wyjść zielone lub czerwone niezależnie od sondy; czerwone PU-052/PU-288 z „recode running” to ta wada. Dłuższy limit byłby maskowaniem.
