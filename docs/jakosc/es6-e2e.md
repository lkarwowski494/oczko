# ES6 — czerwona cz. 3 na ed17cd43 (run 46926405029 att. 3): odczyt paneli diagnostycznych zakreśleń (P-1224) i klasyfikacja 55 oraz 107

Sesja ES6 (rola 07-jakosc, tryb fix, moduł e2e-mobilne; KO-276), 2026-12-03. Gałąź `claude/es6-diag-1-0-3-2026-12-03` od `ed17cd43` (integracja: 1.0.3 + panel diag IM3). Zakres: odczyt i klasyfikacja; **bez zmian kodu aplikacji, scenariuszy, progów i asercji; bez workflowów, ponowień, dispatchu i scalania** (polecenie KO-276, P-091 9a).

Dowody (pobrane `gh api …/actions/artifacts/<id>/zip` do scratchpadu sesji, nie commitowane; repo publiczne): `e2e-czesc-3-iphone` 15692143573 (att. 3), `e2e-czesc-4-iphone` 15692097841 (att. 3), `e2e-czesc-2-iphone` 15653904442 i `e2e-czesc-1-iphone` 15652404890 (att. 2), odniesienie `e2e-czesc-3-iphone` 15606853753 (run 46843622173 att. 2, f45a1a24). Przebieg: att. 2 — cz. 1 iPhone, cz. 1 iPad, cz. 2 success, **cz. 3 i cz. 4 `cancelled`** po 15 min (maszyna); att. 3 — cz. 4 success, **cz. 3 failure** (04:56–06:37 UTC, ok. 1 h 41 min). Cz. 3 na ed17cd43 po raz pierwszy w całości biegła więc dopiero w att. 3.

## 0. Co jest w artefaktach (ograniczenie odczytu)

Hierarchia (`screen-hierarchy/`) powstaje tylko w kroku, który padł, i w kroku `e2e-nigdy` (początek scenariusza); w zielonych scenariuszach panele widać wyłącznie na zrzutach `takeScreenshot`. Na zrzutach panele nakładają się na treść PDF („Row 1: knit across”): w 26, 100 i 127 pierwsze cztery liczniki (`zd t p d`) są nieczytelne, czytelne są `e r z b k pod pom ost` i wiersz `g h op oryg`. Dla 102 (padła) jest hierarchia kroku 40 z pełnym tekstem panelu. Odczyt zrzutów: oko, powiększenie wycinka.

## 1. Panele diag — tabela wartości

| Scen. | Moment (źródło) | zd t p d e r z | b k | pod pom | ost | kierunek wysokosc g h op oryg | Widoczny pas |
|---|---|---|---|---|---|---|---|
| 26 BR-WZR-008/S1 (cz. 4, zielony) | zrzut `26-zakreslenie`, 1 kreska (y=40%) | nieczytelne (zd=1 z p=1 wynika z pod=1) | 1 1 | 1 0 | 1:1 | poziomo 19, 12, 12, 1, 19 | tak |
| 100 PU-008 (cz. 2 att. 2, zielony) | zrzut `100-dwa-zakreslenia` po ponownym wejściu we wzór (diag zerowany przy `openWzor`) | nieczytelne | 1 1 | 1 0 | 2:2 | poziomo 19, 12, 12, 1, 19 | tak, 2 pasy |
| 101 PU-296 (cz. 4, zielony) | zrzut `101-dwa-pasy`, 2 kreski (y=35%, 55%) | zd=2 t=0 p=2 d=0 e=0 r=0 z=0 | 2 2 | 2 0 | 2:2 | poziomo 19, 12, 12, 1, 19 | tak, 2 pasy |
| 127 PU-372 (cz. 4, zielony) | zrzut `pu-z17-pas-poziomy`, swipe 35%→38% | nieczytelne | 1 1 | 1 0 | 1:1 | poziomo 20, 12, 12, 1, **61** | tak |
| 102 PU-292, 1. podejście (cz. 3, czerwony, krok 39 `1 highlight`) | hierarchia kroku 40 po 18,5 s, „0 highlights” | zd=0 t=0 p=0 d=0 e=0 r=0 z=0 | **1 1** | **0 0** | **-** | brak panelu `e2e-wzor-ostatnia-kreska` | — |
| 102, ponowienie | pada w kroku 63 (`licznik-wzor` po „Delete pattern”), kroki 39 i 41 (`1 highlight`, `2 highlights`) zielone | brak snapshotu panelu | — | — | — | — | — |

