# 0042. +1 z Live Activity na zablokowanym iPhonie: intencja `OczkoStuknij` deklaruje jawnie `authenticationPolicy = .alwaysAllowed`, a test F sprawdza stuknięcie bez Face ID
Data: 2026-12-20 · Status: **proponowana** (DG1, KO-297; wybór opcji: koordynator wg P-087) · Rola: 05 (fix) · Uzupełnia: ADR-0008 (decyzja A bez zmian) · Zależy od: ZAL-030, R-025, P-070 (3a), PU-126, rejestr Apple 1g, 23a–23f

## Kontekst i problem
Zgłoszenie z 20.12.2026 (użytkowniczka wersji ze sklepu, 1.0.3 albo 1.0.1 — [DO USTALENIA]; właściciel pyta o to samo): stuknięcie „+1” w Live Activity na ekranie blokady nie dodaje rzędu, dopóki Face ID nie zdejmie kłódki, więc trzeba spojrzeć na telefon. Użytkowniczka ma w Ustawieniach włączony dostęp do Live Activities i widżetów przy zablokowanym telefonie.

Stan kodu: `OczkoStuknij: LiveActivityIntent` (`targets/widget/_shared/Stuknij.swift:12`) nie deklaruje `authenticationPolicy`, `openAppWhenRun` ani `supportedModes`; tak samo w wydanych tagach `v1.0.1-b1241` i `v1.0.3-b1281` (`git show <tag>:targets/widget/_shared/Stuknij.swift | grep -c authenticationPolicy` = 0, 2026-12-20). Przyciski: `Button(intent:)` w `targets/widget/Aktywnosc.swift:212` (−1) i `:227` (+1). Uprawnienia w `app.json:22-27` bez `com.apple.developer.default-data-protection`, więc pliki mają klasę domyślną (dostępne po pierwszym odblokowaniu, rejestr 3a).

## Diagnoza (dokumentacja Apple, odczyt 2026-12-20 curl, rejestr 1g i 23a–23f)
| # | Hipoteza | Dowód | Realność / pewność |
|---|---|---|---|
| H1 | **System wymaga uwierzytelnienia przed wykonaniem przycisku na zablokowanym urządzeniu, a intencja nie deklaruje polityki jawnie.** | WidgetKit (23a): „On a locked device, buttons and toggles are inactive and the system doesn’t perform actions unless a person authenticates and unlocks their device.” App Intents (1g, 23b): wartość domyślna to `alwaysAllowed`, „including when the device is locked”. Sprzeczność trwa od 22.10 (G-03) i nie zniknęła w obecnej dokumentacji. DTS Apple na pytanie o intencje na zablokowanym urządzeniu odsyła do `authenticationPolicy` (forum 756194, szczebel 5, tylko wskazówka). Zgłoszenie w obcym projekcie: Face ID przy przycisku Live Activity zniknęło po jawnym `.alwaysAllowed` (GitHub, szczebel 5, niesprawdzone na urządzeniu). | **realny** (dwa zgłoszenia: użytkowniczka i właściciel). Że to zachowanie systemu, a nie naszego kodu: **pewne** (kłódka i Face ID to interfejs iOS; nasz kod nie ma żadnej ścieżki, która żąda odblokowania). Że jawne `.alwaysAllowed` to usunie: **niepewne** — źródło pierwotne jest sprzeczne, potwierdzają tylko fora (P-017); rozstrzygnie urządzenie. |
| H2 | SDK Xcode 26 (`select-xcode.sh 26`, dziś 26.6) zmienił domyślną politykę. | Strona `authenticationPolicy` nadal podaje domyślne `alwaysAllowed` bez adnotacji wersji (23b). Strona „App Intents updates” (sekcje czerwiec 2025, czerwiec 2026, grudzień 2026) nie wymienia zmiany domyślnej polityki; jedyna nowość o `IntentAuthenticationPolicy` dotyczy encji dla Siri AI (23e). W iOS 26 doszło `supportedModes`, a `openAppWhenRun` jest przestarzałe (23d) — żadna z tych stron nie łączy trybu z uwierzytelnianiem. | **teoretyczny** — brak dowodu w dokumentacji. Wartość domyślna wkompilowana w nasz build (metadane App Intents w archiwum) [DO USTALENIA, kontrola K3 niżej]. |
| H3 | Ochrona danych: plik dziennika zaszyfrowany przy zablokowanym telefonie. | Przy błędzie zapisu Live Activity pokazuje własny komunikat „Odblokuj iPhone’a, aby liczyć.” (`src/i18n/slowniki/pl.json:220`), a nie systemowe Face ID: intencja ustawia `uwaga = .odblokuj` w `modules/oczko-dziennik-plus/ios/Wykonanie.swift:25-30`. Uprawnień data-protection brak (`app.json:22-27`), więc klasa domyślna daje dostęp po pierwszym odblokowaniu (3a). Polityka `requiresLocalDeviceAuthentication` dotyczy danych dostępnych tylko przy odblokowanym urządzeniu (23c) — nie nasz przypadek. | **brzegowy** — tylko po restarcie przed pierwszym odblokowaniem (osobny komunikat, R-025); nie wyjaśnia zgłoszenia. |
| H4 | Ustawienie „Zezwalaj na dostęp, gdy zablokowany” (Live Activities, widżety). | Apple Support (23f) mówi tylko, że opcje udostępniają funkcje na ekranie blokady; nie łączy ich z wykonywaniem intencji. Użytkowniczka ma je włączone, a Face ID i tak jest wymagane. | **nie przyczyna** (aplikacja tego nie zmieni); [DO USTALENIA na urządzeniu], czy wyłączenie ukrywa Live Activity. |
| H5 | Test F tego nie wykrył, bo Face ID odblokowuje po cichu. | PU-126 (`docs/jakosc/przypadki-uzycia.md:276`): „zablokuj telefon → na ekranie blokady +1 ×3 → odblokuj” — osoba testująca patrzy na ekran, więc Face ID zdejmuje kłódkę bez gestu i stuknięcie przechodzi. Krok nie odróżnia „działa bez odblokowania” od „działa po cichym Face ID”. | **realny** (luka testu, nie kodu); czy w protokołach 1221–1302 PU-126 robiono patrząc na telefon — [DO USTALENIA], prawdopodobne. |

