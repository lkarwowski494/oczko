# IM2 — raport 08 build 1.0.3: U12 prosta kreska zakreślacza (ZM-33) · 2026-11-30

Polecenie: `docs/koordynacja/polecenia/IM2.md` (gałąź `koordynacja`, KO-270). Prompt: `prompts` @af4c0a8, `assemble.mjs 08-programista --tryb build --zadania ZM-33`.
Gałąź `claude/im2-u12-2026-11-30` od c466cd37. Decyzje: P-1214, P-1215 (P-1216, P-1217 wolne).

## Zmienione pliki
- Pakiet `modules/oczko-wzor/Pakiet`: `Sources/OczkoWzorLogika/ProstowanieKreski.swift` (prototyp 05 bez zmian, `cmp` identyczny), `PolitykaKreski.swift` (KR), `StaleWzoru+Prostowanie.swift`, `StaleWzoru.swift` + `stale.json` (generator); `Tests/OczkoWzorLogikaTests/{ProstowanieKreskiTests,PolitykaKreskiTests}.swift` (przeniesione `git mv` z `tests/akceptacja/swift`), `LogikaTests.swift` (StaleTests: 6 asercji stałych prostowania).
- Konfiguracja: `src/konfiguracja.ts` (`PROSTOWANIE_*`, 5 stałych z ID decyzji), `scripts/natywne/generuj-stale.mjs`, kopia `targets/share/Wspolne/StaleWzoru.swift` (`kopiuj-zrodla.mjs`).
- Widok natywny: `modules/oczko-wzor/ios/WidokWzoru.swift` (delegat płótna wg ADR-0040, `prostaKreska`, `czekaNaPodmiane`, `onKreska`), `OczkoWzorModule.swift` (zdarzenie `onKreska`), `modules/oczko-wzor/index.ts` (typ).
- JS (tylko build E2E): `src/kompozycja/e2e/ostatnia-kreska-stan.tsx`, `panele.tsx`, `src/ekrany/WzorWidokNatywny.tsx` (stan panelu).
- Testy i E2E: `tests/ekrany/wzor-panel-ostatniej-kreski-u12.test.tsx` (nowy, 3), `tests/adaptery/zm33-zm34-swift.test.ts` (przeniesiony z `tests/akceptacja/kontrole`, 7), `e2e/scenariusze/127-pu-372-zakreslacz-prosty-pas.yaml` (szkielet TQ2), `config.yaml`, `e2e/czesci.json` (waga 130 jak scen. 100), `e2e/README.md` (testID), `tests/jakosc/e2e-noc-2026-11-02.test.ts` (+127 bez pomiaru).
- Dokumenty: `docs/jakosc/przypadki-uzycia.md` (PU-Z17 → PU-372, PU-008 i PU-364 z odwołaniem, „Oczekujące 1.0.3” pusta, podsumowanie 372), `docs/jakosc/e3/akceptacja-wynik.md`, `docs/jakosc/e4/tabela-08.md`, `docs/decyzje.md` (P-1214, P-1215), `docs/wydanie/test-fizyczny.html` (generator), `tests/wydanie/widok-wzoru-podmiana-u12.test.ts` (nowy, 3), `tests/wydanie/widok-wzoru-rozjazd-cofniecie-za1.test.ts` (kształt po ADR-0040), `docs/programista/im2-atrapa/` (dowód bez Xcode).

## Testy przed → po
| Zestaw | Przed | Po |
|---|---|---|
| `swift test` pakietu (Swift 6.0.3, Linux) | 41/41 (c466cd37) | 45/45 |
| TQ2 U12 + KR (Swift, 4 testy) | zaślepka sygnatur: 27 porażek na asercjach — „("zmiana") is not equal to ("prostujIDopisz") - KR-01”, „U12-W1: bezZmian(…zaMaloPunktow) ≠ odcinek”, „U12-W4 ("zaMaloPunktow") ≠ ("krotka")”, „brak odcinka” (idempotencja) | 4/4 |
| StaleTests (`prostowanie == Parametry.domyslne`) | mutant (drogaMaks ← kąt): „Parametry(… drogaMaks: 10.0 …) is not equal to (… drogaMaks: 1.3 …)” | zielony |
| Panel `e2e-wzor-ostatnia-kreska` (3, dopisany) | 2 czerwone przed podpięciem `onKreska` w trasie (`waitFor(onKreska defined)`); opis panelu zielony od razu (funkcja napisana razem z panelem) | 3/3 |
| Kontrola `zm33-zm34-swift` | w `tests/akceptacja`: czerwona (U12 brak typów) | `tests/adaptery`: 7/7 |
| `npm run test:akceptacja` | 1 plik (kontrola zm33-zm34) | 0 oczekujących, błędów 0 |
| Symulacja delegata na atrapie (poza bramką) | — | 8/8; mutanty „bez echa” (3 błędy) i „dane z płótna” (1) zabite |
| Podmiana płótna przy kresce niezatwierdzonej (P-1215, z przeglądu) | statyczny `widok-wzoru-podmiana-u12` 3 czerwone; symulacja „kreska B” 2 błędy (płótno nadpisane, B ginie) | 3/3; symulacja 10/10 |
| verify | 790 zestawów / 8719 testów, kod 0 (IM1, c466cd37) | 793 / 8733, kod 0 (dff29c22, hak pre-push); przebieg na 342d178f kod 1 (2 zestawy — niżej) |

