# 0038. U7-B: forma przypominacza na ekranie blokady rozstrzyga jedno sprawdzenie na urządzeniu właściciela (osobny wczesny build TestFlight z flagą kompilacji, trzy mechanizmy naraz); bez łączenia z buildem kandydata 1.0.3
Data: 2026-11-30 · Status: **przyjęta** (koordynator M9, 2026-11-30, bez weta; P-1186; ryzyko numeru buildu: P-1192) · Rola: 05 (fix AR2; KO-265, ZM-29) · Uzupełnia: ADR-0037 (reguła 4, `isStale`) · Zależy od: P-1099, P-1103, P-1110, P-1127, P-1182, P-1185 (bezpiecznik 1), PB1 (`docs/architektura/eksperymenty/1-0-2/prototyp-b-wynik.md` na gałęzi `claude/pb1-prototyp-b-2026-11-28`, 95090fa3)

## Kontekst i problem
B2 (P-1103) i karta zwinięta po 2 h (P-1110) zmieniają wygląd Live Activity przy `context.isStale`, czyli po `staleDate`, gdy proces Oczka jest zawieszony albo zakończony. PB1 na symulatorze iOS 26 (run 46142988157): `Text(timerInterval:)` przerysowuje się bez procesu (TAK), widok compact po `staleDate` bez zmiany do 45 s po terminie (NIE). Nie logowano `ActivityState`; ekranu blokady nie obserwowano. Dokumentacja jest niejednoznaczna (rejestr Apple 22c/22d, P-1099). Bez dowodu z urządzenia kod widoku `isStale` nie trafia do wydania (P-1182: bez atrap).

## Czynniki decyzji
- **Fakty o platformie (odczyt 2026-11-30, curl `https://developer.apple.com/tutorials/data/documentation/<ścieżka>.json`):**
  - `activitykit/activitycontent/staledate`: „When time reaches the configured stale date, the system considers the Live Activity out of date, and the ActivityState of the Live Activity changes to stale.” — zmiana stanu bez aplikacji jest udokumentowana.
  - `activitykit/activitystate/stale`: „At the specified date, the activityState changes to `stale` and you can update the Live Activity to indicate that its content is out of date.” — przerysowanie bez aktualizacji z aplikacji nie jest obiecane.
  - `activitykit/activity/activitystateupdates-swift.property`: „An asynchronous sequence you use to observe activity state changes.” — log stanu jest możliwy tylko, gdy proces żyje; po powrocie do aplikacji wystarcza odczyt `activityState`.
  - `swiftui/progressview/init(timerinterval:countsdown:)`: „Creates a progress view for showing continuous progress as time passes.” Strona nie mówi nic o widżetach ani Live Activity → czy pasek idzie bez procesu, **[DO USTALENIA]** (to samo sprawdzenie).
- Symulator ≠ urządzenie (PB1); właściciel ma iPhone'a (fakty właściciela), testuje na buildzie z TestFlight.
- KO-241: `willTerminate` kończy wszystkie Live Activity (`KoniecProcesu`, jest w 1.0.2 @3258b386) — w sprawdzeniu właściciel **nie** zamyka Oczka przeciągnięciem; scenariusz to rzeczywisty przypadek użytkownika: zablokowany telefon, aplikacja zawieszona (Oczko nie ma trybu tła dla dźwięku ani lokalizacji, więc po przejściu w tło jest zawieszane).
- Zero utraty danych: build sprawdzenia nie może migrować bazy właściciela do schematu, którego nie zna wersja, do której właściciel wróci (`migruj` odrzuca bazę nowszą: `src/dane/migracje/migruj.ts`, `wersja_nowsza`).
- Koszt stały 0 zł; P-1182: połączenie z kandydatem tylko, gdy NIE nie zostawia nieużywanego kodu w wydaniu.

