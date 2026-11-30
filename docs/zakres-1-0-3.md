# Zakres 1.0.3 — paczka dla ról 04 i 05

Rola 03-zakres, tryb fix, moduł `zmiany-zakresu` (ZK2, 2026-11-30; gałąź `claude/zk2-zakres-1-0-3-2026-11-30` od 9c001ef0). Wiersze bramki: ZM-29…ZM-36 w `docs/scope-contract.md` („Zmiany zakresu”); decyzje: P-1181 (zakres i wynik bramki), P-1182 (forma U7-B), P-1183 (U11), P-1184 (formy U12, U13), P-1185 (bezpieczniki i kolejność). Wzór: `docs/zakres-1-0-2.md`.

**Decyzja koordynatora KO-264 (2026-11-30, wg P-087, do weta właściciela):** wariant A — U11 na 1.1 (ZM-32 = PÓŹNIEJ); U7-B warunkowo (dowód z urządzenia przez build TestFlight z ukrytym przełącznikiem, jeśli 05 uzna to za możliwe; bez dowodu → 1.1); U12 warunkowo; U8-A, U13, PU-057 bez zmian.

**Decyzja właściciela (2026-11-30 ok. 14:10 UTC, czat koordynatora, dosłownie): „Tak zacznij”** — start 1.0.3 równolegle z testem F buildu 1261 (KO-263); wstępny zakres koordynatora szedł do bramki, nie do odmowy. U8-A ma osobną decyzję właściciela z 2026-11-28 ok. 11:15 UTC: „U8 A, U9 A, 19A, 18A” (KO-234). PU-057 to błąd skierowany do 1.0.3 przez koordynatora (KO-260).

**Źródło sygnałów:** wątek w polskiej grupie dziewiarskiej, 27.11 i 30.11.2026; sygnały 22, 24, 25, 26 i 27 pochodzą od jednej osoby (n=1, iPad poziomo), przypominacz ma 2 głosy (sygnały 10 i 21). Liczby to sygnał, nie dowód. Pełne brzmienie bez nazwisk: prywatne repo warsztatu (`11-wzrost/2026-11-24-fb/grupy.md`). Android i Garmin poza zakresem (P-011).

## Wynik bramki, apetyt i koszt

Apetyt (polecenie ZK2): jedna wersja ≈ tydzień pracy agentów + jeden test F właściciela. Koszt roli 03 to godziny właściciela (zasada roli 5); czas agenta podany osobno, bo wyznacza termin.

| U | ZM | Wynik bramki | Role | Czas agenta [OCENA] | Właściciel [OCENA] | Ryzyko terminu |
|---|---|---|---|---|---|---|
| U7-B | ZM-29 | przechodzi warunkowo (dowód z urządzenia) | 05 → (sprawdzenie na urządzeniu) → 07 → 08 Swift → 09 | 0,5–1 dnia + 1 build TestFlight (≈ 100 min CI) | 5–10 min na urządzeniu + 5 min F | wysokie (platforma) |
| U8-A | ZM-30 | przechodzi | 04 i 05 (migracja 0003) → 07 → 08 → 09 | 0,25–0,75 dnia (3–4 h wg P-1093, ×0,7–1,5) | 5 min F | niskie–średnie (migracja) |
| PU-057 | ZM-31 | poprawka błędu | 08 (diagnoza od razu) → 07 → 08 | 0,5–1 dnia | 3 min F | średnie (WKWebView) |
| U11 | ZM-32 | 1.1 (KO-264) | (gdyby 1.0.3) 01 → 06 → 04 i 05 → 07 → 08 → 09 | (0,75–1,25 dnia) | (5 min F) | wysokie (reguła RD-21) |
| U12 | ZM-33 | przechodzi warunkowo (zapis kresek) | 05 i 04 → 07 → 08 Swift | 0,5–1 dnia | 3 min F (bez rysika) | średnie |
| U13 | ZM-34 | przechodzi | 04 i 05 → 07 → 08 Swift | 0,25–0,5 dnia | 3 min F na iPadzie | niskie |
| razem bez U11 | | | | ≈ 2–4,25 dnia agenta (część równolegle) | ≈ 20–30 min, jeden test F (+5–10 min U7-B na urządzeniu) | |

