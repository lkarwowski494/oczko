# ES3 — czerwona bramka na kandydacie 1.0.2 (run 46194765775, a86117f4): scen. 31 (NFR-WYD-001) i PU-008

Sesja ES3 (rola 07-jakosc, tryb fix, moduł e2e-mobilne; KO-257), 2026-11-29. Gałąź `claude/es3-bramka-1-0-2-2026-11-29` od `a86117f4` (kandydat 1.0.2 po ES2 i FX3). Zakres: diagnoza i klasyfikacja; **bez zmian scenariuszy, progów, asercji i kodu aplikacji** (ten zakaz wynika z polecenia; dlatego nie ma tu testu „czerwony → zielony” ani mutacji — nic nie zmieniono). Decyzje: P-1171…P-1173.

Dowody (pobrane przez MCP do scratchpada sesji, nie commitowane; repo publiczne): artefakt cz. 4 iPhone tego runu `15287034907` (sha256 `60bcc002…cb9ae`, zgodny z `digest` z MCP), artefakt cz. 3 iPhone `15286417516` (scen. 122; sha256 `dc89cfec…ef48e`), punkt odniesienia — cz. 4 iPhone runu 46176830318 (1e899a31) `15280345863` (sha256 `2d30232d…fff8`). W każdym: `commands.json`, `screen-hierarchy`, `screenshots`, `logs/device-simulator.log`, junit `*.xml`. Dziennik jobu cz. 4 (`job 141138381610`) i `eksperymenty-wzoru` (`job 141133354440`) pobrane z `get_job_logs`.

## Wynik runu

Części 1–3 iPhone i iPad zielone. Cz. 4 iPhone: `czerwony` = `31-nfr-wyd-001-reakcja-licznika` (bramka); `czerwony-informacyjnie` = `100-pu-008-…` (ponowione raz, P-091 9a, czerwone drugi raz); reszta zielona (`wyniki.txt`: 27 zielonych, 1 czerwony, 1 informacyjny). `Scenariusze w osobnym kroku (AX5)` cz. 4 zielony jako krok (porażka 120 jest informacyjna). `eksperymenty-wzoru`: `W1–W3 (xcodebuild test)` kod **65** (`testW1WordNaPdf`, `modules/oczko-wzor/TestyOknaMaszyn/Testy/EksperymentyTests.swift:34-35`, `** TEST FAILED **` w logu jobu) — znane informacyjne (Word → PDF), nie zmienia bramki.

## 1. Scen. 31 · NFR-WYD-001 — klasa (c): niestabilność pomiaru na maszynie, nie regresja

**Co padło.** Krok 130 (ostatnia asercja): `p95 ([0-9]|[1-9][0-9]|100) ms, n = 20; first [0-9]+ ms` nie pasuje; wartość licznika (22) poprawna. Hierarchia kroku 130 (`screen-hierarchy/step-130-…json`): `e2e-pomiar-plus` = **„p95 107 ms, n = 20; first 167 ms”**.

**Wartości z dziennika symulatora** (`logs/device-simulator.log`, kolejne odczyty panelu w XCTest; p95 liczy `src/kompozycja/e2e/panele.tsx:164-170` (`p95`) = ceil(0,95·n)-ta wartość rosnąco, więc przy n = 20 to **19. wartość, czyli druga największa**):

| Przebieg | Maszyna / część | p95 (n = 20) | first | Odczyty przyrostowe (wniosek o próbkach) |
|---|---|---|---|---|
| **a86117f4, run 46194765775 (scen. 31)** | cz. 4 | **107 ms** | 167 ms | 1. próbka 50; 3.: 83; 7.: 107; 8.: **125**; od 8. do 19. max = 125; n = 20: druga największa = 107 → **2 z 20 próbek > 100 ms (125 i 107)**, pozostałe 18 ≤ 83 |
| 1e899a31, run 46176830318 (scen. 31, zielony) | cz. 4 | 77 ms | 164 ms | max 85 do n = 19; n = 20: 77 → **wszystkie 20 próbek ≤ 85** |
| a86117f4, ten sam run (scen. 122, bez panelu wejść, informacyjny; zielony) | **cz. 3** (inna maszyna) | 33 ms | 77 ms | max 42 do n = 19 |