Wniosek: przyczyna leży w polityce systemu dla przycisków na zablokowanym urządzeniu (H1). Jedyny udokumentowany mechanizm, którym aplikacja na nią wpływa, to `AppIntent.authenticationPolicy`; nasza intencja go nie ustawia. Czy jawne `.alwaysAllowed` wystarczy dla przycisku Live Activity, dokumentacja nie rozstrzyga — to sprawdza tylko zablokowany iPhone bez Face ID (K4).

## Czynniki decyzji
Rdzeń F-11 (liczenie bez sięgania po telefon) · zero utraty stuknięć (NFR-DAN-002) · nazwy intencji zamrożone (ADR-0008 (4), X-DZ-10) · prywatność: na ekranie blokady nie może pojawić się nic ponad to, co już pokazuje Live Activity · koszt: jeden build i jeden test F.

## Rozważane opcje
A. **Jawna polityka w intencji:** w `OczkoStuknij` jedna linia `static var authenticationPolicy: IntentAuthenticationPolicy = .alwaysAllowed` (nazwa typu, parametr i inicjatory bez zmian). Do tego zmiana PU-126: stuknięcie przy zakrytej kamerze TrueDepth albo z odwróconym wzrokiem, kłódka ma zostać zamknięta, a liczba rosnąć.
B. **Bez zmiany kodu:** uznajemy zachowanie systemu; ZAL-030 dostaje status „obalona dla urządzeń z kodem blokady”, przewodnik (PU-113, rola 04/06) mówi wprost, że iPhone z kodem prosi o Face ID przed +1; PU-126 jak w A, ale z oczekiwanym Face ID.
C. **`supportedModes = .background` (iOS 26+):** deklaracja trybu tła zamiast albo obok polityki. Odrzucone: żadne źródło nie łączy trybu z uwierzytelnianiem (23d), a cel wdrożenia to iOS 18 (ADR-0006), więc i tak potrzebny wariant warunkowy.
D. **Kontrolka ekranu blokady (`ControlWidgetButton`, iOS 18)** zamiast przycisku w Live Activity. Odrzucone: nowa powierzchnia spoza kontraktu zakresu (zasada 1 architekta) i ta sama niewiadoma o uwierzytelnianiu na zablokowanym urządzeniu.

## Decyzja (rekomendacja 05, wybór: koordynator)
**Opcja A**, z B jako planem awaryjnym: jeśli test K4 na buildzie z A nadal pokaże Face ID, wracamy do B (zmiana tekstów przez 04, ZAL-030 obalona) i cofamy linię z A tylko wtedy, gdy przeszkadza (sama w sobie jest zgodna z wartością domyślną z dokumentacji, więc nie szkodzi).