Metoda: liczba sesji ról × typowy czas sesji fix/build z partii 1.0.2 (FA1, FB1, FX1: ≈ 0,5 dnia na sesję 08 z testami) i szacunek RS1 dla U8-A (P-1093) — [OCENA ×0,5–2]. Czeka się na: bramkę iOS w CI (≈ 100 min macOS na przebieg; maszyny macOS zwykle niedostępne ok. 14:00–23:00 UTC — `docs/fakty-wlasciciela.md`; bramka e2e na `macos-26` niestabilna, KO-262, WG-39), TestFlight, test F właściciela, App Review.

**Warianty (decyzja: koordynator wg P-087, właściciel może zawetować):**
- **A (rekomendacja; wybrany przez koordynatora, KO-264):** U7-B, U8-A, PU-057, U12, U13 w 1.0.3; U11 na 1.1 (P-1183); trzy bezpieczniki niżej. ≈ 2–4,25 dnia agenta — mieści się w tygodniu z zapasem na niestabilną bramkę e2e.
- **B:** wariant A + U11 w 1.0.3 (≈ 2,75–5,5 dnia). Kompromis: spełnia całą prośbę osoby z sygnałów 22–26, ale wnosi zmianę reguły dziedzinowej RD-21 bez źródła konwencji przy n=1 i nowe pojęcie w ustawieniach wzoru; górna granica przekracza tydzień.
- **C:** tylko U8-A, PU-057, U13 (≈ 1–2,25 dnia; najmniej ryzyka). Kompromis: odkłada U7-B (2 głosy, odłożone już raz) i U12 bez powodu z bramki — sprzeczne z „Tak zacznij” na zakresie koordynatora.

**Bezpieczniki (przesunięcie na 1.1 bez blokowania wydania; zapisuje koordynator w `docs/decyzje.md` z powodem; wiersz ZM dostaje „przesunięte na 1.1”; P-1185):**
1. **U7-B** przechodzi na 1.1, jeśli sprawdzenie na urządzeniu (opcja P-1182) nie pokaże zmiany wyglądu po `staleDate` bez procesu aplikacji, a 05 nie wskaże formy bez `isStale`, którą 04 przyjmie. Bez atrap: kod widoku `isStale` nie trafia do wydania bez dowodu.
2. **PU-057** przechodzi na 1.1, jeśli przyczyna leży w WKWebView bez obejścia w jednej sesji 08 — **chyba że treść ginie** (ucięte strony): wtedy to podłoga danych (zasada wspólna 5) i wydanie czeka na poprawkę albo na komunikat dla użytkownika (forma: 04).
3. **U12** przechodzi na 1.1, jeśli 05 wykaże, że zamiana kreski na odcinek zmienia zapis, cofanie albo liczbę zakreśleń (PU-008) w sposób, którego nie zamknie jedna sesja 08.
Żaden bezpiecznik nie dotyczy U8-A ani U13.

**Cięcia:** nic z wersji 1.0, 1.0.1 i 1.0.2 nie wypada; 1.0.3 nie dokłada zakładki, ekranu na drodze pętli ani nowego uprawnienia; nowe pole tylko w ustawieniach licznika (U8-A).

## Kolejność ról i zależności

