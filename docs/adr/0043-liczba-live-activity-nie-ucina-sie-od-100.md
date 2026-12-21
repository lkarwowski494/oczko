# 0043. Liczba na Live Activity nie ucina się od 100 rzędów: liczba w jednej linii ze zmniejszaniem zamiast wielokropka (L2), układ L3 do decyzji 04
Data: 2026-12-21 · Status: **proponowana** (DG2, KO-305; wybór: koordynator wg P-087, wygląd: rola 04) · Rola: 05 (fix) · Dotyczy: ADR-0008, P-1100 (U4, układ A), P-142, design-spec „Ekran blokady i zegarek”

## Kontekst i problem
Właściciel 21.12, zrzut ekranu blokady na buildzie 1311: Live Activity „Sweter” — między „−1” a „Teraz rząd 100” liczba wyświetla się jako „1…”. Rdzeń F-11 (liczba rzędów na ekranie blokady) jest nieczytelny od 100 rzędów, czyli w typowym swetrze. Realność: **realny** (zrzut właściciela), P1 (zła informacja na głównej powierzchni ekranu blokady, dane nienaruszone).

## Przyczyna (kod + rachunek; pewność wysoka co do mechanizmu, liczby to przybliżenie)
- Wiersz `EkranBlokady` (`targets/widget/Aktywnosc.swift:249-255`): `HStack(spacing: 12)` z pięcioma elementami: `PrzyciskMinus` (min. 44 pt, `:213`), `Liczba` 48 pt semibold (`:251`), `Opis` część `.pierwszy` „Teraz rząd N” (`:252`), `Spacer(minLength: 0)`, `Przycisk` min. 96 × 60 pt + obramowanie `.borderedProminent` (`:227`).
- `Liczba` (`:146-149`) to `Text` bez `.lineLimit(1)`, `.minimumScaleFactor`, `.fixedSize()` ani `layoutPriority` — w odróżnieniu od Smart Stack, gdzie ta sama liczba ma `.fixedSize().layoutPriority(3)` (`:91`). SwiftUI dzieli brakujące miejsce między dwa elastyczne teksty; „Teraz rząd 100” może się zawinąć, a liczba (jedno słowo) się ucina.
- Rachunek (przybliżenie; dane: HIG 24d, iPhone 393 pt → karta 371 pt; założenia: cyfra SF 48 pt ≈ 0,6 em ≈ 29 pt, przycisk `.borderedProminent` ≈ 96 + 2 × 12 pt): treść 371 − 2 × 14 = 343 pt; stałe: 44 + ≈120 + 4 odstępy × 12 = ≈212 pt; na liczbę i opis zostaje ≈131 pt, po połowie ≈65 pt. 2 cyfry ≈ 58 pt mieszczą się, 3 cyfry ≈ 87 pt nie — zgodnie ze zrzutem (problem dokładnie od 100). 4 cyfry ≈ 116 pt: ucięte także na 430 pt (karta 408 pt, zostaje ≈ 82 pt na pół).
- **Dynamic Island (rachunek, 24d):** compact trailing 52,33 pt (393 pt) i minimal 36,67–45 pt, `Liczba` domyślnym krojem 17 pt ≈ 10,5 pt na cyfrę: 3 cyfry ≈ 32 pt mieszczą się wszędzie; 4 cyfry ≈ 42 pt mieszczą się w compact, w minimal na dolnej granicy 36,67 pt **ucinają się** (brzegowy: minimal pojawia się przy dwóch Live Activities różnych aplikacji). Rozwinięta wyspa: `title2` w regionie trailing — szerokość regionu nieopisana w HIG, [DO USTALENIA] renderem.
- Smart Stack (zegarek): liczba `fixedSize`, ucina się nazwa — zgodnie z design-spec; bez zmian.
- Zakres wartości: cel liczby oczek do 9999 (design `1-0-3.md:26`); liczba rzędów nie ma górnej granicy w domenie, więc 4 cyfry są możliwe (koc, szal), 5 — teoretyczne.