Stałe: `g=12`, `h=12`, `op=1`; `oryg` = wysokość obrysu kreski przed prostowaniem (19 przy pasie prostym, 61 przy krzywej w 127); wysokość po prostowaniu 19–20 pt. Wartość 8 nie wystąpiła.

## 2. P-1224 — czy pas „wysokosc=8” jest niewidoczny

**Niepotwierdzone w tym runie, ale też nie obalone w jedynym przypadku, w którym wystąpiło.** (1) Cztery scenariusze z pasem (26, 100, 101, 127), w tym 100 i 101 z poziomym swipe dokładnie tak jak 102 (`20%,35% → 80%,35%`, 800 ms), dają `wysokosc=19–20` i **widoczny pas na zrzucie**. Tezy z P-1224, że poziomy swipe 35%→35% „daje 8”, ten przebieg nie potwierdza — geometria `ProstowanieKreski` i atrybuty (`g=12`, `op=1`) są takie same w 100, 101 i 127. (2) Scenariusz 102 nie dotarł do pomiaru: 1. podejście — brak kreski (pkt 3), ponowienie — kreski przeszły, ale scenariusz pada w kroku 63 przed jakimkolwiek odczytem panelu; zrzutów pasa w 102 nie ma (brak `takeScreenshot` przy zakreśleniach). (3) „8” z ES5 pochodzi z innego runu (f45a1a24, panel bez `g h op oryg`) i dotyczy ostatniej zdarzenia `onKreska` w kroku, który padł; bez wartości `oryg` nie wiadomo, której kreski. **Wniosek:** wada widoczności pasa nie jest wykazana; „8” pozostaje nieodtworzoną obserwacją [DO USTALENIA]. Jeśli się powtórzy, panel już pokaże `oryg` i `g h op`.

**Nowy fakt dla 04/08 (nie dla 07):** grubość bazowa punktu wzorcowego to `g=12`, nie 18 (README: pas ≈ 18 pt; P-1224: „gdyby g ≠ 18”). Rysowany pas ma przy tym 19–20 pt obrysu (renderBounds znacznika). Progi reguły 04 (2 g / 1 g; P-1194) liczone od `g` działają więc od 12, nie od 18; czy to zgodne z projektem rozstrzyga 04 (wysokość pasa = obrys czy `g`).

## 3. Czy kreski B giną w aplikacji, czy nie docierają

- **Kreska B dociera i jest liczona**, gdy scenariusz je rysuje: 101 `zd=2 p=2 b=2 k=2 pod=2 pom=0 e=0 r=0 z=0 ost=2:2` (obie kreski doszły do delegata, obie przeszły przez prostowanie i podmianę; `e=0 r=0 z=0` = żadna nie wpadła w echo, rozjazd ani zmianę; `pom=0` = strażnik P-1215 nie pominął żadnej podmiany); 100 `b=1 k=1 pod=1 pom=0 ost=2:2` (zrzut po „nav-wstecz” i ponownym otwarciu wzoru, gdy `diag` jest zerowany: `modules/oczko-wzor/ios/WidokWzoru.swift:348` — to wniosek z kodu i napisu `touch: …nav-wstecz`; druga kreska: płótno 2 = dane 2).
- **PU-292 (102), 1. podejście, to kreska A, nie B.** Swipe w kroku 38 (pierwsza kreska po wyborze narzędzia, ok. 0,5 s po asercji `selected: true`; swipe 2,6 s, w tym 800 ms gestu) → `b=1 k=1`, ale `zd=0` i `pod=0 pom=0 ost=-` przez 18,5 s czekania: PencilKit zaczął i zakończył narzędzie (`canvasViewDidBeginUsingTool`, `canvasViewDidEndUsingTool` — `modules/oczko-wzor/ios/WidokWzoru.swift:570`, `:574`), lecz `canvasViewDrawingDidChange` (`modules/oczko-wzor/ios/WidokWzoru.swift:478`) nie wywołał się, więc nie ma kreski ani podmiany U12 (`naprawPlotna` nie była nawet próbowana).
  Odczyt wg `docs/programista/im3.md:49`: „`b`, `k` wzrosły, `zd` bez zmian → PencilKit zaczął pociągnięcie, ale go nie zatwierdził”.