### Konsekwencje
- Dobre: jedna linia, zgodna z dokumentacją (`alwaysAllowed` to wartość domyślna, więc A nie zmienia znaczenia, a tylko usuwa zależność od tego, co system przyjmie przy braku deklaracji); działa także dla Live Activity uruchomionych przez starszą wersję po aktualizacji, bo nazwy intencji się nie zmieniają.
- Złe: przy zablokowanym telefonie każda osoba, która ma go w ręku, może stuknąć +1 albo −1 na pokazywanym liczniku. Realność: **brzegowa**; dane nie wyciekają (Live Activity już pokazuje nazwę i liczbę), a zmiana jest odwracalna: baner „Dodano N rzędów z ekranu blokady … Cofnij” (PU-127) i historia licznika (PU-022). Blokada licznika (F-03, `zablokowany`) dalej wyłącza przyciski.
- Ryzyko szczątkowe: dokumentacja WidgetKit (23a) może opisywać twardą regułę systemu — wtedy A nic nie zmienia i zostaje B. Nie da się tego rozstrzygnąć w CI (P-041), stąd K4.

### Potwierdzenie
- **K1 (Jest, bez urządzenia, rola 07 przed kodem):** w `tests/narzedzia/intencja-migawka.test.ts` asercja, że `Stuknij.swift` zawiera dokładnie jedną deklarację `static (var|let) authenticationPolicy: IntentAuthenticationPolicy = .alwaysAllowed` w `OczkoStuknij`; czerwona na dzisiejszym kodzie, migawka nazw X-DZ-10 bez zmian.
- **K2 (XCTest w `jakosc-ios.yml`, macOS):** `XCTAssertEqual(OczkoStuknij.authenticationPolicy, .alwaysAllowed)` w celu, który kompiluje `_shared` (sprawdza wartość widzianą przez Swift, nie przez system).
- **K3 (kontrola archiwum, rola 08 z 10):** w `Oczko.xcarchive` z przebiegu `testflight.yml` metadane App Intents (`Metadata.appintents/extract.actionsdata` w aplikacji i w `.appex` widżetu, bo `_shared` jest w obu celach) dla `OczkoStuknij` niosą politykę `alwaysAllowed`. Nazwa pliku i pola to **hipoteza [DO USTALENIA]**: najpierw zrzut pliku z archiwum 1302 (bez A) i z buildu z A, porównanie, dopiero potem skrypt w `scripts/natywne/` jak `czlonkostwo-celu.mjs`. Jeśli pola nie ma, K3 odpada i zostają K1, K2.
- **K4 (tylko urządzenie, test F właściciela; zmiana PU-126 przez 07):** iPhone z kodem i Face ID, Live Activity z licznikiem; zablokuj; połóż telefon ekranem do góry i zasłoń dłonią górną krawędź (kamerę TrueDepth) albo odwróć wzrok; stuknij +1 trzy razy. Oczekiwane: liczba na Live Activity rośnie, kłódka przez cały czas zamknięta, brak prośby o Face ID ani kod. Wynik w protokole buildu z A: „przeszło” → ZAL-030 potwierdzona; „Face ID” → opcja B. Dodatkowo raz −1 tak samo.

## Opcje: zalety i wady
### A — zalety: jedna linia, zgodna z dokumentacją App Intents, odwracalna, bez zmiany kontraktu nazw · wady: skutek niepewny do testu K4; stuknięcie możliwe dla osoby trzymającej zablokowany telefon (brzegowe, odwracalne).
### B — zalety: zero kodu, uczciwy opis · wady: F-11 bez wartości dla osób z kodem blokady (większość), tekst w przewodniku i zmiana ZAL-030 przed sprawdzeniem tańszej poprawki.
### C — zalety: nowe API iOS 26 · wady: brak źródła łączącego tryb z uwierzytelnianiem; cel iOS 18.
### D — zalety: kontrolka ma własną powierzchnię na ekranie blokady · wady: poza zakresem, nowa praca 04/08, ta sama niewiadoma.

## Uzupełnienie DG2 (2026-12-21, rola 05 fix, KO-305): A nie działa — nowe hipotezy, test rozróżniający, opcje
Stan: test K4 właściciela na buildzie 1311 (`v1.0.4-b1311` = 129510c1, z A), 21.12: „po kliknieciu +1 dalej probuje wywolac face id”. **Opcja A obalona jako poprawka** (zostaje w kodzie: niczego nie psuje, patrz H9).