## Rozważane opcje
- **(a) Sprawdzenie na urządzeniu** (P2 z P-1099) — tu w wariancie „trzy mechanizmy naraz”: M1 `Text(timerInterval:)`, M2 `ProgressView(timerInterval:countsDown:)`, M3 znacznik przy `isStale` + log `ActivityState`.
- **(b) Forma bez `isStale`** na mechanizmie, który rysuje system bez procesu. B1 (zawsze widoczny „Ostatni +1” na `Text(timerInterval:)`) 04 odrzuciło jako drugi zegar obok stopera (P-1103). Wariant 05 do oceny 04: **B3** — cienki pasek `ProgressView(timerInterval: ostatniPlus…ostatniPlus+próg, countsDown: false)` przy „+1”, widoczny tylko przy włączonej podpowiedzi; napełnia się przez próg i zostaje pełny. Bez cyfr (nie jest drugim zegarem), ale bez tekstu „Rząd n skończony?” (tekst w chwili progu wymaga `isStale`). Warunek techniczny: M2 = TAK.
- **(c) 1.1** (bezpiecznik 1, P-1185).

## Decyzja
**(a) jako pierwszy krok, jednym buildem dla M1–M3; wynik wybiera formę według drzewa niżej.** Sprawdzenie odpowiada na pytanie, którego nie rozstrzyga ani dokumentacja, ani symulator, i kosztuje właściciela ok. 10 min. Mierzenie M2 w tym samym przebiegu sprawia, że przy NIE dla M3 decyzja o (b) nie wymaga drugiego buildu.

**Drzewo decyzji (zapis wyniku w `docs/decyzje.md`, koordynator):**
1. M3 = TAK → B2 (P-1103) i karta zwinięta (P-1110) w 1.0.3; `staleDate` z progiem w stanie v3 (ADR-0037 reguła 4, SD).
2. M3 = NIE, M2 = TAK → B3 do 04 (przejście poznawcze); przyjęte → 1.0.3, odrzucone → (c). Karta zwinięta (P-1110) → 1.1 (jej mechanizm to `isStale`).
3. M3 = NIE, M2 = NIE → (c) 1.1, ZM-29 „przesunięte na 1.1”, brak kodu `isStale` w wydaniu.
4. Nierozstrzygnięte (brak zrzutu, Live Activity się nie pojawiła, `activityState` ≠ `stale` po terminie) → jedno ponowienie po poprawce prototypu; potem decyzja koordynatora.

**Łączenie z buildem kandydata 1.0.3: nie.** Powody: (1) wynik decyduje, czy 07 i 08 w ogóle piszą kod B2/B3; sprawdzenie przy kandydacie dałoby wynik po pracy 08, więc albo kod B2 powstałby „na próbę” (atrapa przy NIE, P-1182), albo B2 i tak poszłoby na 1.1; (2) binarka kandydata nie może zawierać prototypu (P-1182), więc i tak byłyby to dwa buildy; (3) build sprawdzenia na bazie 1.0.2 nie migruje bazy właściciela (niżej). Kompromis: jeden dodatkowy przebieg macOS (ok. 100 min CI, P-1182 [OCENA]) i osobna instalacja z TestFlight.

