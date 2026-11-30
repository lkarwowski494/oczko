# 0040. U12: kreska zakreślacza po zakończeniu zastąpiona odcinkiem w danych strony w tym samym zdarzeniu płótna (jeden wpis historii, ten sam atrament), płótno podmieniane poza pociągnięciem; geometria to czysta funkcja `ProstowanieKreski`
Data: 2026-11-30 · Status: **proponowana** (do weta koordynatora wg P-087; P-1188, geometria wg reguły 04: P-1191) · Rola: 05 (fix AR2; KO-265, ZM-33) · Uzupełnia: ADR-0012 · Zależy od: P-1184 (1), P-1185 (bezpiecznik 3), P-1174…P-1177 (FX4, KO-258), ZA1 (KO-244)

## Kontekst i problem
Sygnał 24: zakreślacz palcem i rysikiem robi „fale”. P-1184 (1): po puszczeniu kreska zakreślacza staje się odcinkiem; Pen odręczny; istniejące zakreślenia bez zmian; warunek: zapis rysunku, cofanie ostatniej kreski i liczba zakreśleń (PU-008, `PolitykaZapisuRysunku`) bez zmian. Pytanie do 05: czy PencilKit na to pozwala i jak bez naruszenia tych trzech rzeczy.

## Czynniki decyzji
- **PencilKit (odczyt 2026-11-30, curl `https://developer.apple.com/tutorials/data/documentation/pencilkit/<symbol>.json`; minimum aplikacji iOS 18, ADR-0006):**
  - `PKStroke` `init(ink:path:transform:mask:)` (iOS 14): „Creates a stroke with the line properties, path, transform, and mask that you specify.”
  - `PKStrokePath` `init(controlPoints:creationDate:)` (iOS 14): „Creates a stroke path with the cubic B-spline control points and a date that you specify.”
  - `PKStrokePoint` `init(location:timeOffset:size:opacity:force:azimuth:altitude:)` (iOS 14).
  - `PKDrawing` `init(strokes:)` (iOS 14): „Creates a drawing object and populates it with a sequence of strokes the user provides.”; `strokes`: „The array of strokes that make up the drawing.”
  - `PKCanvasViewDelegate.canvasViewDrawingDidChange(_:)`: „Tells the delegate that the contents of the current drawing changed.”
  → kreskę da się zbudować od zera i podmienić w rysunku publicznym API. **Odpowiedź: TAK.**
- **Kod (przeczytany na 672af676, `modules/oczko-wzor/ios/WidokWzoru.swift`):**
  - historia cofania jest własna, nie PencilKit: jeden wpis na zdarzenie płótna (`:467` `historia[s, default: []].append(poprzednie)`), cofnięcie zdejmuje wpis (`:386-394` `cofnijDo`);
  - dane strony budowane z `poprzednie.strokes + [ostatnia]` już istnieją (ZA1, `:469-472`), a płótno dostaje dane poza pociągnięciem (`naprawPlotna`, `:480-488`);
  - liczba zakreśleń = kreski z `ink.inkType == .marker` (`:569-571`, zapis `:561`);
  - zapis: `zaplanujZapis` + `PolitykaZapisuRysunku` (`:522-528`) zapisuje `rysunki[s]`, nie płótno;
  - `odswiezPlotna` podmienia płótno tylko przy `takieSame` (liczba kresek i obrys, `:497-509`) — po prostowaniu obrys się różni, więc ta ścieżka **nie** wystarczy.
- Zasada wspólna 10: istniejące zakreślenia nie mogą się zmienić (pliki rysunków z 1.0.2).

## Rozważane opcje
- **A (rekomendacja): podmiana w danych w tym samym zdarzeniu.** W gałęzi „nowa kreska” `canvasViewDrawingDidChange` dane = `poprzednie.strokes + [prosta(ostatnia)]`; płótno podmieniane poza pociągnięciem; echo płótna przed podmianą ignorowane.
- **B: osobne zdarzenie po `canvasViewDidEndUsingTool`.** Prostowanie później, jako druga zmiana. Wady: drugi wpis historii (cofnięcie zdejmuje tylko prostowanie, nie kreskę — PU-008 zmienione), dwa zapisy, okno, w którym zapisany plik ma kreskę krzywą.
- **C: rozpoznawanie kształtu systemu.** PencilKit nie ma publicznego API rozpoznawania kształtów (lista symboli `pencilkit.json`, 2026-11-30: `PKStrokeRecognizer` iOS 27 rozpoznaje pismo, nie kształty); poza tym minimum iOS 18.