```
PU-057 ── 08 (diagnoza: czy treść ginie; przyczyna) ── 07 (test, jeśli warstwa testowalna) ── 08 (poprawka) ── test F
U7-B ── 05 (forma; plan sprawdzenia na urządzeniu) ── [build TestFlight z ukrytym przełącznikiem, właściciel 5–10 min] ┐
                                                                                         TAK → 07 ── 08 Swift ── 09
                                                                                         NIE → bezpiecznik 1 (1.1)
U8-A ── 04 (pole, widok „48 / 64”) ┐
        05 (migracja 0003, iCloud) ┴ 07 ── 08 ── 09
U12 ── 05 (PencilKit: odcinek, PU-008) ┐
       04 (reguła prostowania) ────────┴ 07 ── 08 Swift
U13 ── 04 (reguła skali) ┐
       05 (skala PDFKit) ┴ 07 ── 08 Swift
U11 ── 1.1 (KO-264); przy powrocie: 01 (RD-21) → 06 (źródło) → 04 i 05 → 07 → 08 → 09
01 (ER, równolegle, nie blokuje 04 ani 08): U8-A, U12, U13 → kryteria BR przed zamknięciem 1.0.3 (ślad ZAK-09)
```

Jedna sesja 05 dla U7-B, U8-A, U12, U13; jedna sesja 04 dla U8-A, U12, U13 (U7-B tylko, gdy 05 zmieni formę z P-1103/P-1110). 08 zaczyna od PU-057 (bez 05 i 04), równolegle z 05. Sprawdzenie U7-B na urządzeniu można połączyć z buildem kandydata tylko wtedy, gdy wynik NIE nie zostawia w wydaniu nieużywanego kodu — inaczej osobny build (decyzja koordynatora, P-1182).

## Paczka dla roli 05 (architektura)

Projektować (wynik: ADR albo uzupełnienie ADR-0035…ADR-0037, z wektorami domeny):
- **U7-B (ZM-29) — forma po PB1.** Fakty: PB1 (run 46142988157, symulator iOS 26): `Text(timerInterval:)` przerysowuje się bez procesu aplikacji (TAK), wygląd po `staleDate` bez zmiany do 45 s po terminie (NIE); `ActivityState` nie był logowany; ekran blokady i widok rozwinięty nieobserwowane (`docs/architektura/eksperymenty/1-0-2/prototyp-b-wynik.md` na gałęzi PB1). Opcje do oceny: (a) sprawdzenie na urządzeniu właściciela (P2 z P-1099: build TestFlight z ukrytym przełącznikiem; kryterium TAK/NIE jak w `docs/architektura/1-0-2.md` § U7, plus log `ActivityState`); (b) forma bez `isStale`, na samym `Text(timerInterval:)`, który działa (np. licznik „od ostatniego +1” widoczny tylko przy włączonym przypominaczu — 04 odrzuciło B1 jako drugi zegar obok stopera, P-1103; 05 może zaproponować wariant, który go zastępuje); (c) 1.1. Rekomendacja 03: (a), a przy NIE — (b) tylko, jeśli 04 przyjmie formę; inaczej (c) (P-1182). Ten sam wynik rozstrzyga kartę zwiniętą po 2 h (ZM-27 (a), P-1110, P-1127).
- **U8-A (ZM-30) — cel liczby oczek.** Kolumna w migracji 0003 (OP-38: pola brak, `docs/architektura/1-0-2-stan.md:9`), w transakcji, test na kopii bazy 1.0.2 (zasada wspólna 10). Do rozstrzygnięcia: synchronizowana przez iCloud czy lokalna jak `krok` (ADR-0036 K1) — wymaganie: 1.0.2 na drugim urządzeniu nie gubi ani nie nadpisuje celu (ADR-0008 (4)); kopia i przywracanie zawierają cel (F-31, F-32). Wartość: liczba całkowita > 0 albo brak; tylko licznik typu „Oczka”.
- **U12 (ZM-33) — prostowanie kreski zakreślacza.** Czy PencilKit pozwala zastąpić kreskę zakreślacza odcinkiem po jej zakończeniu (palec i rysik) bez naruszenia zapisu rysunku, cofania ostatniej kreski i liczby zakreśleń (PU-008, `PolitykaZapisuRysunku`, KO-258)? Pen bez zmian. Wektory: kreska prawie pozioma, pionowa, ukośna, bardzo krótka (stuknięcie).
- **U13 (ZM-34) — skala przy pierwszym otwarciu.** Skala „do szerokości obszaru wzoru” zamiast „cała strona”, gdy wzór nie ma zapamiętanego powiększenia; zapamiętana strona i powiększenie bez zmian (BR-PRJ-011 S2, F-49). Do potwierdzenia: obszar wzoru na iPadzie poziomo z kolumną licznika 280 pt (design-spec 015) i w oknie kompaktowym (OG-16); czy reguła obejmuje iPhone poziomo (F-25) — rekomendacja 03: tak, jeśli to ta sama funkcja skali.
- **PU-057 (ZM-31)** — bez pracy 05, chyba że 08 wskaże zmianę toru konwersji (ADR-0011).