Uwaga do 122: to inny job i inna maszyna niż 31 (`e2e/czesci.json`: 31 w cz. 4, 122 w cz. 3), więc nie rozdziela „panel wejść” od „maszyna”; jest tylko dowodem, że w tym samym runie maszyna cz. 3 mierzyła licznik poniżej 50 ms.

**Klasyfikacja.**
- **Nie (b).** (1) Diff `1e899a31..a86117f4` w kodzie aplikacji = jedna linia stylu w `src/ekrany/Oferty.tsx` (`flexWrap` paska przycisków tekstowych arkusza Pro; `git diff --stat 1e899a31 a86117f4 -- src app modules`: 1 plik, 2 wstawienia, 1 usunięcie). Arkusz ofert otwiera się dopiero po stuknięciu odnośnika na ekranie licznika (`src/ekrany/Licznik.tsx:194`, `limit-oferta-link`); scenariusz 31 go nie otwiera ani nie renderuje, więc ścieżka „+1” i panel `e2e-pomiar-plus` są bez zmian. Scenariusz 31 też bez zmian od ES1 (zmiany ES2 dotyczą 30, 54, 55, 91, 109, 124). (2) Regresja przesunęłaby cały rozkład, w tym `first` i zwykłe próbki; tu `first` 167 vs 164 ms, a 18 z 20 próbek ≤ 83 vs ≤ 85 — różnicę robią dwie próbki z ogona.
- **(c).** (1) Maszyna cz. 4 była wolniejsza w tym runie: 27 niezmienionych scenariuszy cz. 4 (te same pliki, ten sam kod poza Oferty) trwało w junit **mediana ×1,28** dłużej niż w runie odniesienia (suma 4139 s vs 3504 s; sam scen. 31: 217,5 s vs 166,9 s); mediana trwania polecenia `tapOnElement` w scen. 31: 2325 ms vs 1877 ms (`commands.json`). (2) Historia wyników 31 na integracji i `main` (z raportów, nie z ponownego liczenia): DG2 (run 45971994915, `main` af327fd7) — czerwony, p95 98 ms przy n = 18 i zgubione stuknięcie (`skipping event`), margines 2 ms (`dg2-e2e.md`, pkt 6); ES1 (run 46158712047) — czerwony przed pomiarem (krok 19, wartość +1, ZM-21; poprawione); 46176830318 — zielony, 77; ten run — czerwony, 107. Wcześniej, zanim BX20/BX22 skróciły ścieżkę „+1” i zbiły powiadomienia panelu: 162 (P-925), 170 (P-936), 116 vs 82 (P-958). Budżet 100 ms jest więc przekraczany przez ogon w złych przebiegach, a zielone mają margines 15–25 ms; nie ma serii przebiegów z jednym stałym przekroczeniem. (3) **Tryb GL (programowy / sprzętowy renderer symulatora): nie potwierdzony** — `jakosc-ios.yml` nie ustawia renderera, a `device-simulator.log` nie ma wzmianki o rendererze (`grep -ci "SoftwareRenderer\|MTLSimDriver\|Metal"` = 0 w obu logach); `[DO USTALENIA]`.
- **Czego ta klasyfikacja nie dowodzi.** Dwa odstające wyniki mogą wynikać z maszyny, z jednorazowego zatrzymania w aplikacji (np. GC, odczyt dysku) albo z wąskiego marginesu aplikacji; z jednego przebiegu tego nie rozdzielę. Rozstrzygnie kolejny przebieg cz. 4: p95 ≤ 100 potwierdza (c) dla tego runu; ponowne przekroczenie przy ≥ 2 próbkach z ogona to sygnał systematyczny do 08.
- **Metoda jest krucha (obserwacja, nie zmiana):** p95 z n = 20 to 19. wartość, więc dwie próbki > 100 ms wystarczą na czerwień przy 18 próbkach ≤ 83 ms. Zmiana n, estymatora albo progu to decyzja produktowa właściciela (NFR-WYD-001, P-456) i poza tą sesją.

