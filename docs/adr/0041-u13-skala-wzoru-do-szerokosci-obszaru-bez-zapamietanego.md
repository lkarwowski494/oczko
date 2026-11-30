# 0041. U13: bez zapamiętanego powiększenia wzór PDF otwiera się dopasowany do szerokości obszaru wzoru (`bounds` widoku PDF po układzie), gdy ta szerokość nie ogranicza już dziś; domyślna szerokość nie jest zapisywana jako powiększenie
Data: 2026-11-30 · Status: **proponowana** (do weta koordynatora wg P-087; P-1189, uzupełnienie P-1190; reguła 04: P-1195) · Rola: 05 (fix AR2; KO-265, ZM-34) · Uzupełnia: ADR-0026 (układ według szerokości) · Zależy od: P-1184 (2), BR-PRJ-011 S2, F-25, F-49, BR-WZR-005, NFR-UKL-001

## Kontekst i problem
Sygnał 26 (n=1, 2 zrzuty iPad poziomo): wzór z marginesami ok. 2 cm po bokach, na iPhonie na całą szerokość. Dziś `pdf.autoScales = true`, `displayMode = .singlePageContinuous`, kierunek pionowy (`modules/oczko-wzor/ios/WidokWzoru.swift:261-263`); zapamiętana krotność > 1,01 ustawia `scaleFactor = scaleFactorForSizeToFit × krotność` (`:604-614`), a każda zmiana skali po układzie jest zgłaszana do JS jako krotność od `scaleFactorForSizeToFit` (`:617-629`) i trafia do `ostatnie_miejsce.powiekszenie` (`src/przypadki-uzycia/wzor-miejsce.ts:26-36`, ustawienie lokalne).

## Czynniki decyzji
- **PDFKit (odczyt 2026-11-30, curl `https://developer.apple.com/tutorials/data/documentation/pdfkit/pdfview/<symbol>.json`):** `scaleFactorForSizeToFit`: „The “size to fit” scale factor that `autoScales` would use for scaling the current document and layout.”; `autoScales`: „A Boolean value indicating whether autoscaling is set.” Dokumentacja nie mówi, czy „size to fit” to szerokość, czy cała strona. Zrzuty sygnału 26 pokazują całą stronę na iPadzie poziomo, a komentarz w kodzie zakłada szerokość (`:603` „krotność dopasowania do szerokości”) — rozjazd nazwany; reguła niżej nie zależy od tego, którą wartość zwraca PDFKit (porównuje ją z szerokością liczoną wprost).
- **Pułapka zapisu:** gdyby domyślną szerokość zgłosić jak dziś, zapisałaby się krotność ≈ 1,7 (od dopasowania całej strony), a po obrocie na pionowo albo na iPhonie wzór otworzyłby się powiększony 1,7× ponad szerokość. Znaczenia zapisanej krotności z 1.0.2 nie zmieniamy (dane użytkownika).
- `bounds` widoku PDF po układzie zawiera już skutki kolumny licznika 280 pt (design-spec 015), okna kompaktowego (OG-16) i obrotu — reguła nie potrzebuje stałej 280.
- P-1184 (2): zapamiętane powiększenie i strona wygrywają; bez nowego elementu i ustawienia.

## Rozważane opcje
- **A (rekomendacja): jedna reguła według obszaru** (wszystkie urządzenia i orientacje): skala = szerokość obszaru / szerokość strony, gdy większa niż dopasowanie systemu; inaczej `autoScales` jak dziś.
- **B: tylko iPad poziomo** (odrzucone już w P-1184: różne zachowanie zależnie od obrotu).
- **C: `autoScales` zostaje, tylko zmiana `displayMode`/`displaysAsBook`** — brak dokumentacji, która by obiecywała dopasowanie do szerokości; nieweryfikowalne bez urządzenia.

## Decyzja
**A**, czyste funkcje `SkalaWzoru.poczatkowa` i `SkalaWzoru.krotnoscDoZapisu` (prototyp `docs/architektura/eksperymenty/1-0-3/prostowanie/Sources/Prostowanie/SkalaWzoru.swift`, przenoszony do `OczkoWzorLogika`).