## Decyzja
**A.** Jedna zmiana płótna = jeden wpis historii = jedna kreska w danych, więc cofanie i liczba zakreśleń zachowują się jak dziś, a plik zapisuje się już z odcinkiem.

**Kontrakt dla 08 (WidokWzoru.swift):**
1. **Kiedy:** tylko nowa kreska zakreślacza (`ostatnia.ink.inkType == .marker` i narzędzie „Zakreślacz”) w zdarzeniu z `c.drawing.strokes.count == poprzednie.strokes.count + 1` albo w gałęzi rozjazdu ZA1 (`> + 1`, prostowana jest `ostatnia`). Pen, gumka, wczytanie z pliku (`zKodu`), istniejące kreski: bez prostowania.
2. **Geometria (reguła 04, P-1194, `docs/design/1-0-3.md` § U12 @b33ea996; P-1191):** `ProstowanieKreski.prostuj(punkty, g:, StaleWzoru.prostowanie)` (prototyp `docs/architektura/eksperymenty/1-0-3/prostowanie/Sources/Prostowanie/ProstowanieKreski.swift`, przenoszony do `modules/oczko-wzor/Pakiet/Sources/OczkoWzorLogika/` bez zmian). Wejście: `ostatnia.path` — położenia punktów po `ostatnia.transform`; **g** = mediana `PKStrokePoint.size.width` tej kreski (ta sama przestrzeń co punkty: układ płótna nakładki strony, pt strony; zakreślacz 18). Reguła: cięciwa < 2 g → bez zmian (krótka: stuknięcie, kółko); punkt > 1 g od **odcinka** początek–koniec albo droga > 1,3 × cięciwa → bez zmian (zamalowanie, zygzak, tam i z powrotem); inaczej odcinek, przyciągnięty do poziomu/pionu przy kącie ≤ 10° (włącznie) na **średniej** y/x punktów, od x (y) początku do x (y) końca. `.bezZmian` → kreska jak dziś.
3. **Budowa kreski:** `PKStroke(ink: ostatnia.ink, path: PKStrokePath(controlPoints: …, creationDate: ostatnia.path.creationDate), transform: .identity, mask: nil)`; każdy punkt kontrolny: `location` z funkcji, `timeOffset = t × czas ostatniego punktu oryginału`, `size`, `opacity`, `force`, `azimuth`, `altitude` z punktu oryginału o medianie `size`. Ten sam `ink` → ten sam kolor, szerokość 18 i `inkType .marker` (liczba zakreśleń bez zmian).
4. **Dane i historia:** jeden wpis `historia[s].append(poprzednie)` (jak dziś); `rysunki[s] = PKDrawing(strokes: poprzednie.strokes + [prosta])` — zawsze z `poprzednie`, nigdy z `c.drawing`; potem `zaplanujZapis` i `PolitykaZapisuRysunku` bez zmian.
5. **Płótno:** `czekaNaPodmiane.insert(s)` i podmiana `k.plotno.drawing = rysunki[s]` pod `zKodu` w następnym obiegu pętli, poza pociągnięciem (ponawiana jak `naprawPlotna`, `:480-488`); po podmianie `czekaNaPodmiane.remove(s)`.
6. **Echo:** zdarzenie płótna strony z `czekaNaPodmiane` i `c.drawing.strokes.count == rysunki[s].count` → `return` (bez wpisu historii, bez zapisu, bez zmiany danych). Bez tej reguły płótno z krzywą kreską nadpisałoby odcinek i dodało drugi wpis historii.
7. **Szybka następna kreska** (rysik, podmiana jeszcze nie nastąpiła): płótno ma `dane + 1` → reguła 4 bierze `poprzednie` z odcinkiem i dopisuje prostowaną nową; jedna podmiana płótna naprawia obie.
8. **Liczby** (`krotkaG` 2, `odchylenieG` 1, `drogaMaks` 1,3, `katPrzyciagania` 10°, `krok` 10 pt) w `StaleWzoru` jako `prostowanie`; wartości z reguły 04 [OCENA, kalibracja w teście F].