- **Wniosek (pewność średnia):** hipoteza A z ES5 §3a (kreska B ginie w oknie podmiany U12) nie ma poparcia: w jedynym przypadku utraty zdarzenie nie dotarło do logiki podmiany (`pod=pom=0`), a tam, gdzie kreska B dociera (100, 101), podmiana działa. Utrata następuje **przed** kodem aplikacji (w PencilKit albo w dotyku XCUI), a **nie w** strażniku P-1215. Nierozstrzygnięte [DO USTALENIA]: czy odpowiada za to system/maszyna (syntetyczny dotyk XCUI bez zatwierdzenia przez PencilKit), czy gest aplikacji (np. rozpoznawacz PDFView/UIScrollView anulujący dotyk — „Two fingers scroll”); odróżni je licznik `touchesCancelled` albo kolejność zdarzeń, a to wymaga kodu (08) i macOS. To ta sama klasa objawu co 26 w ES5 (kreska A bez zdarzenia po wyborze narzędzia; wtedy bez panelu), nie „B po A”.
- **Ryzyko dla użytkownika:** gdyby to było anulowanie dotyku przez gest aplikacji, byłby to utracony ślad użytkownika (S2–S1); realność **nierozstrzygnięta**, pewność, że to artefakt syntetycznego dotyku, średnia: w 100, 101, 127 i 26 (att. 3) te same swipe'y działają, a ponowienie 102 jest zielone w tym kroku. PU-364 (F, test fizyczny) pozostaje właściwym dowodem.

## 4. Klasyfikacja 55 i 107 (bramka, czerwone w att. 3, bez ponowienia dla asercji wartości)

**Pierwsze pytanie: czy to regresja ed17cd43 (b)?** Nie. `git diff --stat f45a1a24 ed17cd43` w kodzie aplikacji i testach: `modules/oczko-wzor/…/DiagnostykaKresek.swift` (nowy), `…/WidokWzoru.swift` (20 linii: liczniki i zgłoszenia), `modules/oczko-wzor/index.ts` (typy), `src/ekrany/WzorWidokNatywny.tsx`, `src/kompozycja/e2e/ostatnia-kreska-stan.tsx`, `…/rozjazd-zakreslen-stan.tsx`, 3 testy w `tests/`; reszta to dokumentacja. `WzorWidokNatywny` importuje wyłącznie `app/wzor.tsx` (`grep -rn "WzorWidokNatywny" src app`), a panele diag renderuje tylko `ZDiagnostykaRozjazdu` w tym widoku. Scen. 55 działa na ekranie licznika i formularzu (hierarchia kroku 24: „counter screen mounts: 1”, „pattern presses: 0”), 107 na ekranach zdjęć projektu — oba nie montują widoku wzoru, więc kod IM3 w nich nie wykonuje się.

**55 — `BR-LIC-007/S1`, krok 41 (`assertVisible licznik-wartosc „18”` po `formularz-zapisz` w podprzepływie `wpisz-wartosc`), 18,0 s, FAILED.**
- Sekwencja kroków identyczna jak w odniesieniu (46843622173): `waitForAnimationToEnd` 11,5 s w obu (norma), wpis „17” zweryfikowany (krok 39 zielony). Różnica: `tapOn formularz-zapisz` trwa 5,5 s (odniesienie 3,0 s), a asercja „18”, w odniesieniu spełniona po 0,6 s, tu pada po 18 s.
- Zrzut i hierarchia kroku 42: arkusz „Enter the row number” **nadal otwarty**, klawiatura widoczna, podpis „You’ll continue on row 18.” (wartość 17 w polu przyjęta) — stuknięcie „Save” zostało zgłoszone jako wykonane, ale nie zamknęło formularza ani nie zapisało. W tle licznik pokazuje 2 (wartość sprzed zapisu; krok 24).
- Asercja jest poprawna wartościowo (17 + 1 = 18, ZM-21, `docs/brd/reguly.md:200`); wartość „18” nie była mierzona na stanie po zapisie, bo zapis nie nastąpił.
- **Klasyfikacja: (c)** — niezarejestrowane stuknięcie przycisku zapisu (XCUITest/Maestro przy wzniesionej klawiaturze). Pewność **średnia**: jedna obserwacja; w tym samym runie ten sam podprzepływ `wpisz-wartosc` przechodzi w scen. 56, 58 i 124 (cz. 3); brak śladu wady aplikacji, bo zapis w ogóle nie został zainicjowany (nie ma zdarzenia po stronie licznika). Nie wykluczone: stuknięcie w czasie animacji klawiatury (wolne stuknięcie 5,5 s sygnalizuje obciążenie), zob. luki.