### Nowe dowody
- **Metadane builda (pomiar, rejestr 24e):** `OczkoStuknij` w `Oczko.app` i w `OczkoWidget.appex`, przed A (a45042a2) i z A (129510c1): `authenticationPolicy: 0`, `openAppWhenRun: false`, `supportedModes: 1`; A zmieniła tylko `isAuthPolExplicit`. System już przed A dostawał „bez uwierzytelnienia” i „nie otwieraj aplikacji”. To rozstrzyga H1 z części pierwszej: **nie brak deklaracji polityki**.
- Intencja jest w celu aplikacji i w rozszerzeniu (metadane w obu, 24e), jak wymaga WidgetKit (24a); `perform()` działa w procesie aplikacji uruchamianym bez otwierania jej (24b).
- WidgetKit wprost obejmuje Live Activities: „On a locked device, buttons and toggles are inactive and the system doesn’t perform actions unless a person authenticates and unlocks their device.” (23a, ponownie 21.12 — zdanie stoi w akapicie „Widgets and Live Activities can include buttons and toggles…”).
- Trening (P-315): Live Activity przerwy bez przycisków (`targets/rest-widget/RestLiveActivity.swift`, `git grep Button\(intent` = 0 trafień, 21.12) — brak analogii.

### Hipotezy (ekran blokady)
| # | Hipoteza | Dowód | Realność / pewność |
|---|---|---|---|
| H6 | **Reguła systemu: przycisk Live Activity na zablokowanym iPhonie wymaga uwierzytelnienia niezależnie od intencji** (WidgetKit 23a). | Zdanie 23a obejmuje Live Activities; metadane czyste (24e), a Face ID i tak jest; dwa zgłoszenia (użytkowniczka, właściciel); PU-126 przechodziło tylko z cichym Face ID (H5). | **realny, najbardziej prawdopodobny**; pewność **średnia** — sprzeczne z 23b, rozstrzyga K5 krok 3 (i) i 4. |
| H7 | Stuknięcie trafia poza przycisk i działa jako domyślne stuknięcie Live Activity = otwarcie aplikacji (wymaga odblokowania). | Brak `widgetURL`/`Link` (git grep 21.12), więc stuknięcie w kartę otwiera aplikację; przycisk „+1” ma min. 96 × 60 pt (`targets/widget/Aktywnosc.swift:227`), a wiersz jest ściśnięty (ADR-0043). | **brzegowy**; pewność niska; K5 krok 3 (ii) i 5. |
| H8 | System traktuje intencję jako wymagającą pierwszego planu (tryb). | `supportedModes: 1` w metadanych; czy 1 = `background` — [DO USTALENIA]; `openAppWhenRun: false`. Brak źródła, że domyślny tryb wymaga pierwszego planu. | **teoretyczny**; K5 krok 3 (ii) i kontrola statyczna S1. |
| H9 | Jawne `.alwaysAllowed` (A) zmienia zachowanie. | Metadane: wartość ta sama co bez A (24e). | **obalona** (pomiar). |
| H10 | Ochrona danych / App Group. | Dziennik w Application Support aplikacji, bez App Group, klasa domyślna (dostęp po pierwszym odblokowaniu, 3a); błąd zapisu daje własny komunikat „Odblokuj…”, nie Face ID (H3). | **nie przyczyna** (jak H3). |
| H11 | Wersja iOS / ustawienie „Zezwalaj na dostęp, gdy zablokowany” u właściciela. | Wersja iOS telefonu właściciela nieznana (brak w `docs/fakty-wlasciciela.md`); strona pomocy nie łączy ustawień z wykonywaniem intencji (23f). | **teoretyczny**; K5 krok 0 zapisuje oba. |