## Rozważane opcje (wygląd = zasada 15: decyzja 04)
- **L1 — liczba nieściśliwa:** `.fixedSize().layoutPriority(1)` jak w Smart Stack. Wady: przy 4 cyfrach „Teraz rząd 1000” dostaje ≈ 10 pt i zawija się po literze albo znika; wysokość karty rośnie (limit 160 pt, 24d). Odrzucona jako samodzielna.
- **L2 — liczba w jednej linii ze zmniejszaniem:** w `EkranBlokady` i w compact/minimal wyspy `Liczba` dostaje `.lineLimit(1).minimumScaleFactor(0.5)`. 1–2 cyfry bez zmian (48 pt), 3 cyfry ≈ 36 pt, 4 cyfry ≈ 27 pt, nigdy wielokropek. Zalety: jedna linia na miejsce, układ P-1100 bez zmian, ryzyko minimalne, działa we wszystkich językach. Wady: liczba maleje dokładnie wtedy, gdy projekt jest długi; skok rozmiaru przy 99 → 100.
- **L3 — inny układ wiersza:** w pierwszym wierszu tylko „−1”, liczba, odstęp, „+1”; „Teraz rząd N” w całości w drugim wierszu (dziś tam stoi tylko podpis, `:256`). Liczba ma ≈ 343 − 44 − 120 − 36 ≈ 143 pt → 4 cyfry w 48 pt; L2 jako zabezpieczenie dla 5 cyfr. Zalety: duża liczba zawsze, przyciski w stałym miejscu (pomaga też H7 z ADR-0042). Wady: zmienia układ A z P-1100 → decyzja 04 (fix), nowa makieta, zmiana PU dla ekranu blokady.

## Decyzja (rekomendacja 05, wybór: koordynator; wygląd potwierdza 04)
**L2 w 1.0.4** (najmniejsza zmiana, bez nowego układu; 04 potwierdza w trybie analogii, że zmniejszanie liczby mieści się w systemie), **L3 jako wniosek do 04** na kolejną wersję albo od razu, jeśli 04 uzna, że skok rozmiaru jest gorszy niż zmiana układu. Kod: rola 08 (tryb fix) po decyzji; 05 kodu nie zmienia.

### Konsekwencje
- Dobre: liczba czytelna przy każdej wartości; brak zmian danych ani intencji. · Złe: przy L2 mniejsza liczba od 100 rzędów. · Zależy od: decyzji 04 (zasada 15), K5 z ADR-0042 (jeśli wyjdzie H7, L3 zyskuje drugi powód).

### Potwierdzenie
- **K-L1 (bez urządzenia, rola 07 przed kodem):** asercja w teście źródła Swift (`tests/narzedzia/` jak K1 ADR-0042), że widok `Liczba` w `EkranBlokady` i w compact/minimal ma `lineLimit(1)` i `minimumScaleFactor` (L2) albo nowy układ (L3); czerwona na 129510c1.
- **K-L2 (CI macOS, XCTest, rola 07/08):** `ImageRenderer` widoku `EkranBlokady` w szerokości 343 pt (393 − marginesy) i 380 pt (430 pt) dla wartości 99, 100, 999, 1000, 9999 i krótkiego/długiego języka (pl, de); zapis PNG jako artefakt do oceny 04 + asercja, że wysokość karty ≤ 160 pt. Obcięcia tekstu XCTest nie wykryje wprost — ocenia 04 na zrzutach.
- **K-L3 (urządzenie, test F):** licznik 100 i 1000 na ekranie blokady i w Dynamic Island: liczba cała.

## Opcje: zalety i wady
### L1 — zalety: wzorzec już w kodzie (Smart Stack `:91`), liczba zawsze w 48 pt · wady: przy 4 cyfrach opis traci miejsce, karta rośnie w pionie.
### L2 — zalety: jedna linia na wystąpienie, układ P-1100 bez zmian, bez nowej makiety · wady: liczba maleje od 100 (skok rozmiaru), decyzja 04 o zmniejszaniu.
### L3 — zalety: liczba 48 pt do 4 cyfr, przyciski w stałym miejscu · wady: zmiana układu A (P-1100), praca 04 i 07, nowy test F.