**107 — `PU-288`, 2×:**
- **1. podejście, krok 37 (`extendedWaitUntil zdjecia-miniatura`, 20 s optional + 60 s twarde):** po wyborze `e2e-zdjecie-testowe` miniatura nie pojawia się przez ok. 80 s (odniesienie: 11,9 s w jednym czekaniu). Zrzut (step-038): arkusz „Add photo” (Take photo / Choose from library) nadal widoczny, w panelu: „recode running · photo running” — przekodowanie zdjęcia (EXIF) trwa. Ponowienie: miniatura w 20 s (krok 35 `SKIPPED`).
- **Ponowienie, krok 41 (`extendedWaitUntil „Copy|AirDrop|Messages|Save Image”`, 60 s):** po stuknięciu „Share” (krok 40 zielony) arkusz systemowy nie pojawił się w 60 s; zrzut kroku 42: podgląd zdjęcia z „Share”, „Photo 1 of 1”, „Delete photo” — bez arkusza. Odniesienie: arkusz w 4,7 s. Precedens P-959 (BX22): arkusz otwierał się po ok. 22 s i limit podniesiono do 60 s (`docs/decyzje.md` P-959), a przyczyna 22 s była w obsłudze `app/zdjecie.tsx:49`.
- **Klasyfikacja: (c)** — opóźnienia operacji systemowych/natywnych (przekodowanie zdjęcia, UIActivityViewController) na symulatorze; pewność **średnia**: nie ma śladu w logach, który odróżniałby „wolną maszynę” od „wolnej ścieżki aplikacji” (log symulatora: 654 804 linii w 107 vs 461 319 w odniesieniu, ale `apsd/trustd` ok. 308 tys. linii w obu — nie różnicuje). Dwa niezależne opóźnienia w jednym scenariuszu przemawiają za obciążeniem maszyny, nie za jedną wadą. Ryzyko dla użytkownika: opóźnienie udostępnienia i przekodowania zdjęcia 20–80 s byłoby S2; **nierozstrzygnięte** bez pomiaru na urządzeniu [DO USTALENIA] (PU-288 jest A, nie F).

## 5. Informacyjnie

- **PU-292 (102)** — pkt 3. Ponowienie pada w kroku 63 (`licznik-wzor` po „Delete pattern” → kosz → przywróć → powrót), tak jak w ES5 §3; ten odcinek nie dotyczy zakreśleń.
- **PU-358 (124), czerwony informacyjnie, nie nowy:** pada w kroku 56 `extendedWaitUntil licznik-plus text ".*\+2.*"` (20 s) **identycznie w odniesieniu f45a1a24** (krok 56, 20,7 s). Hierarchia: `licznik-plus` ma etykietę „Add 2 rows, rows 1 and 2 done” (szablon w `src/i18n/slowniki/en.json:89`, klucz `plus2_etykieta`: „Add 2 rows, rows {{od}} and {{do}} done”), a scenariusz oczekuje „+2”. To niezgodność scenariusza z etykietą dostępności (klasa (d)/(a), nie (c) ani (b)); tag `oczekujacy` „do pierwszego zielonego przebiegu” — dotąd nie był zielony. Zmiana selektora jest zmianą scenariusza, więc poza zakresem ES6 (do decyzji koordynatora, P-1230).
- Panel `e2e-wzor-rozjazdy` w 3 liniach nakłada się na treść PDF i ukrywa `zd t p d` na zrzutach 26/100/127; stuknięć nie przechwytuje (`pointerEvents="none"`).

## 6. Luki

- Wysokość „8” z PU-292 (ES5) nieodtworzona; wymaga runu, w którym 102 dojdzie do kreski i jej panelu.
- System czy gest aplikacji przy `b=1 k=1 zd=0` — wymaga licznika dotyków (08, macOS).
- Dla 55 i 107 brak miary obciążenia maszyny; pewność (c) = średnia, a nie wysoka.
- Czy 55 i 107 powtórzą się na ed17cd43: jedna obserwacja każdy; cz. 3 w całości biegła raz.

## 7. Rekomendacja

Patrz P-1230 (`docs/decyzje.md`).