### Test rozróżniający K5 (urządzenie, właściciel, ok. 4 min; zastępuje K4 w protokole następnego buildu, ten sam build 1311 wystarcza)
0. Ustawienia → Ogólne → Informacje: zapisz wersję iOS. Ustawienia → Face ID i kod → „Zezwalaj na dostęp, gdy zablokowany”: zapisz stan pozycji o Live Activities i widżetach (nazwy w polskim iOS mogą się różnić).
1. W Oczku licznik z Live Activity; zapisz liczbę N. Zablokuj telefon.
2. Zasłoń dłonią górną krawędź (kamerę), stuknij w ekran, stuknij **+1 raz**. Zapisz: czy pojawiła się prośba o Face ID/kod.
3. Odsłoń kamerę i spójrz (Face ID przechodzi), **nie przesuwaj w górę**; patrz 3 s. Zapisz jedno: **(i)** ekran blokady zostaje, liczba = N+1; **(ii)** otwiera się Oczko; **(iii)** nic się nie dzieje, liczba N.
4. Zablokuj, patrząc na telefon (kłódka otwarta, bez przesuwania), stuknij +1 trzy razy: czy liczba rośnie o 3 bez otwierania Oczka.
5. Zablokuj, zasłoń kamerę, stuknij w **nazwę** na Live Activity (nie w przycisk): zapisz, co się dzieje po Face ID (oczekiwane: otwiera się Oczko — wzorzec dla (ii)).
6. (kontrola, 1 min) Zegar → Minutnik 1 min → zablokuj → zasłoń kamerę → stuknij pauzę na Live Activity minutnika: czy pauzuje bez Face ID. Aplikacja Apple może mieć uprawnienia, których nie mamy — wynik pomocniczy.

Odczyt: 3 (i) + 4 tak → **H6** (reguła systemu; intencja działa, tylko po uwierzytelnieniu). 3 (ii) → **H7 albo H8** (porównaj z 5; przy (ii) w 3 i 4 → H8). 3 (iii) → błąd `perform()` (nowe znalezisko dla 08: diagnostyka). 6 bez Face ID przy 3 (i) → system pozwala Apple, a nie nam: H6 dalej, ale z niewiadomą (zgłoszenie do Apple przez Feedback Assistant — konto właściciela, osobna zgoda).

### Co sprawdzić bez urządzenia
- **S1 (statycznie, CI macOS, rola 08 z 07):** wariant z `@available(iOS 26, *) static var supportedModes: IntentModes { .background }` i porównanie `extract.actionsdata` z dzisiejszym (skrypt jak w 24e). Ta sama wartość `supportedModes` → H8 obalona bez urządzenia i opcja F2 odpada. Kompilowalność warunkowej deklaracji przy celu iOS 18 — [DO USTALENIA] w tym samym przebiegu.
- **S2:** kontrola metadanych w każdym buildzie (`authenticationPolicy` 0, `openAppWhenRun` false) — dawne K3, teraz z nazwą pliku i pól potwierdzoną (24e).
- Tylko na urządzeniu: czy system pyta o Face ID (H6, H7), wynik po Face ID (K5).

### Opcje naprawy (po K5)
- **F1 — „ograniczenie iOS, nie da się” (B z części pierwszej) — jeśli K5 = H6.** Dowód: 23a + czyste metadane (24e) + K5. Kod bez zmian (A zostaje, nie szkodzi); 04/06: tekst w przewodniku i opisie (PU-113) „Na iPhonie z kodem +1 z ekranu blokady działa po spojrzeniu na telefon (Face ID)”; 07: PU-126 oczekuje cichego Face ID i +1 bez otwierania aplikacji; ZAL-030 „obalona dla urządzeń z kodem”; „What’s New” 1.0.4 bez punktu o ekranie blokady (wariant bez B2, P-1290). Zalety: uczciwe, zero kodu, 1.0.4 może wyjść z poprawką ADR-0043. Wady: F-11 „bez sięgania po telefon” tylko dla patrzących na telefon i dla zegarka.
- **F2 — jawne `supportedModes = .background` (iOS 26) — tylko jeśli K5 = H8 i S1 pokaże zmianę metadanych.** Zalety: jedna deklaracja. Wady: bez dowodu źródłowego; przy S1 bez zmiany = nic nie robi.
- **F3 — większy obszar trafienia / układ (jeśli K5 = H7):** rozwiązanie z ADR-0043 (opcja L3) daje przyciskom stałe miejsce; decyzja 04.
- **F4 — inna powierzchnia bez odblokowania (kontrolka `ControlWidgetButton`, przycisk czynności):** poza kontraktem zakresu (zasada 1 architekta), ta sama niewiadoma; tylko jako pozycja backlogu dla 03, jeśli K5 = H6.

**Rekomendacja 05:** nie zmieniać kodu ekranu blokady przed K5; K5 na buildzie 1311 (ok. 4 min właściciela), równolegle S1 w CI tylko jeśli koordynator uzna H8 za wartą jednego przebiegu (koszt: minuty macOS). Przy H6 — F1 i wydanie 1.0.4 z ADR-0043. Status części DG2: **proponowana**, wybór: koordynator (P-087).
