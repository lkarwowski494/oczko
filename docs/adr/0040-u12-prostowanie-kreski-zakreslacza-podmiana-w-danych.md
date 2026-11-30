# 0040. U12: kreska zakreślacza po zakończeniu zastąpiona odcinkiem w danych strony w tym samym zdarzeniu płótna (jeden wpis historii, ten sam atrament), płótno podmieniane poza pociągnięciem; geometria to czysta funkcja `ProstowanieKreski`
Data: 2026-11-30 · Status: **proponowana** (do weta koordynatora wg P-087; P-1188) · Rola: 05 (fix AR2; KO-265, ZM-33) · Uzupełnia: ADR-0012 · Zależy od: P-1184 (1), P-1185 (bezpiecznik 3), P-1174…P-1177 (FX4, KO-258), ZA1 (KO-244)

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
2. **Geometria:** `ProstowanieKreski.prostuj(punkty, StaleWzoru.prostowanie)` (prototyp `docs/architektura/eksperymenty/1-0-3/prostowanie/Sources/Prostowanie/ProstowanieKreski.swift`, przenoszony do `modules/oczko-wzor/Pakiet/Sources/OczkoWzorLogika/` bez zmian). Wejście: `ostatnia.path` — położenia punktów po `ostatnia.transform`. `.bezZmian` → kreska jak dziś.
3. **Budowa kreski:** `PKStroke(ink: ostatnia.ink, path: PKStrokePath(controlPoints: …, creationDate: ostatnia.path.creationDate), transform: .identity, mask: nil)`; każdy punkt kontrolny: `location` z funkcji, `timeOffset = t × czas ostatniego punktu oryginału`, `size`, `opacity`, `force`, `azimuth`, `altitude` z punktu oryginału o medianie `size`. Ten sam `ink` → ten sam kolor, szerokość 18 i `inkType .marker` (liczba zakreśleń bez zmian).
4. **Dane i historia:** jeden wpis `historia[s].append(poprzednie)` (jak dziś); `rysunki[s] = PKDrawing(strokes: poprzednie.strokes + [prosta])` — zawsze z `poprzednie`, nigdy z `c.drawing`; potem `zaplanujZapis` i `PolitykaZapisuRysunku` bez zmian.
5. **Płótno:** `czekaNaPodmiane.insert(s)` i podmiana `k.plotno.drawing = rysunki[s]` pod `zKodu` w następnym obiegu pętli, poza pociągnięciem (ponawiana jak `naprawPlotna`, `:480-488`); po podmianie `czekaNaPodmiane.remove(s)`.
6. **Echo:** zdarzenie płótna strony z `czekaNaPodmiane` i `c.drawing.strokes.count == rysunki[s].count` → `return` (bez wpisu historii, bez zapisu, bez zmiany danych). Bez tej reguły płótno z krzywą kreską nadpisałoby odcinek i dodało drugi wpis historii.
7. **Szybka następna kreska** (rysik, podmiana jeszcze nie nastąpiła): płótno ma `dane + 1` → reguła 4 bierze `poprzednie` z odcinkiem i dopisuje prostowaną nową; jedna podmiana płótna naprawia obie.
8. **Liczby** (`katPrzyciagania` 10°, `minDlugosc` 9 pt, `krok` 10 pt, `progZawrocenia` 0,5) w `StaleWzoru` jako `prostowanie`; wartości [OCENA] do zatwierdzenia przez 04 (P-1184: kąt i krótka kreska — reguła 04).

**Decyzja płótna jako czysta funkcja (zalecana dla 08, test w `swift test`, wektory KR w `docs/architektura/1-0-3.md`):** `PolitykaKreski.akcja(liczbaDanych:liczbaPlotna:nowaZakreslacza:czekaNaPodmiane:)` → `prostujIDopisz | dopisz | echo | rozjazd | zmiana`.

**Bezpiecznik 3 (P-1185) nie zachodzi:** zapis (dane, nie płótno), cofanie (jeden wpis historii) i liczba zakreśleń (ten sam `ink`) bez zmian z konstrukcji; zmiana mieści się w jednej sesji 08 [OCENA 0,5–1 dnia].

### Konsekwencje
- Dobre: odcinek w danych i w pliku od pierwszego zapisu; PU-008 bez zmiany wyniku; istniejące pliki nietknięte; geometria testowalna bez telefonu.
- Złe: przez jeden obieg pętli płótno pokazuje krzywą kreskę (mignięcie [OCENA], ocena w F); nowy stan widoku (`czekaNaPodmiane`); rysik bez testu F (właściciel nie ma Pencil, P-226) — ryzyko szczątkowe nazwane.
- Ryzyko brzegowe (nazwane, bez reguły): gumka użyta w tym samym obiegu pętli, zanim płótno dostanie odcinek — dane dostałyby kreskę krzywą zamiast prostej (bez utraty kreski i bez zmiany liczby). Zmiana narzędzia wymaga stuknięcia w pasek (JS), więc realnie podmiana jest już zrobiona.
- Od czego zależy: reguła 04 (kąt, krótka kreska), weto koordynatora.

### Potwierdzenie
- `cd docs/architektura/eksperymenty/1-0-3/prostowanie && swift test` → kod 0 (wektory PK-01…PK-13; test czerwony przed funkcją: `swift-test-czerwony.txt`; mutanty `mutanty.txt`: 6/6 zabitych, M6 po dopisaniu PK-13). Po przeniesieniu do Pakietu: ten sam test w `modules/oczko-wzor/Pakiet` (bramka iOS).
- PU-008 (B/A) bez zmiany oczekiwanego wyniku: dwie kreski → cofnij → nowa → restart → 2 zakreślenia (scenariusz 100).
- Nowy PU (B): wektory PK przez `swift test`; (A, opcja 07/08) panel E2E „saved: …” z wysokością obrysu ostatniej kreski zakreślacza — przeciągnięcie Maestro pod kątem 5° daje wysokość ≈ szerokość zakreślacza (odcinek poziomy).
- F: krzywa kreska palcem na iPhonie i iPadzie → pas prosty (3 min).

## Opcje: zalety i wady
### A — zalety: jeden wpis historii, zapis z odcinkiem od razu, ta sama ścieżka co ZA1 · wady: reguła echa i stan `czekaNaPodmiane`
### B — zalety: prostsza zmiana w delegacie · wady: dwa wpisy historii (PU-008 zmienione), okno z krzywą kreską w pliku
### C — zalety: brak własnej geometrii · wady: brak API kształtów w PencilKit; minimum iOS 18