Nie projektować: nowej synchronizacji poza celem oczek, serwera ani push (koszt stały 0 zł), kolorów zakreślacza (ZM-35), położenia licznika (ZM-36), U11 (1.1, KO-264, P-1183).

## Paczka dla roli 04 (projekt)

Wspólne: wygląd tylko z systemu `docs/design/` („Dzianina”); ekran licznika spokojny (P-046); nic przed „Dziś” i nad „+1” (NFR-PIE-001 po ZM-18); teksty w kluczach i18n (ADR-0017), polski i angielski od 04, reszta języków u 09. Kryterium „gotowe” dla 04 przy każdym U: makieta albo tekst w `docs/design/` + przejście poznawcze (cztery pytania NN/g) na ścieżce pierwszego użycia podanej niżej, wynik do kolumny „Intuicyjność” przez bramkę `zmiany-zakresu`.

Projektować:
- **U8-A (F-04):** pole „ile oczek ma być” (nazwa: 04) w „Dodaj licznik” i w arkuszu „Ustawienia licznika” (P-1102), tylko przy typie „Oczka”; na liczniku „48 / 64”, przy równości znak zgodności, powyżej różnica — stan niesiony tekstem i kształtem, nie samym kolorem (SP-05); bez pola na liczniku, dopóki cel nie jest wpisany (P-046). Ścieżka: licznik „Oczka” → ••• → „Ustawienia licznika” → wpisz 64 → licznik 48 → czy „48 / 64” jest zrozumiałe bez wyjaśnienia; czy przy 64 widać zgodność.
- **U12 (F-56, F-28):** reguła prostowania (zawsze odcinek albo tylko kreska blisko poziomu/pionu; kąt przyciągania), zachowanie przy bardzo krótkiej kresce; Pen odręczny. Ścieżka: wzór → „Zakreślacz” → przeciągnij krzywo po wierszu → czy wynik to oczekiwany pas.
- **U13 (F-25):** reguła skali przy pierwszym otwarciu (iPad poziomo i pionowo, okno kompaktowe, iPhone poziomo); co widzi użytkownik, gdy strona nie mieści się w pionie. Ścieżka: iPad poziomo → wzór PDF pierwszy raz → czy schemat jest na całą szerokość i czy przewijanie w dół jest oczywiste.
- **U7-B (F-11):** tylko, gdy 05 zmieni formę z P-1103 (B2) i P-1110 (karta zwinięta); inaczej makiety bez zmian.

Nie projektować: nowej zakładki, ekranu ani kroku przed pierwszym +1; palety kolorów zakreślacza (ZM-35); wyboru położenia licznika ani pływającego okna (ZM-36); ustawienia „rzędy schematu co 2× +1” (U11: 1.1, KO-264); przełącznika „prosta / odręczna” ani gestu przytrzymania na końcu kreski (P-1184).

## Kryteria „gotowe” per usprawnienie (dla 07 i 08)

Każde U: nowy albo zmieniony PU w `docs/jakosc/przypadki-uzycia.md` i test przed kodem (P-835, zasada wspólna 22); bramka iOS zielona; punkt w teście F właściciela, jeśli klasa F.

