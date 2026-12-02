# ES5 — czerwona bramka na kandydacie 1.0.3 (run 46843622173 att. 2, f45a1a24): scen. 08 (BR-DAN-006/S1) i 26 (BR-WZR-008/S1)

Sesja ES5 (rola 07-jakosc, tryb fix, moduł e2e-mobilne; KO-273), 2026-12-02. Gałąź `claude/es5-bramka-1-0-3-2026-12-02` od `f45a1a24` (= integracja 1.0.3: U8-A migracja 0003, U13, U12, FX5). Zakres: diagnoza i klasyfikacja; **bez zmian kodu aplikacji, scenariuszy, progów i asercji; bez ponowień, dispatchu i scalania** (polecenie KO-273, P-091 9a).

Dowody (pobrane `gh api …/actions/artifacts/<id>/zip` do scratchpadu sesji, nie commitowane; repo publiczne): `e2e-czesc-4-iphone` 15609614751 (attempt 2), `e2e-czesc-3-iphone` 15606853753 (PU-292), log joba cz. 4 143427342174. Uwaga: PU-292 jest w **części 3**, nie w 2 (`e2e-czesc-2-iphone` nie zawiera scen. 102). Run attempt 1: `build` czerwony, więc E2E w ogóle nie biegło — attempt 2 to jedyna obserwacja E2E na f45a1a24. Artefakty E2E odniesienia (46211151209, 3258b386 = 1.0.2) wygasły (lista artefaktów runu: tylko `eksperymenty-wzoru`, `zegarek-ikona-log`) — porównanie z 1.0.2 tylko kodem i opisami z `es4-e2e.md`.

## Wynik cz. 4 iPhone

`wyniki.txt`: jedyna czerwień bramki to **08-br-dan-006** (`czerwony`; krok „Scenariusze” kończy się kodem 1 po 28 scenariuszach). **26-br-wzr-008 ma wynik `w-ponowieniu`**: 1. podejście czerwone, ponowienie (P-091 9a) zielone (`26-….ponowienie.xml`: failures=0, 138 s) — nie zatrzymuje bramki; polecenie opisuje je jako czerwone w bramce i „po restarcie”, a dowód mówi inaczej (niżej).

## 1. Scen. 08 — krok 119, `assertVisible: "Harbor"` (lista „Projekty” po imporcie)

**Krok i asercja** (`commands.json`, krok 119, `FAILED`, 17,7 s; `maestro.log` 11:59:42–11:59:59): `assertVisible: "Harbor"` po `projekty-lista` widoczne (krok 118 zielony). Linia scenariusza: `e2e/scenariusze/08-br-dan-006-s1-eksport-import.yaml:105`.

**Dane nienaruszone** (to rozstrzyga priorytet „utrata danych”): eksport „1 project, 1 counter, 2 changes” (krok 61); po „Delete all data” import własnej kopii: `import-licznosci` „1 project, 1 counter, 2 changes” (krok 90), `import-wynik` „1 project” (96), brak karty Pro (97), drugi import „0 new” (112, idempotencja), a zrzut `step-119-assertCondition-Harbor.png` pokazuje wiersz „Harbor · Now working row 3 · last worked today” i „4 of 5 free crafting days left”. Licznik = 3 (jak w scenariuszu: 2 + 1 rząd w trakcie, ZM-21). Migracja 0003 i kopia/archiwum działają na tej ścieżce.

**Hierarchia kroku 119** (`screen-hierarchy/step-119-assertCondition-Harbor.json`): `projekty-wiersz` z `accessibilityText` „Harbor, Now working row 3, last worked today” (linia 419), `projekty-wiersz-menu` „More: Harbor”, elementy „Now working row 3” (594) i „last worked today” (621) — **brak osobnego elementu z tekstem „Harbor”** (cały plik: 2 trafienia „Harbor”, oba złożone). Asercja po tekście pasuje pełnym dopasowaniem do elementu o tekście dokładnie „Harbor”. W scen. 72 z tego samego runu (`step-053-tapOnElement-uczciwe-zasady-zamknij.json`, ta sama lista) element nazwy istnieje (`accessibilityText: "Harbor"`, bounds [84,294][326,316]) obok etykiety wiersza.

**Zmiana kodu:** `git diff 3258b386 f45a1a24 -- src/ekrany/ListaProjektow.tsx src/kompozycja/projekty.ts e2e/scenariusze/08-br-dan-006-s1-eksport-import.yaml` = pusty; wiersz listy (`src/ekrany/ListaProjektow.tsx:47`) bez zmian w 1.0.3. U8-A zmienia `projekt.ts` (kopiowanie `cel_oczek` w `zrobPonownie`), migrację, licznik — nie listę.

**Klasyfikacja:** nie (b) regresja 1.0.3 w sensie utraty danych albo zmiany listy; **(c)** niestabilne udostępnienie elementu przez XCUITest/Maestro (snapshot bez dziecka „Harbor” przez 17 s, ekran poprawny na zrzucie), pewność **średnia**: jedna obserwacja, odniesienie 1.0.2 niedostępne, a 17-sekundowa trwałość braku elementu zostawia też możliwość stanu renderu specyficznego dla ścieżki „Delete all data → import” (nie wykluczona; w 72 ścieżka jest inna). Scenariusz (d) nie jest uznany za wadliwy: asercja „Harbor” przechodziła w 1.0.2 (wg polecenia) i jest poprawna wartościowo.

## 2. Scen. 26 — krok 38, `assertVisible "1 highlight"` (1. podejście)

