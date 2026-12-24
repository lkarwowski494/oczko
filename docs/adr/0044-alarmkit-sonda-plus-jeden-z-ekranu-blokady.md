# 0044. +1 z ekranu blokady przez AlarmKit: źródła nie dają przycisku bez Face ID — najpierw sonda TestFlight (5 min testu), dopiero potem osobna wersja
Data: 2026-12-21 · Status: **proponowana** (DG3, KO-308; O1 wykonana: KO-309, build sondy 1362; przyczyna wyniku **[OTWARTE]**, patrz „Wynik sondy”; wysyłka do Apple: właściciel) · Rola: 05 (fix) · Dotyczy: ADR-0042 (H6, F1, F5), ADR-0008 (dziennik bez zmian), ADR-0006 (cel iOS 18), rejestr Apple 1a, 23a, 24a–24g

## Kontekst i problem
Przycisk „+1” w Live Activity Oczka na zablokowanym iPhonie wywołuje systemowe Face ID przed akcją (ADR-0042, H6 — pewność wysoka po zrzucie DG2-b). W K5 krok 6 (iOS 27.2.1) minutnik Apple dał się pauzować i anulować z ekranu blokady przy zasłoniętej kamerze. Właściciel 21.12: „Spróbujmy zrobić oddzielną wersję z mechanizmem AlarmKit. Jak odrzucą, to zgłosimy tę, co mamy.” Pytanie: czy Live Activity AlarmKit (stan odliczania lub pauzy, nie dzwoniący alert) może mieć własny przycisk „+1 rząd”, który działa bez uwierzytelnienia.