### U7-B — przypominacz na ekranie blokady i karta zwinięta (ZM-29)
Gotowe: wynik sprawdzenia na urządzeniu zapisany w `docs/decyzje.md` (TAK/NIE z kryterium P-1099 i logiem `ActivityState`); przy TAK: nowy PU (klasa F) „po progu bez +1 karta pokazuje „Rząd n skończony?” i czas od ostatniego +1” i PU-348 rozszerzony o kartę zwiniętą po 2 h bez liczenia; test funkcji `staleDate` (SD) z progiem przypominacza w stanie v3; klucze `aktywnosc.podpowiedz_*` w 35 językach (09); brak elementu przed „Dziś” i nad „+1”; brak nowego uprawnienia. Przy NIE: wiersz ZM-29 „przesunięte na 1.1” i brak kodu `isStale` w wydaniu.

### U8-A — cel liczby oczek (ZM-30)
Gotowe: migracja 0003 w transakcji z testem na kopii bazy 1.0.2 (istniejące liczniki bez zmiany wartości, cel pusty); nowy PU (klasa B): wpisany cel 64 → licznik 48 pokazuje „48 / 64”, przy 64 znak zgodności, przy 66 różnica; licznik bez celu wygląda jak dziś; licznik typu „Rzędy” bez pola; kopia i przywracanie zachowują cel; zgodność z 1.0.2 przez iCloud według decyzji 05; klucze w 35 językach (09); punkt F (5 min).

### PU-057 — Word z wymuszonymi podziałami stron (ZM-31)
Gotowe: zapis 08 „czy treść ginie” z dowodem (zrzut albo tekst ostatniej strony pliku korpusu); scenariusz 119 krok 136 pokazuje „Word document · 3 pages” w przebiegu bramki; ostatnia strona ma treść (PU-057 bez zmiany oczekiwanego wyniku); test automatyczny na warstwie wskazanej przez 08 albo wyjątek nazwany z powodem (P-906, P-972); punkt F: trzy pliki Word korpusu (3 min).

### U11 — znacznik co 2× +1 (ZM-32)
Decyzja: 1.1 (KO-264, P-1183). Przy powrocie: RD-21 z nowym wariantem i wektorami (01), źródło konwencji schematu z samymi rzędami prawej strony szczebla 1–3 (06), ustawienie wzoru (04, przejście z wynikiem pozytywnym), migracja stanu znacznika (05, zasada wspólna 10), PU (B) „co 2× +1 znacznik o 1 rząd; −1 cofa zgodnie”, akcje VoiceOver; bez tego U11 nie wchodzi.

### U12 — prosta kreska zakreślacza (ZM-33)
Gotowe: nowy PU (klasa B, jeśli 05 wskaże testowalną funkcję geometrii; inaczej A na symulatorze): krzywa kreska zakreślacza po puszczeniu jest odcinkiem według reguły 04; Pen odręczny; PU-008 bez zmiany wyniku (dwie kreski → cofnij → nowa → restart → 2 zakreślenia); istniejące zakreślenia bez zmian po aktualizacji; punkt F palcem na iPhonie i iPadzie (3 min); rysik — ryzyko szczątkowe nazwane (właściciel nie ma Pencil, P-226).

### U13 — pełna szerokość na iPadzie (ZM-34)
Gotowe: nowy PU (klasa B albo A na symulatorze iPad): wzór bez zapamiętanego powiększenia otwiera się dopasowany do szerokości obszaru wzoru; po powiększeniu palcami i ponownym otwarciu — zapamiętane powiększenie (BR-PRJ-011 S2 bez zmian); okno kompaktowe bez obciętych elementów (BR-WZR-005, NFR-UKL-001); punkt F na iPadzie poziomo (3 min).

## Lista 1.1 (bez projektu w 1.0.3)