Zmiany istniejących testów (bez osłabienia): `widok-wzoru-rozjazd-cofniecie-za1` (statyczny, czyta źródło Swift) — warunek rozjazdu przeniesiony do `PolitykaKreski` (sprawdzany tam i w wywołaniu `akcja(…)`), `switch` zamiast `if/else`, nagłówek `naprawPlotna` z nowym parametrem; asercje kolejności zachowania bez zmian (dff29c22; na 342d178f był czerwony — przeoczony przed commitem, wykrył go verify). Kontrola `zm33-zm34-swift` — szkice zniknęły (`git mv`), więc „te same funkcje co szkic” porównuje z listą nazw ze szkiców TQ2 (f7e689fa) zapisaną w teście, a kontrola wejścia „4 pliki szkiców” sprawdza stan końcowy (4 pliki w pakiecie, 0 szkiców); doszła asercja „ProstowanieKreski = prototyp bajt w bajt”. `e2e-noc-2026-11-02` (+127 bez pomiaru, jak 125/126). `LogikaTests` — tylko dopisane asercje.

## Ścieżka wrażliwa (zapis rysunku)
Przegląd niezależnego subagenta (diff c466cd37..342d178f, ADR-0040, KR, PU-008/KO-258, zasady 10–14): **1 zgłoszenie P1 (brzegowe, możliwe P0)** — `naprawPlotna` z gałęzi U12 i z końca narzędzia przypisywała płótnu dane bez strażnika liczby kresek, więc zakończona, niezatwierdzona kreska B mogła zginąć. **Naprawione testem** (P-1215, b4e322d1): test statyczny i scenariusz symulacji czerwone przed poprawką, zielone po. Poza tym recenzent potwierdził: `swift test` 45/45, KR zgodne, prototyp bez zmian, Pen/gumka/cofnięcie/wczytanie jak dotąd, jeden wpis historii, zapis KO-258 bez zmian, liczba zakreśleń bez zmian, przeniesiona kontrola nie jest słabsza, brak sekretów.

## Czego nie zrobiono
- Kompilacja `WidokWzoru.swift`/`OczkoWzorModule.swift` dla iOS — Linux bez Xcode: `swiftc -parse` oraz sprawdzenie typów fragmentu delegata na atrapie API PencilKit/CoreGraphics (sygnatury z dokumentacji Apple, odczyt 2026-11-30: `PKStroke.init(ink:path:transform:mask:)`, `renderBounds`, `PKStrokePath.init(controlPoints:creationDate:)` i `RandomAccessCollection`, `PKStrokePoint.init(location:timeOffset:size:opacity:force:azimuth:altitude:)` — wszystkie iOS 14). Pierwsza kompilacja na `macos-26`.
- Zrzuty — zmiana bez nowego elementu interfejsu (reguła 04 pkt 8); kształt pasa pokaże scen. 127 (`pu-z17-pas-poziomy` → zrzut w przebiegu iOS) i F (PU-364).
- Test adaptera Pen (U12-W9) na prawdziwym PencilKit — w symulacji na atrapie i w KR-02; na urządzeniu PU-364 (F).

## Zgłoszenia
- 07: scen. 127 — panel ma format `kierunek=… wysokosc=…` (P-1205 pozwala; asercje szkieletu `.*kierunek=poziomo.*` bez zmian); proponowana dodatkowa asercja po pierwszym przebiegu: `wysokosc=` ≈ 18 (pas poziomy). Scen. 100 (PU-008) biegnie teraz z prostowaniem (przeciągnięcia poziome → odcinki) — oczekiwany wynik bez zmian.
- 05: ryzyko brzegowe z ADR-0040 (gumka w tym samym obiegu pętli) bez zmian; dodatkowo w kodzie: koniec wyświetlania strony przed podmianą nie nadpisuje odcinka w danych krzywą kreską (P-1214 (2)).
- 04: bez uwag (bez nowych tekstów i elementów).

## Ryzyka do sprawdzenia na urządzeniu
Mignięcie krzywej kreski przez jeden obieg pętli (ADR-0040, [OCENA]); `renderGroupID` zakreślacza (PencilKit łączy „mokre” kreski markera) — nowa kreska bez grupy może się minimalnie inaczej nakładać z poprzednią; progi 2 g / 1 g / 1,3 / 10° (PU-364); rysik bez testu F (P-226); scen. 100 i 127 na symulatorze.
