# ES4 — czerwona bramka na kandydacie 1.0.2 (run 46211151209, 3258b386): scen. 53 (P-282, Word)

Sesja ES4 (rola 07-jakosc, tryb fix, moduł e2e-mobilne; KO-259), 2026-11-29. Gałąź `claude/es4-bramka-word-2026-11-29` od `3258b386` (kandydat 1.0.2 = a86117f4 + ES3 docs + FX4). Zakres: diagnoza i klasyfikacja; **bez zmian scenariuszy, progów, asercji i kodu aplikacji; bez ponowień i dispatchu** (polecenie KO-259, P-091 9a).

Dowody (pobrane przez MCP do scratchpada sesji, nie commitowane; repo publiczne): artefakt `e2e-czesc-2-iphone` 15292463826 (sha256 `20d96d9b…2fc2c`, zgodny z `digest`), `e2e-czesc-1-iphone` 15293650625 (tylko PU-057), logi jobów 141189657751 (cz. 2), 141185170447 (eksperymenty-wzoru), 141189657702/720/736 (cz. 1, 3, 4). Czasy z `commands.json` (`metadata.duration`, `timestamp`).

## Wynik runu

Zielone: build, swift-test, zegarek-ikona, cz. 1, 3, 4 iPhone, cz. 1 iPad (zadania). Czerwone: **cz. 2 iPhone** — `czerwony 53-p-282-word-tabela-obraz` (bramka, `wyniki.txt`; pozostałe 26 scenariuszy cz. 2: zielone; PU-135 AX5 2/2 w osobnym kroku informacyjnie) oraz `eksperymenty-wzoru` (kod 65, znane od ES2).

## 1. P-282 — dwa podejścia

Scenariusz `e2e/scenariusze/53-p-282-word-tabela-obraz.yaml`: trzy warianty (tekst, tabela, obraz), każdy na czystej instalacji (`launchApp clearState`), `extendedWaitUntil wzor-widok` 70 s (linie 23, 38, 53).

| | Podejście 1 (02:30:33, 195 s) | Podejście 2 (ponowienie P-091 9a, 02:34:32, 203 s) |
|---|---|---|
| tekst | zielony, widok po 7,3 s (krok 32) | zielony, widok po 4,0 s |
| tabela | **krok 72** `extendedWaitUntil wzor-widok` — FAILED po 70,6 s (junit: „id: wzor-widok is visible”) | zielony, widok po 4,9 s (krok 72), zrzuty `53-tabela-*` |
| obraz | nie dotarło | **krok 100** (`subflows/projekt-roboczy.yaml`, „+1 → `licznik-wartosc` = 2”) FAILED po 19,1 s — **przed** otwarciem Worda |

**Podejście 1, zrzut** (`step-073-assertCondition-wzor-widok.png`): ekran „Pattern” z oknem «Oczko couldn’t finish converting this file —  took too long to convert. Nothing was added. Save it as a PDF and add the PDF, or try again.» Widok wzoru się nie otworzył; aplikacja zgłosiła limit konwersji 60 s (`modules/oczko-wzor/ios/KonwersjaNaPdf.swift:10`). Okno ma pustą nazwę pliku w cudzysłowie (dwa znaki cudzysłowu bez treści) — uwaga dla 08/04, nie badana tu. W `device-simulator.log` w oknie 02:32:25–02:33:35: w procesie Oczko tylko zapytania XCTAutomationSupport i wpis MT responded in time; **zero linii WebContent** (WebContent loguje w wariancie tekst o 02:31:30 i w udanej tabeli podejścia 2 o 02:36:10) — WKWebView nie zaczął ładować pliku, aplikacja nie była zawieszona.

**Podejście 2, zrzut** (`step-101-assertCondition-2.png`) i hierarchia (`screen-hierarchy/step-101-…json`): licznik pokazuje „2”, „current row”, `e2e-licznik-wejscia` „plus 1 … saves ok: plus 1”, ale `e2e-pomiar-plus` = „first 17162 ms”. Asercja „2” poprawna (ZM-21, P-1157); UI zareagował po ~17 s, a asercja miała 19 s. Odniesienie: w artefakcie cz. 2 62 odczyty „first N ms”, mediana 161 ms, p90 910 ms, drugi największy 2073 ms (scen. 18); w tym samym scenariuszu pozostałe stuknięcia 77 i 112 ms (warianty tekst, tabela) i 374/65 ms (podejście 1). `launchApp` w P-282 (16,7–23,3 s) mieści się w rozkładzie cz. 2 (mediana 15,5 s, p90 25,3 s, max 29,0 s; 52 uruchomienia).