## 1. Co mówią źródła Apple (odczyt 2026-12-21: curl JSON dokumentacji, przykład Apple pobrany i rozpakowany, transkrypcja WWDC25 230, wytyczne; rejestr 24f, 24g)
| Element | Kto wykonuje | Bez uwierzytelnienia na zablokowanym? | Źródło i cytat |
|---|---|---|---|
| „Stop” i przycisk dodatkowy z zachowaniem `.countdown` w **alercie** (dzwoniący alarm) | **system** | źródło nie mówi wprost; „automatycznie” obsługuje AlarmManager. Dzwoniący budzik z założenia wyłącza się bez odblokowania — [DO USTALENIA dla aplikacji zewnętrznej] | `alarmkit/scheduling-an-alarm-with-alarmkit`: „When a person taps the button in the alerting UI, the AlarmManager automatically handles stop or countdown functionalities, depending on the button type.” |
| `stopIntent`, `secondaryIntent` (`AlarmConfiguration`) | **intencja aplikacji** (`any LiveActivityIntent`), uruchamiana przy stuknięciu w alercie | brak zapisu o zwolnieniu z Face ID; jedyne zastrzeżenie dotyczy ochrony danych | `alarmmanager/alarmconfiguration`: „You can pass in an optional secondary intent that the system executes when a person taps a secondary button. This is only available after first unlock.” Deklaracja: `stopIntent: (any LiveActivityIntent)? = nil, secondaryIntent: (any LiveActivityIntent)? = nil`. Parametr `stopIntent`: „The intent to execute when a person stops the countdown.” |
| Pauza / wznowienie / stop w **Live Activity aplikacji** (stan odliczania i pauzy) | **intencja aplikacji** — w przykładzie Apple to zwykłe `Button(intent:)` z `LiveActivityIntent`, które woła `AlarmManager.shared.pause/resume/stop` | brak zapisu; to ten sam mechanizm (`Button(intent:)` + `LiveActivityIntent`), który dziś wywołuje Face ID przy naszym +1 | przykład „Scheduling an alarm with AlarmKit” (`SchedulingAnAlarmWithAlarmKit.zip`, sample c2045ce0bff8): `AppIntents.swift:11-15` „struct PauseIntent: LiveActivityIntent { func perform() throws -> some IntentResult { try AlarmManager.shared.pause(id: …)”; `AlarmLiveActivity.swift:169-176` `ButtonView(config: presentation.countdown?.pauseButton, intent: PauseIntent(…))`, `:194` `Button(intent: intent)`. Widok Live Activity robi aplikacja: „The sample app adds a widget extension target to customize non-alerting presentations in the Dynamic Island, Lock Screen, and StandBy.” |
| Przyciski pauzy/wznowienia w **prezentacji systemowej** (`AlarmPresentation.Countdown/Paused`, `AlarmButton`) | **system** (szablon; `AlarmButton` ma tylko tekst, kolor i symbol — bez intencji) | źródło nie mówi; pokazywana tylko gdy Live Activity aplikacji nie da się pokazać | WWDC25 230: „In some cases, your Live Activity cannot be shown, for example, after device restarts and before it’s first unlocked.” `AlarmButton`: „A struct that defines the appearance of buttons.” `Paused.init(title:resumeButton:)`: „The required resume button for a paused timer.” |
| Własne przyciski w Live Activity w ogóle | — | **nie**, wg dokumentacji WidgetKit | 23a: „On a locked device, buttons and toggles are inactive and the system doesn’t perform actions unless a person authenticates and unlocks their device.” Live Activity AlarmKit to zwykła `ActivityConfiguration(for: AlarmAttributes<…>.self)` w rozszerzeniu widżetu (przykład, `AlarmLiveActivity.swift`). |
| Treść Live Activity AlarmKit | stan dynamiczny prowadzi **system** | — | `alarmpresentationstate`: „Dynamic content: AlarmKit provides this content through AlarmPresentationState, including system-managed information such as the alarm fireDate and current presentation mode.” Atrybuty (w tym metadane) podaje aplikacja przy planowaniu i są stałe. |

**Odpowiedź na pytanie 1.** Ze źródeł Apple: **żaden przycisk, który wykonuje kod aplikacji, nie jest opisany jako działający bez uwierzytelnienia.** Bez udziału aplikacji system obsługuje tylko przyciski alertu (stop, powtórzenie) i szablon prezentacji systemowej. W Live Activity AlarmKit w stanie odliczania i pauzy przyciski pauzy/wznowienia/stopu to w przykładzie Apple **intencje aplikacji** w `Button(intent:)` — ten sam mechanizm co nasze +1, objęty zdaniem 23a. Własny „+1 rząd” da się tam technicznie umieścić (to dowolny widok SwiftUI z `Button(intent:)`), ale czy zadziała bez Face ID — **[DO USTALENIA na urządzeniu]**; źródła wskazują raczej „nie” (pewność **średnia**: tekst 23a i przykład Apple przeciw; za — tylko obserwacja K5 krok 6 na aplikacji Apple, która może mieć uprawnienia niedostępne dla nas, i nie wiadomo, czy minutnik Zegara używa AlarmKit — [DO USTALENIA]). Wskazówki szczebla 5 (P-017): wątek forum Apple 864911 zadaje dokładnie to pytanie („Can AlarmKit's native countdown controls perform pause, resume and stop operations while an iPhone is genuinely locked?”) — bez odpowiedzi (odczyt 21.12 narzędziem); „AlarmKit FAQ” (forum 797158) i wątek 849075 nie dały się otworzyć (HTTP 429) — [DO USTALENIA].

Dodatkowe ograniczenie wykryte przy czytaniu: liczby na Live Activity AlarmKit **nie da się aktualizować** udokumentowanym API (stan dynamiczny prowadzi system, atrybuty są stałe). Po +1 karta AlarmKit nie pokaże nowej liczby; czy aplikacja może wołać `Activity<AlarmAttributes<…>>.update` — [DO USTALENIA, CI/urządzenie].

## Czynniki decyzji
Rdzeń F-11 (liczenie bez sięgania po telefon) · zero utraty stuknięć, dziennik ADR-0008 bez zmian · App Review 2.5.1 · cel iOS 18 (`app.json:20` `"deploymentTarget": "18.0"`), AlarmKit od iOS 26.0 · koszt: build macOS w CI i minuty właściciela · zasada wspólna 18 (bez atrap i kombajnu).

## 2. Prototyp-sonda (tylko TestFlight, nigdy App Store)
Cel: jednym buildem rozstrzygnąć **jedną zmienną** — czy ta sama intencja `OczkoStuknij` wykonuje się bez Face ID, gdy jej przycisk stoi w Live Activity AlarmKit zamiast w naszej Live Activity ActivityKit.

Co zbudować (rola 08; osobna gałąź `proto/alarmkit-sonda`, osobny numer buildu, grupa testerów wewnętrznych, bez tagu wydania i bez wysyłki do recenzji):
1. `app.json` → `ios.infoPlist.NSAlarmKitUsageDescription` (tekst roboczy sondy; tekst produkcyjny: rola 04). Bez klucza „apps can’t schedule alarms with AlarmKit” (scheduling-an-alarm-with-alarmkit).
2. Moduł natywny (Expo Modules, jak `modules/oczko-dziennik-plus`): funkcja `sondaAlarmKitStart(licznikId)` pod `if #available(iOS 26, *)` — `AlarmManager.shared.requestAuthorization()`, potem `schedule(id:configuration:)` z `AlarmConfiguration(countdownDuration: .init(preAlert: <długi czas, np. 6 h>, postAlert: nil), schedule: nil, attributes: AlarmAttributes(presentation: AlarmPresentation(alert: …, countdown: …, paused: …), metadata: OczkoSondaMeta(licznikId), tintColor: …), stopIntent: nil, secondaryIntent: nil)` i od razu `pause(id:)`; `sondaAlarmKitStop()` → `cancel(id:)`. Limit długości odliczania — [DO USTALENIA]. Wywołanie z ukrytego przycisku „Sonda AlarmKit” na ekranie licznika (tylko w buildzie sondy).
3. Rozszerzenie widżetu: `ActivityConfiguration(for: AlarmAttributes<OczkoSondaMeta>.self)` z `@available(iOS 26, *)` w `OczkoWidget` (czy `WidgetBundle` przyjmie warunek `if #available` przy celu iOS 18 — [DO USTALENIA] w kompilacji CI). Widok ekranu blokady: trzy przyciski — **(a)** „+1 (sonda)” = `Button(intent: OczkoStuknij(…, +1))`, ta sama intencja co dziś, nazwy bez zmian (X-DZ-10); **(b)** „Wznów/Pauza” = `LiveActivityIntent` wołająca `AlarmManager.shared.resume/pause` jak w przykładzie Apple; **(c)** „Stop” = `cancel(id:)`.
4. Nasza Live Activity licznika działa równolegle i pokazuje liczbę (karta AlarmKit jej nie zaktualizuje, punkt 1).
5. Bez nowych tabel, bez zmian w dzienniku i bazie; AlarmKit zna tylko identyfikator alarmu i `licznikId` w metadanych.
Wymagania: iPhone z iOS 26+ i Face ID (właściciel: iOS 27.2.1, K5); zgoda „Alarmy” dla Oczka w prośbie systemowej; build z Xcode 26 SDK (już `select-xcode.sh 26`).

**Test urządzenia (≤ 5 min, właściciel, build sondy z TestFlight):**
0. Zapisz wersję iOS.
1. Oczko → licznik → włącz sesję (nasza Live Activity) → „Sonda AlarmKit” → w prośbie systemowej „Pozwól”. Zapisz liczbę N.
2. Zablokuj, zasłoń kamerę, stuknij „+1 (sonda)” na karcie AlarmKit raz. Zapisz: prośba o Face ID — tak/nie.
3. Dalej zasłonięta kamera: stuknij „Wznów”, potem „Pauza”. Zapisz: Face ID — tak/nie; czy karta zmienia stan.
4. Odblokuj, otwórz Oczko: liczba = N+1? Stuknij „Stop” w aplikacji: karta AlarmKit znika, alarm nie dzwoni.
Odczyt: 2 = nie i 4 = N+1 → **wykonalne** (+1 bez Face ID w karcie AlarmKit). 2 = tak, 3 = nie → system zwalnia tylko pauzę/wznowienie AlarmKit, własna intencja nie → **niewykonalne** dla +1. 2 i 3 = tak → **niewykonalne**, wracamy do F1 (ADR-0042). 2 = nie, ale 4 = N → intencja nie wykonała się albo nie zapisała (nowe znalezisko dla 08).

## 3. Ryzyka
| Ryzyko | Ocena | Źródło |
|---|---|---|
| **App Review 2.5.1** — użycie AlarmKit do liczenia rzędów | realny, ryzyko odrzucenia **wysokie [OCENA]**; przepisu wprost o AlarmKit nie ma — [DO USTALENIA] | Wytyczne 2.5.1 (odczyt 21.12): „Apps should use APIs and frameworks for their intended purposes and indicate that integration in their app description. For example, the HomeKit framework should provide home automation services…”. Cel AlarmKit (strona `alarmkit`): „Schedule prominent alarms and countdowns to help people manage their time.” Pauzowane, nigdy niedzwoniące odliczanie jako nośnik przycisku to inny cel. |
| 2.3.1(a) / 2.3.12 | realny: nowa funkcja i zgoda na alarmy muszą być opisane w notatce dla recenzji i w „What’s New” | Wytyczne 2.3.1(a), 2.3.12 (odczyt 21.12) |
| 4.x | brak punktu dotyczącego AlarmKit (sprawdzone wyszukiwaniem „alarm” w tekście wytycznych 21.12: jedyne trafienie dotyczy alarmów samochodowych, 5.1.5) — [DO USTALENIA] | jw. |
| UX: prośba „Alarmy” w aplikacji do dziergania | realny; odmowa = brak funkcji („If a person using your app denies authorization, all attempts to schedule alarms fail.”, `requestauthorization()`); tekst prośby — rola 04 | `alarmmanager/requestauthorization()`; WWDC25 230: „People opt in to enable alarm functionality for each app on their device.” |
| UX: niechciany alarm | brzegowy, ale dotkliwy: alarm „overrides both a device’s focus and silent mode” (scheduling-an-alarm-with-alarmkit). Prezentacja systemowa pauzy **musi** mieć „Wznów” (`Paused.init`: „The required resume button”) i pokazuje się np. po restarcie przed pierwszym odblokowaniem — stuknięcie uruchamia odliczanie, a po nim dzwoni alarm | jw., WWDC25 230 |
| UX: dwie karty na ekranie blokady (nasza z liczbą + AlarmKit z przyciskiem) albo karta AlarmKit z nieaktualną liczbą | realny (punkt 1) | `alarmpresentationstate` |
| Czas życia: czy karta AlarmKit podlega limitowi 8 h/12 h Live Activity | [DO USTALENIA] | rejestr 1a |
| Dane (ADR-0008) | **bez zmian**: +1 idzie tą samą intencją do dziennika w kontenerze aplikacji; AlarmKit nie przechowuje danych użytkownika poza `licznikId` i nazwą w metadanych (to, co już pokazuje Live Activity); zegarek dostaje tylko alert („The system forwards the alert presentation to a paired watch”) | ADR-0008; scheduling-an-alarm-with-alarmkit |
| Zasięg | tylko iOS 26+; iOS 18–25 bez zmian | strony AlarmKit: „introducedAt 26.0” |

## 4. Werdykt i opcje
**Werdykt: tylko test rozstrzyga.** Źródła nie potwierdzają ani nie wykluczają; przewaga dowodów przeciw (pewność średnia, że sonda pokaże Face ID). Szansy nie da się ocenić liczbą bez urządzenia.

- **O1 — sonda najpierw (rekomendacja 05).** Jeden build TestFlight z punktem 2, test ≤ 5 min. Ścieżka 1.0.4 (F1 z ADR-0042 + ADR-0043) idzie równolegle i niezależnie. Zalety: tani rozstrzygający pomiar, zero ryzyka w sklepie, nic nie trafia do użytkowników. Wady: build macOS (minuty CI) i 5 min właściciela, a kod sondy idzie do kosza przy wyniku „nie”.
- **O2 — od razu pełna „wersja AlarmKit” do App Review** (dosłownie słowa właściciela). Zalety: najkrótsza droga, jeśli działa i przejdzie recenzję. Wady: praca 03/04/06/07/08 (zakres, tekst zgody, przewodnik, PU, kod) przed sprawdzeniem, czy przycisk w ogóle omija Face ID; podwójne ryzyko (urządzenie + 2.5.1); odrzucenie opóźnia wysyłkę „tej, co mamy”.
- **O3 — bez AlarmKit (F5 odrzucona w DG2-b), tylko F1.** Zalety: zero kosztu. Wady: nie sprawdza jedynej wskazówki z K5 krok 6; wbrew prośbie właściciela.

**Rekomendacja:** O1. Przy wyniku „wykonalne” — O2 w okrojonej postaci: decyzja zakresu 03 (nowa powierzchnia, zasada 1 architekta), tekst zgody 04, notatka 2.3.1(a) z uzasadnieniem 2.5.1 (rola 10), nowy ADR „zastępuje 0044”. Przy „niewykonalne” — F1 i zamknięcie wątku AlarmKit.

### Konsekwencje
- Dobre: decyzja o osobnej wersji oparta na pomiarze, nie na K5 krok 6 (aplikacja Apple). · Złe: koszt buildu sondy. · Od czego zależy: wynik testu sondy; kompilacja warunkowa przy celu iOS 18 (CI).

### Wynik sondy (2026-12-24, build 1362, SHA 719431ec, bez tagu; KO-332…KO-334)
Słowa właściciela z 24.12: „Nic się nie zmieniło z liczbą rzędów.” Potem, na pytanie o Face ID: „Nie poprosił ale nic się nie dodało”.

| Krok | Wynik |
|---|---|
| S-2 („+1” na karcie sondy, telefon zablokowany) | prośby o Face ID nie było |
| S-3 („Wznów” i „Pauza”) | bez odpowiedzi **[OTWARTE]** |
| S-4 (liczba po odblokowaniu) | N — rząd się nie dodał |

Odczyt według §2: „intencja nie wykonała się albo nie zapisała (nowe znalezisko dla 08)”. To **nie dowodzi**, że AlarmKit się nie nadaje. Różnica wobec naszej zwykłej karty: tam system prosi o Face ID (K5), tu nie poprosił. Przyczyna **[OTWARTE]**; możliwe trzy (KO-334, odczyt kodu 719431ec):
1. system po cichu ignoruje stuknięcie na zablokowanym telefonie;
2. intencja ruszyła, ale nie znalazła zwykłej Live Activity Oczka (`Blad.brakAktywnosci` w `modules/oczko-dziennik-plus/ios/Wykonanie.swift`, gdy sesja nie była włączona) i skończyła się bez komunikatu;
3. licznik był zablokowany albo skończył się limit dni.

Test, który je rozdzieli (ten sam build, ok. 2 min, sesja włączona i zwykła karta widoczna): „+1 (probe)” przy telefonie odblokowanym, potem przy zablokowanym, i „Resume”. Odblokowany dodaje, a zablokowany nie → (1). Oba nie dodają → błąd sondy albo (3).

Decyzja właściciela z 24.12 (KO-333): 1.0.4 wychodzi bez +1 przy zablokowanym telefonie i nie czeka na ten wątek. Kod sondy nie wchodzi do integracji.

### Potwierdzenie
- Sonda: protokół testu (punkt 2) z wynikami 2–4 w `docs/jakosc/test-fizyczny/` pliku buildu sondy (rola 07 dopisuje PU tylko przy O2).
- Bez urządzenia (CI macOS, rola 08): build sondy się kompiluje z `deploymentTarget` 18.0; `Info.plist` zawiera `NSAlarmKitUsageDescription`; metadane `OczkoStuknij` (24e) bez zmian.
- Build produkcyjny 1.0.4 nie zawiera AlarmKit: `git grep -n "import AlarmKit"` na tagu wydania = 0 trafień, dopóki nie zapadnie decyzja O2.

## Opcje: zalety i wady
### O1 — zalety: tanio, rozstrzyga jedną zmienną, bez ryzyka sklepu · wady: build i 5 min właściciela, kod jednorazowy.
### O2 — zalety: szybko, gdy działa · wady: dużo pracy przed dowodem, ryzyko 2.5.1, opóźnienie 1.0.4 przy odrzuceniu.
### O3 — zalety: zero kosztu · wady: zostawia otwartą wskazówkę z K5, wbrew prośbie właściciela.