### Co zbudować (zadanie 08 + 10; 05 nie koduje)
1. **Baza:** commit buildu 1.0.2 (3258b386, build 1261; schemat v2) + prototyp z PB1 (75ae43c1) dostosowany jak niżej, na osobnej gałęzi `claude/u7b-proba-urzadzenie-<data>`. **Nie z gałęzi integracji:** po U8-A ma migrację 0003; baza właściciela w v3 nie otworzyłaby się po powrocie do 1.0.2 (`wersja_nowsza`) → ryzyko utraty dostępu do danych do czasu 1.0.3.
2. **Przełącznik:** flaga kompilacji `OCZKO_PROTOTYP_B` (jak PB1; plik `PrototypB.swift` w całości pod `#if`, `kontrola-flagi.mjs` zielona). Build z flagą to „ukryty przełącznik”: w buildzie wydania kodu nie ma, a w buildzie sprawdzenia prototyp startuje sam przy otwarciu aplikacji (zamiast zmiennej środowiska z PB1, której na urządzeniu nie da się ustawić). Bez gestu i ustawienia w interfejsie (to byłby kod w wydaniu). Workflow: osobny plik (np. `proba-u7b-testflight.yml`, kopia `testflight.yml` z `SWIFT_ACTIVE_COMPILATION_CONDITIONS`) — rola 10/08; `testflight.yml` i `jakosc-ios.yml` bez flagi (kontrola PB1).
3. **Karta prototypu** (ekran blokady i widok rozwinięty; compact jak PB1): nagłówek „Próba U7-B” + godzina `staleDate` jako tekst statyczny (`Text(date, style: .time)`, żeby właściciel wiedział, kiedy zrobić zrzut 2); M1 `Text(timerInterval: start…distantFuture, countsDown: false)`; M2 `ProgressView(timerInterval: start…staleDate, countsDown: false)`; M3 tekst „PRZED” albo, przy `context.isStale`, „PO” z ramą (kształt, nie tylko kolor). `staleDate = start + 120 s`.
4. **Log `ActivityState`:** od startu do zawieszenia zadanie na `activityStateUpdates` dopisuje `czas, stan` do `Documents/proba-u7b.log`; przy każdym powrocie na pierwszy plan dopisany odczyt `activityState` każdej aktywności i okno (`UIAlertController`) z całym logiem. Prototyp **nie** aktualizuje Live Activity po starcie (aktualizacja z aplikacji unieważniłaby pomiar).
5. **Dystrybucja:** TestFlight, tylko grupa wewnętrzna. Wysłanie do Apple za zgodą właściciela w dzienniku zgód (zbiera koordynator; CLAUDE.md: u właściciela zostaje wysyłka do Apple).
6. **Numer buildu (ryzyko, P-1192).** `testflight.yml` liczy numer = `run_number × 10 + run_attempt + 1000` (ADR-0014 D3a, P-1151; 1.0.2 = run 26 → 1261), a protokół F nazywa się numerem buildu (KO-249). Skutki:
   - build sprawdzenia przez `testflight.yml` zająłby jeden `run_number` → kandydat 1.0.3 dostałby numer o 10 wyższy niż w planie, a protokół trzeba by przemianować (`git mv`, P-1151) — **odrzucone**;
   - osobny workflow ma własny licznik przebiegów → ten sam wzór dałby numer niższy niż 1261 (np. 1011) → **odrzucone**;
   - **przyjęte:** osobny workflow z numerem podanym jawnie na wejściu (`workflow_dispatch`, pole wymagane), w luce wzoru `testflight.yml` między 1.0.2 a kandydatem: **1265** (`run_attempt` 5 przebiegu 26 nie wystąpi; kandydat z przebiegu 27 = 1271 > 1265), wersja **1.0.3** [DO USTALENIA 10: czy ASC przyjmie 1.0.3 (1265) przed kandydatem 1.0.3 (1271) — numer rośnie, więc kolejność jest zachowana]. Licznik `testflight.yml` się nie zmienia, więc numer kandydata i nazwa protokołu zostają według planu.
7. **Jak właściciel odróżnia i wygasza build sprawdzenia (żeby nie trafił do recenzji):**
   - w TestFlight build ma numer **1.0.3 (1265)** i opis „Co testować”: „PRÓBA U7-B — NIE WYSYŁAĆ DO RECENZJI”; w aplikacji karta „Próba U7-B” na ekranie blokady;
   - kandydat 1.0.3 ma numer **≥ 1271**; przy dodawaniu buildu do wersji 1.0.3 w App Store Connect wybierasz tylko numer ≥ 1271 (numer kandydata poda 10 w dzienniku wydań);
   - po wysłaniu zrzutów: App Store Connect → Aplikacje → Oczko → TestFlight → build 1265 → „Wygaś build” (Expire Build); wygaszonego buildu nie da się zainstalować ani dodać do wersji. Rola 10 może zamiast tego wygasić go przez API App Store Connect (pole `expired` buildu) [DO USTALENIA 10: odczyt dokumentacji API przed użyciem];
   - 10 dopisuje w dzienniku wydań wiersz „1.0.3 (1265) — próba U7-B, bez recenzji, wygaszony <data>”.