**Klasyfikacja ponowienia:** to zwykłe ponowienie P-091 9a (`PONAWIALNE`), nie ponowienie po awarii maszyny: `wyniki.txt` bez „awaria-maszyny”, `e2e-awaria-maszyny.mjs` nie wskazał przyczyny (junit i `commands.json` obecne, sterownik wstał).

## 2. Klasyfikacja: (c), z powodami przeciw (b) i (d)

**(c) niestabilność maszyny / konwersji.** (1) Ten sam plik raz >60 s, raz 4,9 s; ten sam kod i obraz aplikacji. (2) Drugie podejście pada w innym miejscu niż pierwsze i bez związku z Wordem: 17-sekundowy postój UI na ekranie licznika świeżej instalacji. (3) W tym samym runie `eksperymenty-wzoru` W1 „obraz: przekroczono_czas” (log joba 141185170447: `W1 obraz: wynik ["powod": przekroczono_czas, "ok": 0]`, 186 s) — xcodebuild, bez UI i bez widoku wzoru, ta sama konwersja Worda → PDF. Także cz. 1–4 mają inne czerwone informacyjne (P-1179).

**Przeciw (b), regresji FX4** — odczyt kodu, `git diff a86117f4 3258b386`:
- FX4 zmienia `modules/oczko-wzor/ios/WidokWzoru.swift` (+`PolitykaZapisuRysunku.swift`, pola diagnostyki w `index.ts`, `WzorWidokNatywny.tsx`, panelu E2E). Obserwatory `willResignActive`/`didEnterBackground`/`willTerminate` są rejestrowane w `init` **widoku wzoru** (ok. linii 281–285 po zmianie) i wołają `zapiszTeraz`; `zapiszWNastepnymObiegu` także kończy się na `zapiszTeraz`, który zapisuje tylko strony z `doZapisu` (zmieniony rysunek). Bez narysowanej kreski i bez instancji widoku nie ma pracy do wykonania.
- Konwersja Worda (`Konwersja.naPdf` → `KonwerterStrony`, `modules/oczko-wzor/ios/KonwersjaNaPdf.swift:15-24`) nie dotyka `WidokWzoru`; wynik trafia do widoku dopiero po sukcesie. W podejściu 1 widoku nie było.
- Podejście 2 stoi na ekranie licznika świeżej instalacji (Dziś → „Kontynuuj ›” → licznik); `WidokWzoru` nie powstaje. Poprzedni wariant kończy `launchApp clearState` (zabicie procesu), a przy zabiciu `zapiszTeraz` z pustym `doZapisu` nic nie zapisuje.
- Ograniczenie: nie wykluczam odczytem pośredniego wpływu na zasoby maszyny; dowodem rozstrzygającym byłoby ponowienie (P-1180), którego tu nie uruchamiam.

**Przeciw (d), wady scenariusza:** asercje i kroki są poprawne (ZM-21; ES1/ES2). Zauważone, bez zmiany: krok `extendedWaitUntil … 70000` jest dłuższy niż limit aplikacji 60 s, więc porażka konwersji ujawnia się dopiero po 70 s i jako „widok nie jest widoczny”, a nie jako wynik konwersji; alert w zrzucie to rozróżnia.

## 3. Luki

- Run 46194765775 (a86117f4) i 46176830318 (1e899a31): P-282 zielony wg polecenia KO-259; artefaktów tamtych runów w ES4 nie czytałem.
- Czy konwersje Worda w lokalnym środowisku właściciela (urządzenie, nie symulator na runnerze) mają to samo ryzyko: nie sprawdzono; to krok F/08, nie ES4.
- Przyczyna zawieszenia UI o 17 s i braku WebContent przez 60 s: [DO USTALENIA] (obciążenie maszyny `macos-26`? log symulatora nie rozstrzyga; ostrzeżenie „GL pipe is running in software mode” występuje w całym przebiegu).

## 4. Rekomendacja

Patrz P-1180 (A: ponowić zadanie cz. 2 bez zmian jako wyjątek nazwany od P-091 9a; B: diagnoza 08 konwersji i PU-057; C: rozbicie scenariusza — odradzam, zmienia SHA kandydata).