| Pozycja | Zapis | Powrót |
|---|---|---|
| U11 znacznik co 2× +1 (sygnał 22) | ZM-32, P-1183, KO-264 | ≥ 3 prośby albo R z recenzji + źródło konwencji szczebla 1–3; najpierw przejście 04 na makiecie |
| Kolory zakreślacza (sygnał 25) | ZM-35 | ≥ 3 prośby albo projekt paska narzędzi 1.1 |
| Położenie licznika poziomo / pływające okno (sygnał 27) | ZM-36 | ≥ 3 prośby albo test F U13 pokaże, że pełna szerokość nie wystarcza |
| U9-A zamiana włóczki | P-1094 (KO-234) | 1.1 razem z F-39 i F-42 (jeden przegląd 06) |
| W1 wzór z tekstu | P-1104 (KO-234) | ≥ 3 niezależne prośby |
| U7-B, PU-057, U12 przy bezpieczniku | P-1185 | według bezpiecznika |

## Skutki dla innych ról

- **01 (ER, numery nada 01; równolegle):** U8-A — BR celu liczby oczek (hipoteza z `docs/brd/research-1-0-2.md`, S-46); BR-WZR-008 i BR-WZR-004 — prostowanie kreski zakreślacza (U12); BR-WZR-005 — skala przy pierwszym otwarciu na iPadzie (U13).
- **02:** bez zmian modelu V4; U8-A, U12, U13 bez wpływu na limit dni (nie zapisują pracy przy robótce).
- **06:** U8-A bez reguły dziedzinowej (porównanie dwóch liczb użytkownika); U11 (1.1) — źródło konwencji schematu przy powrocie.
- **07:** PU i testy przed kodem dla każdego U (lista wyżej); test regresji PU-008 przy U12; niestabilność bramki e2e (WG-39) przed buildem 1.0.3.
- **09:** teksty U7-B (`aktywnosc.podpowiedz_*`, przy TAK), U8-A, U13 (jeśli 04 doda tekst) w 35 językach.
- **10:** jeden build 1.0.3 i jeden test F; notatka wydania; ewentualny osobny build sprawdzenia U7-B (P-1182).
- **11:** po wydaniu odpowiedź w wątku dla osoby z sygnałów 22–27 (U12, U13; U11, 25, 27 na liście 1.1) — decyzja 11.

## Test F właściciela na buildzie 1.0.3 (lista zawężona)

Tylko to, co zmienia 1.0.3 (`docs/fakty-wlasciciela.md`: testuje tylko zmiany od ostatniego testu): U8-A (cel 64 na liczniku oczek, „48 / 64”, zgodność przy 64), PU-057 (trzy pliki Word korpusu: liczba stron i ostatnia strona), U12 (krzywa kreska zakreślacza palcem → odcinek; iPhone i iPad), U13 (iPad poziomo: nowy wzór na całą szerokość; zapamiętane powiększenie), U7-B jeśli wchodzi (próg 5 min, zablokuj, odczekaj: karta „Rząd n skończony?”; karta zwinięta po 2 h — punkt z odczekaniem). [OCENA] 20–30 min (+ odczekanie U7-B).

## Kontrola

- `zakres-oczko.mjs docs/scope-contract.md --brd docs/brd --apetyt 45` (skrypt Oczka w warsztacie `03-zakres/2026-10-22-build/`): przed ZK2 kod 0 (0 błędów, 4 uwagi); po ZK2 kod 0 (0 błędów, 4 uwagi; wynik poza rankingiem bez różnic).
- Kontrola macierzy U → ZM → F → „Gotowe” i lista 1.1 (skrypt roli w scratchpadzie sesji, wynik w `docs/zakres-1-0-3-stan.md`): przed kod 1 (8 błędów: brak wierszy ZM-29…ZM-36), po kod 0; mutant (usunięte ZM-33 z wiersza F-56) kod 1.
- Skrypt biblioteki `zakres.mjs` (moduł `ciecie`, prompts @af4c0a8): kod 1 przed i po — wyjątek nazwany P-049 (5), jak w ZK1 (kontrakt Oczka zapisuje decyzje jako P-nnn, które przyjmuje tylko `zakres-oczko.mjs`).