### Kroki właściciela (≤ 10 min; telefon po polsku)
1. TestFlight → Oczko → zainstaluj build „Próba U7-B” (numer poda 10). (1 min)
2. Otwórz Oczko. Po ok. 5 s pojawi się karta „Próba U7-B” (na górze ekranu albo po zablokowaniu). Zapamiętaj godzinę z napisu na karcie.
3. **Od razu zablokuj** telefon przyciskiem bocznym. **Nie zamykaj** Oczka przeciągnięciem w przełączniku aplikacji (to kończy kartę, KO-241).
4. Ok. 1 min po otwarciu: stuknij ekran, nie odblokowuj, zrób zrzut ekranu blokady (przycisk boczny + głośniej). Zrzut 1.
5. Co najmniej 1 min po godzinie z karty (ok. 3 min po otwarciu): zrzut ekranu blokady tak samo. Zrzut 2.
6. Odblokuj, otwórz Oczko: pojawi się okno z dziennikiem. Zrzut 3.
7. Powtórz kroki 2–6 raz (drugi przebieg; prototyp startuje od nowa przy otwarciu).
8. Wyślij 6 zrzutów koordynatorowi. Potem zainstaluj z TestFlight build 1261 albo poczekaj na kandydata 1.0.3 (baza bez zmian, schemat v2).

### Kryterium (2 przebiegi; zrzuty 1 i 2 z ekranu blokady)
- **M1 TAK:** czas na zrzucie 2 większy niż na zrzucie 1 o ≥ 60 s w obu przebiegach.
- **M2 TAK:** pasek na zrzucie 1 częściowy, na zrzucie 2 pełny, w obu przebiegach.
- **M3 TAK:** zrzut 1 „PRZED”, zrzut 2 „PO” w obu przebiegach; log: `stale` po terminie (diagnoza). **M3 NIE:** „PRZED” na zrzucie 2 w przebiegu z logiem `stale` (system zmienił stan, widok się nie przerysował). Log `active` po terminie → nierozstrzygnięte (punkt 4 drzewa).

### Konsekwencje
- Dobre: decyzja o B2/B3/1.1 przed pracą 07 i 08; jedna sesja właściciela odpowiada na trzy pytania; build wydania bez prototypu; baza właściciela nietknięta.
- Złe: osobny build i ok. 100 min CI [OCENA]; 10 min właściciela poza testem F 1.0.3; wynik z jednego modelu iPhone'a i jednej wersji iOS (ryzyko szczątkowe nazwane: inne modele i iOS).
- Od czego zależy: zgoda właściciela na wysyłkę buildu do TestFlight; okno maszyn macOS (ok. 23:00–14:00 UTC); 04 dla B3.

### Potwierdzenie
- `node docs/architektura/eksperymenty/1-0-2/prototyp-b/kontrola-flagi.mjs` na gałęzi sprawdzenia i na integracji → kod 0 (flaga tylko w workflowie sprawdzenia i pod `#if`).
- Wynik (zrzuty, log, werdykt M1–M3) w `docs/decyzje.md` i w wierszu ZM-29; dziennik wydań: wiersz buildu sprawdzenia „bez recenzji”.
- Przy M3 NIE: `grep -rn "isStale" targets/ modules/` na kandydacie 1.0.3 → brak trafień poza `#if OCZKO_PROTOTYP_B`.

## Opcje: zalety i wady
### (a) — zalety: dowód z urządzenia, jedna sesja na M1–M3 · wady: osobny build, 10 min właściciela, jeden model telefonu
### (b) B3 bez sprawdzenia — zalety: bez buildu sprawdzenia · wady: M2 nie jest udokumentowany dla Live Activity; bez tekstu „Rząd n skończony?”; 04 jeszcze go nie oceniło
### (c) 1.1 od razu — zalety: zero pracy w 1.0.3 · wady: rezygnuje z formy, której nie wykluczono na urządzeniu (P-1182)
### Łączenie z kandydatem — zalety: jedna instalacja · wady: wynik po pracy 08 (atrapa albo i tak 1.1), dwie binarki z jednego commitu, migracja 0003 w buildzie sprawdzenia