**Reguły:**
1. **Zapamiętana krotność p** (`startPowiekszenie > 0`): p > 1,01 → `scaleFactor = dopasowanie × p` (jak dziś); **p ≤ 1,01 = brak** → reguła 2 (P-1190, niżej „Wzory sprzed 1.0.3”).
2. **Brak zapamiętanej:** s = (szerokość obszaru − marginesy poziome) / szerokość wyświetlanej strony (po obrocie strony, P-246), w granicach `minScaleFactor…maxScaleFactor`. s > dopasowanie × 1,005 → `autoScales = false`, `scaleFactor = s`, `domyslnaSzerokosc = s`, potem `przejdzDoStrony(stronaDocelowa)` (jak dziś po zmianie skali). Inaczej `autoScales` (iPhone pionowo, okno kompaktowe, strona pozioma — bez zmiany wobec 1.0.2).
3. **Zmiana układu** (obrót, Split View, Stage Manager, pojawienie się kolumny) przy `domyslnaSzerokosc != nil` i bez powiększenia użytkownika: reguła 2 od nowa w `layoutSubviews`, potem `przejdzDoStrony(biezacaStrona())` — góra widocznej strony przy górnej krawędzi (04, reguła 3 i 5). Przy `autoScales` (tryb systemowy) PDFKit przelicza skalę sam, jak dziś.
4. **Zgłoszenie do JS:** `krotnoscDoZapisu(skala, dopasowanie, domyslnaSzerokosc)` → nil, gdy skala w granicy 0,5% domyślnej szerokości (nic nie trafia do `ostatnie_miejsce`); inaczej krotność od dopasowania (jak dziś). Szczypanie ustawia `domyslnaSzerokosc = nil` (od tej chwili skala użytkownika).
5. **Pion:** strona dłuższa niż obszar przewija się w pionie (`singlePageContinuous` jak dziś); czy potrzebna wskazówka — 04 (P-1184).
6. **iPhone poziomo (F-25): tak**, ta sama funkcja (rekomendacja 03 potwierdzona: reguła zależy od obszaru, nie od urządzenia).
7. **Zdjęcie jako wzór: ta sama reguła.** Obraz jest przy imporcie zamieniany na stronę PDF i pokazywany tym samym widokiem (`docs/adr/0011-import-wzorow-rozszerzenie-pdf.md:11` „obraz → strona PDF”); szerokość strony = szerokość tej strony.
8. **Obszar:** `bounds` widoku PDF minus rama 12 pt z każdej strony (04, reguła 2; margines 24 w wektorach). Czy rama jest wewnątrz `bounds`, czy poza widokiem, sprawdza 08 w kodzie układu [DO USTALENIA] — przy ramie poza widokiem margines = `pageBreakMargins`.

**Wzory sprzed 1.0.3 (warunek 04, P-1190):**
- 1.0.2 zgłasza powiększenie tylko z `zglosPowiekszenie` (`modules/oczko-wzor/ios/WidokWzoru.swift:621-629`): przy `autoScales` krotność = 1,0 i zgłoszenie idzie tylko, gdy różni się od ostatniej o > 0,005 (`:626`), a ostatnia startuje od 1 bez zapisu (`:345`). JS zapisuje powiększenie tylko z `onPowiekszenie` (`src/ekrany/WzorWidokNatywny.tsx:85`; zamknięcie i zmiana strony zapisują tylko stronę, `:84`). **Wniosek: bez gestu 1.0.2 nie zapisuje powiększenia > 1,01;** wartość ≈ 1 może powstać brzegowo bez gestu (zapamiętane 1,006–1,01 i przeliczenie układu).
- Zapamiętane jest tylko dla **ostatniego** wzoru (`ostatnie_miejsce`, jeden klucz; `src/przypadki-uzycia/wzor-miejsce.ts:55` zwraca null dla innego wzoru) — wszystkie pozostałe wzory sprzed 1.0.3 dostają regułę bez żadnej obsługi.
- Decyzja: krotność ≤ 1,01 = brak (bez migracji i bez znacznika). Koszt nazwany: „cała strona” wybrana szczypaniem nie jest pamiętana — następne otwarcie znów do szerokości.

**Do potwierdzenia testem A (08/07, symulator iPad):** wartość `scaleFactorForSizeToFit` na iPadzie poziomo (cała strona czy szerokość) i marginesy poziome strony w widoku (`pageBreakMargins` + safe area) — wektory zakładają 8 pt łącznie [DO USTALENIA]. Przy dopasowaniu systemu = szerokość reguła 2 daje `autoScales` (bez zmian), więc błędne założenie nie psuje niczego, tylko nie naprawia sygnału.

### Konsekwencje
- Dobre: pierwszy widok wzoru na iPadzie wypełnia szerokość; zapisane powiększenia z 1.0.2 znaczą to samo; iPhone pionowo i okno kompaktowe bez zmian; bez nowego elementu.
- Złe: na iPadzie strona A4 nie mieści się w pionie przy pierwszym otwarciu (przewijanie); nowy stan widoku `domyslnaSzerokosc`.
- Od czego zależy: test A (dopasowanie systemu, marginesy), projekt 04 (pion).

### Potwierdzenie
- `swift test` w pakiecie prototypu: wektory SK-01…SK-12 (wymiary z tabeli pomiaru 04) i ZG-01…ZG-05 (test czerwony przed funkcją: `swift-test-u13-czerwony.txt`; mutanty U13-1…8 zabite, `mutanty-u13.txt`, w tym stara reguła „≤ 1,01 = cała strona”).
- Nowy PU (B/A): iPad poziomo, wzór bez zapamiętanego powiększenia → szerokość strony = szerokość obszaru (± marginesy); szczypanie → zamknij → otwórz → zapamiętane; obrót przy domyślnej szerokości → bez zapisu powiększenia (`ostatnie_miejsce` bez `powiekszenie`).
- F: iPad poziomo (3 min).

## Opcje: zalety i wady
### A — zalety: jedna reguła, zgodna z obszarem; zapis bez zmiany znaczenia · wady: nowy stan widoku, przewijanie w pionie
### B — zalety: najmniejsza zmiana · wady: inne zachowanie po obrocie (odrzucone w P-1184)
### C — zalety: zero własnej skali · wady: brak dokumentacji takiego trybu, nieweryfikowalne