## 2. PU-008 (scen. 100, KO-244, obrona ZA1) — klasa nierozstrzygnięta (b/c)

**Co padło.** Oba podejścia (pierwsze i `.ponowienie`, P-091 9a) padły na **ostatniej asercji, kroku 75** (numeracja jak w nazwach plików zrzutów, `step-075-…`; `sequenceNumber` 74 w `commands.json`; po restarcie: `assertVisible id wzor-zakreslenia text "2 highlights"`), nie na wcześniejszych „2 highlights”. Kroki 54 i 59 w tej numeracji (`sequenceNumber` 53 i 58; po drugim pasie i po cofnięciu → nowy pas) zakończone `COMPLETED` w obu podejściach (`commands.json`); kroki 24 i 72 (`sequenceNumber` 23 i 71) to `WARNED` (`optional: true`, tak samo jak w zielonym runie). Błąd: `Assertion is false: "2 highlights", id: wzor-zakreslenia is visible`, po 17,4 s oczekiwania.

**Panel ZA1** (`e2e-wzor-rozjazdy`; `logs/device-simulator.log`): w obu podejściach 119 / 112 odczytów „stroke mismatches: 0” i **jeden** odczyt „**N = 1; last: zmiana strona=0 platno=3 dane=1**”; w hierarchii kroku 75 po restarcie `stroke mismatches: 0`. Ten sam jedyny odczyt (płótno 3 kreski, dane 1) co w zielonym runie 46176830318 (`es2-e2e.md`, sekcja scen. 100). Wniosek: **obrona ZA1 zadziałała** (rozjazd wykryty i naprawiony, `modules/oczko-wzor/ios/WidokWzoru.swift:462-471`, etykieta po nowym pasie, 2 highlights, zgadza się z danymi), a przed ZA1 (DG4: etykieta 3 highlights przy 2 pasach, 6/6 podejść) ta asercja padała.

**Ile zakreśleń widać.** Zrzut `takeScreenshot/100-dwa-zakreslenia.png` (krok 54, przed restartem): „2 highlights” i **2 pasy**. Zrzut kroku 75 (po restarcie, `screenshots/step-075-assertCondition-2_highlights.png`): etykieta „**1 highlight**”, **1 pas** (panel N = 0). Czyli po restarcie wróciło jedno zakreślenie z dwóch: panel i płótno zgadzają się z danymi, a dane z zapisu mają 1 kreskę.

**Klasyfikacja.** Nierozstrzygnięta między (b) a (c):
- Za (c)/czasem: ten sam kod i scenariusz co w zielonym runie (1 zielony, 2 czerwone na jednej maszynie, drugie podejście 4 min później na tej samej maszynie, więc nie są niezależne); maszyna cz. 4 była wolniejsza (pkt 1).
- Za (b): ścieżka naprawy robi `zaplanujZapis(s)` (zegar `StaleWzoru.rysunekZapisMs` = 1000 ms; `modules/oczko-wzor/ios/WidokWzoru.swift:516-521`, `modules/oczko-wzor/Pakiet/Sources/OczkoWzorLogika/StaleWzoru.swift:7`), a od `sequenceNumber` 58 do `stopApp` w `sequenceNumber` 65 mija ponad 30 s (`commands.json`: runFlow kroku 59 trwa 35 s), więc zwykły wyścig zegara z zabiciem aplikacji nie tłumaczy utraty; przyczyna leży gdzie indziej w łańcuchu zapisu (Swift `onRysunek` → `zapiszRysunek` w JS → plik/baza → odczyt po starcie), którego z artefaktu nie odtworzę (logi aplikacji nie trafiają do `device-simulator.log`: 0 trafień na „rysun/zapis”).
- **Historii nie ma**: przed ZA1 scenariusz nigdy nie dochodził do kroku 74 (`dg4-e2e.md`, tabela „Stan PU-008 po restarcie … scenariusz nigdy nie dochodzi”), więc nie ma serii poprzednich wyników tej asercji; są 3 punkty danych (1 zielony, 2 czerwone).
- **Realność:** gdyby (b) — utrata zakreślenia po zabiciu aplikacji = utrata danych użytkownika (zasada wspólna 5, skutek S1); brak dowodu, że dzieje się to na telefonie. Nie zamykam jako „maszyna”.