**Decyzja płótna jako czysta funkcja (zalecana dla 08, test w `swift test`, wektory KR w `docs/architektura/1-0-3.md`):** `PolitykaKreski.akcja(liczbaDanych:liczbaPlotna:nowaZakreslacza:czekaNaPodmiane:)` → `prostujIDopisz | dopisz | echo | rozjazd | zmiana`.

**Bezpiecznik 3 (P-1185) nie zachodzi:** zapis (dane, nie płótno), cofanie (jeden wpis historii) i liczba zakreśleń (ten sam `ink`) bez zmian z konstrukcji; zmiana mieści się w jednej sesji 08 [OCENA 0,5–1 dnia].

### Konsekwencje
- Dobre: odcinek w danych i w pliku od pierwszego zapisu; PU-008 bez zmiany wyniku; istniejące pliki nietknięte; geometria testowalna bez telefonu.
- Złe: przez jeden obieg pętli płótno pokazuje krzywą kreskę (mignięcie [OCENA], ocena w F); nowy stan widoku (`czekaNaPodmiane`); rysik bez testu F (właściciel nie ma Pencil, P-226) — ryzyko szczątkowe nazwane.
- Ryzyko brzegowe (nazwane, bez reguły): gumka użyta w tym samym obiegu pętli, zanim płótno dostanie odcinek — dane dostałyby kreskę krzywą zamiast prostej (bez utraty kreski i bez zmiany liczby). Zmiana narzędzia wymaga stuknięcia w pasek (JS), więc realnie podmiana jest już zrobiona.
- Od czego zależy: kalibracja parametrów 04 w teście F, weto koordynatora.
- **Różnice wobec pierwszej wersji tej ADR (dla 07, P-1191):** było — zawsze odcinek poza stuknięciem (zasięg < 9 pt) i kreską zawróconą (cięciwa < 0,5 × zasięg), przyciąganie na medianie; jest — reguła 04: krótka po cięciwie < 2 g, „prawie prosta” (≤ 1 g od odcinka i droga ≤ 1,3 × cięciwa), przyciąganie na średniej. Wektory PK-01…PK-13 zastąpione przez U12-W1…W8 i U12-B1…B11.

### Potwierdzenie
- `cd docs/architektura/eksperymenty/1-0-3/prostowanie && swift test` → kod 0 (wektory U12-W1…W8 z projektu 04 i granice U12-B1…B11; test czerwony przed funkcją: `swift-test-czerwony.txt`; mutanty `mutanty-u12.txt`: 9/9 zabitych, U12-8 po dopisaniu U12-B11). U12-W9 (Pen) — adapter, test w Pakiecie/symulatorze. Po przeniesieniu do Pakietu: ten sam test w `modules/oczko-wzor/Pakiet` (bramka iOS).
- PU-008 (B/A) bez zmiany oczekiwanego wyniku: dwie kreski → cofnij → nowa → restart → 2 zakreślenia (scenariusz 100).
- Nowy PU (B): wektory PK przez `swift test`; (A, opcja 07/08) panel E2E „saved: …” z wysokością obrysu ostatniej kreski zakreślacza — przeciągnięcie Maestro pod kątem 5° daje wysokość ≈ szerokość zakreślacza (odcinek poziomy).
- F: krzywa kreska palcem na iPhonie i iPadzie → pas prosty (3 min).

## Opcje: zalety i wady
### A — zalety: jeden wpis historii, zapis z odcinkiem od razu, ta sama ścieżka co ZA1 · wady: reguła echa i stan `czekaNaPodmiane`
### B — zalety: prostsza zmiana w delegacie · wady: dwa wpisy historii (PU-008 zmienione), okno z krzywą kreską w pliku
### C — zalety: brak własnej geometrii · wady: brak API kształtów w PencilKit; minimum iOS 18