`commands.json` kroki 35–38: tap `wzor-zakreslacz` → `selected` (36 ok) → `swipe 20%,40% → 80%,40%` 800 ms (37, `maestro.log` 12:34:59–12:35:01 „COMPLETED”) → krok 38 `wzor-zakreslenia` „1 highlight” FAILED po 18,2 s. **To pierwsza kreska po otwarciu wzoru, nie krok po restarcie.** Hierarchia i zrzut (`step-038-…`): „0 highlights”, „stroke mismatches: 0”, „notes: none”, `e2e-wzor-skala` „tryb=systemowa … zapis=brak”; **brak panelu `e2e-wzor-ostatnia-kreska`** (w hierarchii nie występuje), więc `onKreska` nie wystrzelił — kreska nie powstała w ogóle (nie ma też śladu podmiany U12). Ponowienie: zielone przez cały scenariusz, wraz z restartem i „1 highlight” po nim (krok 57).

**Klasyfikacja: (c)** — niezarejestrowany gest (swipe wykonany, aplikacja bez zdarzenia kreski), z dowodem: to samo `.yaml`, ten sam build, ponowienie zielone. Pewność średnia: nie ma dowodu przeciw hipotezie, że to rzadki wyścig U12; za (c) przemawia brak jakiegokolwiek śladu zakończonej kreski (nie ma czego podmieniać) i zielone PU-372/PU-296/PU-008(100) w tym samym runie.

## 3. Informacyjnie: PU-292 (cz. 3, scen. 102, `czerwony-informacyjnie`)

Już czerwony na 1.0.2 (P-1179 (3)). Teraz: 1. podejście pada w kroku 42 (`2 highlights` po drugim swipe 1,6 s po pierwszym; panel `e2e-wzor-ostatnia-kreska` „kierunek=poziomo wysokosc=8”, „1 highlight”, „stroke mismatches: 0”), ponowienie pada wcześniej (`licznik-wzor` niewidoczne po przywróceniu z kosza). Różni się od 26: pierwsza kreska powstała i została wyprostowana (kierunek=poziomo), druga się nie policzyła. To wzorzec **kreska B po kresce A** z ryzyka przeglądu IM2 (P-1215: podmiana płótna nie nadpisuje kreski nowszej niż dane). Odczyt kodu `modules/oczko-wzor/ios/WidokWzoru.swift:407`, `:457`, `:487-498`, `:511-519`, `:571` (strażniki `czekaNaPodmiane`) jest zgodny z P-1215, ale **nie ma dowodu**, że strażnik działa na prawdziwym PencilKit: kontrole IM2 są statyczne i na atrapie (`docs/programista/im2.md`, Czego nie zrobiono). Wysokość pasa 8 pt (README: pas ≈ 18 pt — `docs/programista/im2.md`, zgłoszenie do 07) wymaga osobnego pomiaru: scen. 127 nie asertuje `wysokosc=`.
Klasyfikacja: **nierozstrzygnięta [DO USTALENIA]** — (c) i (b) niewykluczone; ryzyko, gdyby (b): zgubiona kreska użytkownika, więc nie wolno traktować jako szumu bez dowodu z urządzenia.

## 3a. Wspólny wzorzec 26 / PU-292 / PU-372 — hipoteza dla 08 (KO-274; nie dowód)

Fakty z artefaktów: 26 (1. podejście) — kreska nie powstała (brak `e2e-wzor-ostatnia-kreska`, „0 highlights”); PU-292 (cz. 3, nie cz. 2) — pierwsza kreska powstała i została wyprostowana (`kierunek=poziomo wysokosc=8`), druga 1,6 s później nie została policzona; PU-372 — zielony (kreska prosta i krótka, `bez_zmian`, w jednym przebiegu). We wszystkich trzech swipe jest wykonany przez Maestro (800 ms, 20%→80%), a zawodzi dopiero licznik `wzor-zakreslenia`.
Hipoteza A (08, do sprawdzenia kodem, nie 07): pociągnięcie zakreślacza kończy się zdarzeniem `PKCanvasView` w `WidokWzoru.swift` (delegat płótna po ADR-0040), a kolejny swipe zaczyna się, gdy poprzednia kreska jest jeszcze w oknie `czekaNaPodmiane` (podmiana krzywej na odcinek, `:487-498`, `:511-519`); początek nowego pociągnięcia mógłby być wtedy pochłonięty (`:571`, `naprawPlotna(tylkoRownaLiczba:)`) albo kreska B nadpisana. Tłumaczy PU-292 (dwie kreski w odstępie 1,6 s), ale nie 26 (pierwsza kreska po tapnięciu narzędzia, bez poprzedniej kreski).
Hipoteza B (08/maszyna): przekazanie gestu do `PKCanvasView` w symulatorze jest niepewne tuż po `selected:true` narzędzia (26: krok 36→37 w 2,2 s, krok 38 pada; ponowienie zielone) — wtedy to (c) i U12 nie ma udziału. Rozróżnia je jedna dodatkowa obserwacja: czy po porażce 1. podejścia 26 panel `e2e-wzor-rozjazdy` i `e2e-wzor-ostatnia-kreska` pokazują zdarzenie `onKreska` (w 26 — nie pokazywały).
Nie ma dowodu na wspólną przyczynę; 08 (Harbor) nie należy do tej rodziny (inny ekran, dane nienaruszone).

## 4. Luki

- Czy 08 powtarza się: [DO USTALENIA] (jedno podejście; asercje wartości/licznika scen. 08 nie podlegają ponowieniu, P-091 9a/10a).
- Czy wysokość pasa 8 pt jest zgodna z regułą 04 (P-1194) — do 05/04/08, nie do 07.
- PU-364 (F, test fizyczny na rysiku/palcu) jest właściwym miejscem dowodu dla zgubionej drugiej kreski; nie wykonane (krok właściciela).

## 5. Rekomendacja

Patrz P-1222.