**Czy blokuje 1.0.2.** Dla bramki CI: nie — PU-008 ma tag `oczekujacy` (`czerwony-informacyjnie`, poza `BRAMKA`, `wyniki.txt`), nie zmienia wyniku joba. Dla wydania: to decyzja koordynatora/właściciela; do tej pory PU-008 jest w teście fizycznym F 1261 (polecenie ES3) i tylko F na telefonie rozstrzygnie, czy zakreślenie po cofnięciu przeżywa zabicie aplikacji.

## 3. PU-135 AX5 (1/2), scen. 120 (osobny krok)

Padł krok 79 (`Assertion is false: id: dzis-karta is visible`, `commands.json` `sequenceNumber` 78, `timeout 20000`) — **identycznie jak w 46176830318** (`es2-e2e.md`: „120 … krok 79, `dzis-karta`”), więc **nie jest nowy**; informacyjny, bez zmian w tej sesji.

## 4. Rekomendacja dla koordynatora (decyzja należy do koordynatora; ES3 niczego nie uruchamia)

| Opcja | Co | Koszt (agent / czekanie / właściciel) | Kompromis |
|---|---|---|---|
| **A. Ponowić tylko zadanie „e2e (część 4, iphone)” bez zmian** (rerun failed jobs); zapis jako wyjątek nazwany od P-091 9a — ponawiamy maszynę/zadanie, nie asercję | 0 agenta (kilka minut koordynatora); czekanie ok. 2 h macOS (job 22:23–00:21 UTC, 118 min); 0 zł (repo publiczne); właściciel 0 | Rozstrzyga 31 (≤ 100 → (c) potwierdzone dla tego runu) i daje PU-008 trzeci punkt. Zielone przykryje kruchość metody i nie wyjaśni PU-008; czerwone 31 z ≥ 2 próbkami z ogona = sygnał do 08 |
| **B. Diagnoza roli 08 dla PU-008 przed ponowieniem** (kod aplikacji; np. wartość liczby kresek w zapisie przed restartem w panelu E2E) | agent 08 ok. 1 cykl; czekanie na przebieg iOS jak w A; właściciel 0 | Daje przyczynę potencjalnej utraty danych zamiast kolejnego punktu statystyki; kosztuje cykl 08 i nowy przebieg, a 31 i tak wymaga ponownego przebiegu cz. 4 |
| C. Zmiana metody 31 (n, estymator lub próg) | decyzja właściciela | **Poza zakresem tej sesji** (zakaz zmiany progu i asercji; NFR-WYD-001, P-456); wymieniona, bo kruchość p95 z n = 20 jest faktem |

**Rekomendacja ES3: A teraz + w teście F 1261 jawny krok PU-008** (ok. 5 min właściciela: zakreśl → cofnij → zakreśl ponownie → zamknij aplikację z przełącznika → otwórz wzór → oczekiwane „2 highlights”); **B tylko wtedy, gdy PU-008 padnie po restarcie po raz trzeci albo F da „1”.** Powód: A jest tanie i odwracalne, rozstrzyga 31 i dodaje dane do PU-008; F jest jedynym dowodem na urządzeniu, a B kosztuje cykl 08 bez pewności, że maszyna nie była przyczyną.

## Czego ES3 nie sprawdziła

- Nie uruchamiałam Maestro ani symulatora (Linux, brak iOS); wszystko z artefaktów i dzienników jobów.
- Historia 31: z raportów DG2, ES1, ES2 i decyzji (P-925, P-936, P-958), nie z ponownego pobrania artefaktów wszystkich runów; wartości p95 sprzed BX20/BX22 dotyczą innego kodu ścieżki „+1”.
- Przyczyna utraty drugiego zakreślenia po restarcie w PU-008 i tryb GL symulatora: `[DO USTALENIA]`.
