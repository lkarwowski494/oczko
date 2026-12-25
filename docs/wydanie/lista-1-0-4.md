# Lista kroków właściciela do wydania 1.0.4 (rola 10 · WY7 · KO-289 · 2026-12-14; aktualizacja WY8 · KO-294 · 2026-12-16: build 1302 zrobiony; aktualizacja WY9 · KO-297…KO-300 · 2026-12-20: nowy kandydat 1311 z poprawką ekranu blokady; aktualizacja WY12 · KO-333 · 2026-12-24: nowy kandydat 1371, bez +1 przy zablokowanym telefonie)

## Stan 2026-12-24 (WY12, KO-333, P-1327…P-1331) — obowiązuje; starsze stany i §1–§7 niżej to historia tam, gdzie mówią inaczej

**Decyzja właściciela (24.12, KO-333, „A”):** 1.0.4 wychodzi bez +1 przy zablokowanym telefonie. iOS prosi o Face ID przed przyciskami Live Activity (ADR-0042 F1). Wątek AlarmKit trwa osobno (ADR-0044) i nie wstrzymuje wydania.

**Co nowego względem 1.0.3 w sklepie** (dowód: `docs/wydanie/1-0-4-roznica-1371.md`, baza `v1.0.3-b1281`):
1. druga chwila prośby o ocenę (IM4);
2. liczby od 100 mieszczą się w Live Activity (IM6, ADR-0043 L2);
3. zdjęcia przekodowuje własny moduł z priorytetem użytkownika, więc zapis nie czeka w tle (IM8, ADR-0045);
4. linia `authenticationPolicy` w `Stuknij.swift` — bez skutku, zostaje (P-1293).

**Kandydat:** kod `1f074cd6` (Jakość · iOS 51035071671 `success`) + dokumenty WY12. Build **1371** = `testflight.yml` run 37 podejście 1; ostatni przebieg to run 36 (odczyt 24.12). Protokół: `docs/jakosc/test-fizyczny/1371.md`, 4 punkty, ok. 13 min.

**Kolejne kroki:**

| # | Kto | Krok | Zgoda W |
|---|---|---|---|
| 1 | W | **[ZROBIONE 25.12, właściciel: „Potwierdzam pomijam 1311”] Blokada buildu (P-1329):** słowa o 70 pozycjach protokołu 1311 bez odpowiedzi. Kontrola 3 czyta `1311.md`, bo `v1.0.4-b1311` to najwyższy tag. Propozycja pytania: „Potwierdzasz: »1311 zastąpiony buildem 1371 — pozostałe pozycje 1311 pomijam«?” | słowa W |
| 2 | K | **[ZROBIONE 25.12]** Wpisać te słowa dosłownie do `1311.md` jako `pominięte: …`, commit. **Przed krokiem 3**, bo każdy commit zmienia SHA i wymaga nowej zielonej bramki | — |
| 3 | K | Ustawić `claude/wydanie-1-0-4` (dziś 129510c1, szybkie przewinięcie) na SHA kandydata i uruchomić „Jakość · iOS” (`jakosc-ios.yml`, `workflow_dispatch`). Push samych dokumentów jej nie uruchamia (filtr ścieżek) | — |
| 4 | K | Zielono → `testflight.yml` z `ref=claude/wydanie-1-0-4`, `bez_wysylki=false`, `pomin_bramke_e2e=false`, `powod` puste. Tuż przed: ostatni `run_number` nadal 36 | — |
| 5 | W | Approve środowiska `release` dla runu 37 | **tak** |
| 6 | W | Instalacja 1371 i test: 4 punkty z `1371.md`, plus decyzja o pozostałych 68 pozycjach | — |
| 7 | K | Wpisać słowa właściciela do `1371.md`; `recenzja 1371` kod 0 | — |
| 8 | W | App Store Connect: wersja 1.0.4, notatka z `notatka-recenzja-1-0-4.txt`, **build 1371** (nie 1362: sonda ma tę samą wersję 1.0.4) — §5 kroki 6, 8–12 | — |
| 9 | K, W | „What’s New” przez `asc-metadane` (`podglad`, potem `zapis`) — §5 krok 7 | **tak** (zapis) |
| 10 | W | Zgoda na wysyłkę do recenzji i „Submit for Review” — §5 kroki 14–15 | **tak** |
| 11 | W | Po wydaniu: wygasić w TestFlight 1302, 1311 i 1362 (1362 dopiero po zamknięciu wątku sondy) | — |

**„What’s New”: wariant B** (jeden punkt o prośbie o ocenę), bez zmian w 33 lokalizacjach. B2 odrzucony (P-1327). **Notatka dla App Review:** akapit o liczeniu bez odblokowania usunięty, dopisane poprawki 2 i 3 oraz zdanie, że na zablokowanym telefonie iOS prosi o Face ID albo kod.

**Tag `v1.0.4-b1311`:** nie przeszkadza w nadaniu numeru ani w nowym tagu (`v1.0.4-b1371`), ale to przez niego kontrola 3 czyta `1311.md`. Nie usuwać go (ślad buildu).

## Historia (WY7–WY9)

**Po co 1.0.4.** Jedna zmiana: **drugi moment prośby o ocenę** (OP-33, BR-DAN-012/S4–S16; projekt `docs/design/1-0-4.md`, decyzje P-1246, P-1250…P-1267): po co najmniej 3 różnych dniach z robótką (dziś włącznie) i 4 s spokojnego oglądania „Projektów” albo „Historii” po przełączeniu zakładki palcem aplikacja prosi **system** o jego standardowe okno oceny — nigdy w trakcie liczenia, przy płatnościach, w stanach pustych/błędu i przy otwartym arkuszu, menu lub oknie; najwyżej raz na wersję i 14 dni (wspólny limit z kartą ukończenia). Brak własnego okna, napisu i nagrody (App Review 5.6.1). Poza tym bez zmian: **brak migracji bazy, brak zmian w zegarku, widżecie, ekranie blokady, wzorach, liczniku** (`git diff v1.0.3-b1281..ee1ddd13` poza `docs/` i `tests/` = 10 plików tej jednej zmiany). Ta sesja zmieniła tylko pola wersji (1.0.3 → 1.0.4) i dokumenty wydania; dowód: `docs/wydanie/1-0-4-roznica.md` (skrypt `scripts/wydanie/roznica-wersji.mjs`, baza `ee1ddd13`).

**Stan tej sesji:** niczego nie wysłano do App Store Connect (ASC), żadnego workflowu nie uruchomiono (ani `testflight.yml`, ani „Jakość · iOS”), brak tagów, `main` i `claude/wydanie-1-0-3` nietknięte. Każdy krok „zgoda: tak” = osobne, wyraźne słowa właściciela na to jedno działanie (zasada roli 10 nr 2; zapis w `dziennik.md` robi koordynator).

**Stan 2026-12-16 (WY8, KO-294, P-1273…P-1276):** build 1.0.4 **zrobiony: numer 1302** (nie 1301 — §2), `testflight.yml` run 30 attempt 2 (run 49568914156), `success` 16.12 17:49 UTC, tag `v1.0.4-b1302` → `38033803` (`git ls-remote`, koordynator 16.12). 1.0.3 (1281) jest **wydana** (akceptacja Apple 14.12 ok. 18:50 UTC, wydanie automatyczne; właściciel 14.12 ok. 19:05 UTC: „pobralem 1.0.3 - dziala, dane nie przepadly”). Kroki 1–3 poniżej są wykonane (stan w tabeli); **zostają kroki od 4** (test F 1302 — wyniki puste; potem ASC). Ta sesja niczego nie wysłała, nie uruchomiła workflowu ani nie dotykała ASC.

**Stan 2026-12-20 (WY9, KO-297…KO-300, P-1289…P-1292) — nowy kandydat: build 1311 (jeszcze nie powstał).** Do 1.0.4 doszła druga zmiana: **poprawka ekranu blokady IM5** (ADR-0042 A: `authenticationPolicy = .alwaysAllowed` w `OczkoStuknij`; zgłoszenie z 20.12: +1 z Live Activity na zablokowanym iPhonie wymagało Face ID). Kod kandydata: **`812e3425`**; względem buildu 1302 (`38033803`) kod aplikacji różni się **jednym plikiem i jedną linią** (`targets/widget/_shared/Stuknij.swift`, +1; dowód `docs/wydanie/1-0-4-roznica-1311.md`, `node scripts/wydanie/roznica-wersji.mjs --kod-od 38033803 --oczekiwane targets/widget/_shared/Stuknij.swift`, kod 0). **Build 1302 przestaje być kandydatem** (bez poprawki; w TestFlight zostaje do wygaszenia, krok 5; jego protokół `1302.md` zostaje jako historia, wyniki puste). Następny numer: `testflight.yml` run 31 attempt 1 → **1311** (fakt koordynatora; bez przebiegu (a), jak przy 1302); protokół **`docs/jakosc/test-fizyczny/1311.md`**, linia `Przegląd: build 1311 @ 812e3425` w katalogu PU. Właściciel (zakres = zmiany od jego ostatniego testu, build 1281): **2 punkty, ok. 8 min** — (1) PU-126 K4 (zablokuj → zasłoń kamerę TrueDepth → +1 ×3, −1 ×1; stan „przed” z jego pomiaru bazowego 20.12 na 1.0.3 ze sklepu: „jak zasłonie kamerę i Face ID nie działa to nie da się stuknąć +1”), (2) PU-373 krok 1. **Ta sesja niczego nie wysłała, nie uruchomiła workflowu, nie założyła tagu i nie dotykała ASC.** Kroki poniżej są dopasowane do 1311 (nazwy buildu 1302 zostają tylko jako historia).

**[ROZSTRZYGNIĘTE 20.12 ok. 16:27 UTC, KO-302: opcja (a); właściciel: „Potwierdzam pomijam 1302” — wpisane w `1302.md`, kontrola 3 zielona, dowód `wy9-bramka.txt`.] Przeszkoda przed dispatchem 1311 (P-1291, sprawdzone lokalnie 20.12, `docs/wydanie/wy9-bramka.txt`):** kontrola 3 bramki (`bramka-przypadki`) czyta protokół **najwyższego tagu `v*-b*` = `v1.0.4-b1302`**, czyli `1302.md` z 71 pustymi wynikami → **czerwona**, a jedyny dozwolony wyjątek w skrypcie to 1171 (P-838). Opcje: **(a, rekomendacja 10)** właściciel mówi słowami, co z 1302 (np. „1302 zastąpiony przez 1311 — pomijam”), koordynator wpisuje to dosłownie jako `pominięte: …` w 71 wierszach `1302.md` (bez zmiany kodu; uczciwe, bo 1302 nigdy nie był testowany ani wysłany do recenzji; koszt: jedno zdanie właściciela); **(b)** wyjątek dla 1302 w `docs/jakosc/test-fizyczny/wyjatki.json` — wymaga zmiany `kontrolaWyjatkow` i testów (skrypt roli 07, nie 10; osłabia regułę „tylko 1171”). Bez (a) albo (b) `testflight.yml` zatrzyma się na kontroli 3 — dispatch nie ruszy.

**Gdzie szukano w Treningu (P-315):** repo `lkarwowski494/trening` poza zakresem tej sesji (dostęp tylko do `oczko` i `prompts`) — nie odczytane; analogie z `lista-1-0-3.md`, `lista-1-0-2.md` tego repo. Fakty o właścicielu: `docs/fakty-wlasciciela.md`.

## 1. Kolejność względem 1.0.3 (nazwane ryzyko, P-1272)

[Stan z 14.12 (WY7); **zaktualizowany 16.12: 1.0.3 jest wydana, więc blokada z tego paragrafu nie obowiązuje — kroki ASC (6–16) są odblokowane po kroku 4; czy ASC pozwolił założyć 1.0.4 w trakcie recenzji, nie ustalono, bo wersja 1.0.4 nie została założona]** 1.0.3 (1281) była w App Review od 14.12 ok. 12:42, wydanie automatyczne po akceptacji. **Wersji 1.0.4 w ASC nie założysz i nie zapiszesz jej metadanych, dopóki 1.0.3 jest w recenzji** (`scripts/asc/metadane.mjs` pisze tylko do wersji w stanie edytowalnym; czy ASC pozwala założyć 1.0.4 w trakcie recenzji 1.0.3 — `[DO USTALENIA]`, sprawdzasz w kroku 6). Dlatego: kroki 1–5 (reguła gałęzi, build, test F) można wykonać **już teraz**, kroki 6–16 (ASC) dopiero po akceptacji 1.0.3. Numer buildu 1301 > 1281, wersja 1.0.4 > 1.0.3 — Apple nie powinno odrzucić wgrania `.ipa` w trakcie recenzji 1.0.3 `[DO USTALENIA]`.

## 2. Tożsamość buildu i numer protokołu F (KO-249, P-1151, ADR-0014 D3a, P-1269)

Numer = `run_number × 10 + run_attempt + PRZESUNIECIE` (`scripts/wydanie/testflight.mjs:21`; `PRZESUNIECIE` = zmienna repo, domyślnie 1000; zgodne z faktem: run 28 attempt 1 → 1281 = tag `v1.0.3-b1281`). **Odczyt Actions API `testflight.yml` 2026-12-14:** ostatni przebieg **run 28** (d7fa1e1f, 06:37 UTC, success), więc następny dispatch = run 29.

| Przebieg | Run | Numer | Uwagi (stan 2026-12-16) |
|---|---|---|---|
| (a) bez wysyłki | 29 | 1291 | **nie powstał:** run 29 odrzuciła reguła środowiska `release` (KO-292); numeru 1291 nie ma |
| (b) z wysyłką, attempt 1 | 30 | 1301 | **nie powstał:** run 30 attempt 1 bez maszyny macOS (KO-293); numeru 1301 nie ma |
| **(b) z wysyłką, attempt 2** | 30 | **1302** | **zrobiony, ale już NIE kandydat (WY9):** run 49568914156, `success` 16.12 17:49 UTC, TestFlight, tag `v1.0.4-b1302` → `38033803`; protokół `docs/jakosc/test-fizyczny/1302.md` (przemianowany z 1301 po buildzie, wyjątek KO-293) zostaje jako historia |
| **(b′) z wysyłką, bez (a)** | 31 | **1311** | **plan (WY9, KO-300): build jeszcze nie powstał.** Kandydat `812e3425` (+ dokumenty WY9); numer = 31 × 10 + 1 + 1000 = 1311, jeśli przed przebiegiem nie będzie innego dispatchu ani ponowienia; protokół `1311.md`; po buildzie tag `v1.0.4-b1311` |

**Wyjątek KO-293 (nazwany):** numer protokołu wynika z przebiegu, a plan z WY7 (run 30 attempt 1 = 1301) nie wytrzymał ponowienia (wzór `run_number × 10 + run_attempt + 1000`: 30 × 10 + 2 + 1000 = 1302). Protokół przemianowano `git mv 1302.md 1302.md` **po** buildzie; kod buildu = `38033803` (reguła z WY7: zmiana numeru = `git mv` protokołu + poprawka linii `Przegląd`; SHA buildu się nie zmienia — `38033803`). Wyniki w protokole puste do słów właściciela.

**Ryzyko (jak P-1151):** każdy dodatkowy dispatch `testflight.yml` albo ponowienie (b) zmienia numer; wtedy `git mv` protokołu, linia `Przegląd` w katalogu PU i **nowy zielony „Jakość · iOS” na nowym SHA** (KO-262). Zasada operacyjna na przyszłość: tuż przed (b) K odczytuje `run_number` i `run_attempt` ostatniego przebiegu; numer protokołu = (ostatni run + 1) × 10 + 1001, a po każdym ponowieniu +1 — i **protokół przemianuj dopiero po zielonym przebiegu**, na numer z tagu.

| Pole | Wartość | Dowód |
|---|---|---|
| Wersja | `1.0.4` (`app.json`, `package.json`, `package-lock.json` × 2; zegarek i widżet dziedziczą wersję — `kontrola-ipa.sh`) | `1-0-4-roznica.md`, `tests/jakosc/wersja-wydania.test.ts` |
| Kod | `812e3425` (kod 1.0.4 po IM4 i IM5 = `ee1ddd13` + 1 linia w `Stuknij.swift`); commity WY9 zmieniają SHA bez zmiany kodu. Build 1302 (historia): z `38033803` | `1-0-4-roznica-1311.md` (kod względem 38033803), `1-0-4-roznica.md` (WY7, względem ee1ddd13) |
| Tag po wysyłce | 1311: `v1.0.4-b1311` (powstanie po wysyłce; wskaże commit buildu). 1302 (historia): `v1.0.4-b1302` → `38033803` | `git ls-remote origin refs/tags/v1.0.4-b1302` (20.12: 38033803) |

## 3. Warunki wstępne (po stronie koordynatora — nie kroki właściciela)

| # | Warunek | Dowód / sposób | Stan |
|---|---|---|---|
| W1 | Różnica względem `ee1ddd13` = tylko pola wersji i dokumenty | `node scripts/wydanie/roznica-wersji.mjs` kod 0 | w `1-0-4-roznica.md` |
| W2 | Zielony „Jakość · iOS” na **dokładnie tym SHA co build** (KO-262: gałąź wydania na SHA z zieloną bramką) | K: `workflow_dispatch` `jakosc-ios.yml` na gałęzi wydania (nazwa: `claude/wydanie-1-0-4`, utworzona przez K na zielonym SHA, precedens `claude/wydanie-1-0-3`); `node scripts/wydanie/testflight.mjs bramka lkarwowski494/oczko <SHA>`. **Stan 2026-12-14:** run 49318969871 na integracji `ee1ddd13` = `failure` (maszyna: „not acquired by Runner”, wg koordynatora) — **do powtórzenia przez K** (jedno ponowienie ręczne, potem diagnoza; maszyn macOS zwykle brak 14:00–23:00 UTC). Każdy nowy commit = powtórka | **do zrobienia (K)** |
| W3 | Gałąź wydania dopuszczona w środowisku `release` | krok właściciela 1 (API 403 dla agenta) | `[DO USTALENIA]` |
| W4 | **Kontrola 3 bramki dla (a) i (b) czyta protokół 1281** (najwyższy tag `v1.0.3-b1281`) — zielona | `recenzja 1281` kod **0**; `POMIN=true … bramka` kontrole 2–3 kod **0** (`docs/wydanie/wy7-bramka.txt`, 2026-12-14, tagi pobrane); kontrola 1 działa tylko w CI | **ZIELONE** (kontrola 1 w CI) |
| W5 | Protokół F **kandydata** (`1311.md`) w commicie kandydata, wyniki puste do słów właściciela | `docs/jakosc/test-fizyczny/1311.md` (71 wierszy F, 2 punkty dla właściciela); `recenzja 1311` kod 1 do testu — **oczekiwane** (`wy9-bramka.txt`) | w gałęzi; czeka na test |
| W6 | Linia `Przegląd: build 1311 @ 812e3425` w katalogu PU (obok linii 1302 jako historii) | `docs/jakosc/przypadki-uzycia.md`; `bramka-przypadki-uzycia.mjs katalog` kod 0 (`wy9-bramka.txt`) | w gałęzi |
| W7 | Numer w protokole = numer z kolejności przebiegów (§2) | odczyt `run_number` tuż przed (b′): ma być 31 (ostatni = run 30, fakt koordynatora 20.12) | K |
| W8 | **Kontrola 3 bramki dla 1311 czyta protokół 1302 (puste wyniki) → czerwona** (P-1291) | `POMIN=true node scripts/jakosc/bramka-przypadki-uzycia.mjs bramka` kod 1 (`wy9-bramka.txt`); rozstrzygnięcie: opcja (a) albo (b) w „Stanie 2026-12-20” | **ZIELONE od 20.12 ok. 16:27 UTC (KO-302):** właściciel „Potwierdzam pomijam 1302” → 71 wierszy `1302.md` = `pominięte`; `recenzja 1302` i `bramka` (POMIN=true) kod 0 (`wy9-bramka.txt`) |
| W9 | „Jakość · iOS” zielony na **dokładnie** SHA buildu 1311 (w tym kompilacja Swifta `Stuknij.swift`, której Linux nie sprawdził — P-1286) | K: dispatch `jakosc-ios.yml` na gałęzi wydania; `testflight.mjs bramka` | **do zrobienia (K)** |

### Wejścia `testflight.yml` (dispatch REST z `ref`, P-319; niczego nie uruchomiłem)

Wspólne: `ref` = gałąź wydania, SHA = HEAD po W2 (żaden commit po przebiegu „Jakość · iOS”); `pomin_bramke_e2e` **nie** używać; awaria maszyny macOS → jedno ponowienie ręczne, potem diagnoza (CLAUDE.md) — ponowienie zmienia numer (§2).
- **(a)** `bez_wysylki=true`, `pomin_bramke_e2e=false`, `powod=''` → run 29 → 1291. Zgoda W: tak (zatwierdzenie `release`). **Stan 16.12: nie powstał (KO-292).**
- **(b)** `bez_wysylki=false`, `pomin_bramke_e2e=false` → TestFlight, tag `v1.0.4-b<N>`; run 30 → 1301 (plan WY7). **Stan 16.12: attempt 1 bez maszyny (KO-293); attempt 2 = 1302, success.**
- **(b′) 1311 (WY9):** to samo co (b), bez (a): `bez_wysylki=false`, `pomin_bramke_e2e=false` → run 31 → 1311, tag `v1.0.4-b1311`. Przed dispatchem: W8 i W9.
- Obie zaczynają od zadań `bramka` (zielony „Jakość · iOS” na dokładnie `GITHUB_SHA`) i `bramka-przypadki` (zestaw PU, katalog, **protokół poprzedniego buildu = 1281**, W4).

## 4. „What’s New” 1.0.4 i notatka dla App Review (P-1271)

**Opcje (decyzja koordynatora wg P-087, do weta; zamiana opcji = podmiana jednej linii w 33 lokalizacjach i testu):**

| Opcja | Treść | Plus | Minus |
|---|---|---|---|
| A | „Poprawki i usprawnienia” / „drobne usprawnienia” | najkrócej, bez zwracania uwagi na ocenę | **kod 1.0.4 to wyłącznie prośba o ocenę — „poprawki” twierdziłyby czegoś, czego nie ma** (zasada roli 10 nr 4); 2.3.12 dopuszcza opis ogólny tylko dla drobnych poprawek błędów, zabezpieczeń i wydajności |
| **B (wybrana, zalecana)** | jeden punkt: „Prośba o ocenę: po kilku dniach z robótką system może zapytać, czy chcesz ocenić Oczko — tylko wtedy, gdy spokojnie przeglądasz ekran „Projekty” albo „Historia”, nigdy w trakcie liczenia.” | prawdziwy, krótki, bez zachęty do oceny i bez nagrody; nic do wyjaśniania recenzentowi | wzmianka o ocenie w „Co nowego” jest niepotrzebna użytkownikowi (to nie funkcja) |
| C | skumulowany: funkcje 1.0.3 + punkt 1.0.4 | osoba, która przeskoczy z 1.0.1 na 1.0.4, zobaczy opis | fałszywe pod nagłówkiem „1.0.4” i dubluje 1.0.3 w sklepie; zdarzenie brzegowe (1.0.3 wychodzi automatycznie po akceptacji) |

- **Źródło:** `docs/wydanie/metadane/co-nowego-1-0-4.store.json` (29 lokalizacji bez en-*) + `en.store.json` (en-US/GB/AU/CA) = 33 lokalizacje ASC; `sl` w `asc-metadane` null — bez zmian. Dwie linie: nagłówek z numerem wersji (jak w 1.0.3) i punkt; 95–252 znaki z limitu 4000. Test `tests/wydanie/co-nowego-1-0-4.test.ts` pilnuje kompletu lokalizacji, limitu, układu, braku cyfr poza numerem wersji i dosłownych nazw zakładek ze słowników aplikacji.
- **Limit:** „What’s New in this Version … Limited to 4000 characters.” — App Store Connect Help, „Platform version information” (`https://developer.apple.com/help/app-store-connect/reference/app-information/platform-version-information/`, odczyt surowego HTML 2026-12-14; w dniu wysyłki sprawdź ponownie).
- **Wytyczne** (`https://developer.apple.com/app-store/review/guidelines/`, „Last Updated: October 16, 2026”, odczyt 2026-12-14): 2.3.12, 2.3.1(a), 5.6.1 — cytaty w `docs/decyzje.md` P-1271.
- **Przekład:** PL i EN — rola 10; 28 pozostałych języków (poza PL i EN) napisała ta sesja jednym przebiegiem (bez subagentów i bez drugiego przeglądu — **przegląd AI drugim modelem i człowieka: brak, `[DO USTALENIA]`**); sprawdzone skryptem: struktura, limit, nazwy zakładek. Kolejna rewizja językowa — `docs/lokalizacja/` (09) przy okazji, jeśli właściciel zechce.
- **Mechanizm:** `scripts/asc/metadane.mjs` scala `releaseNotes` do `whatsNew` (workflow `asc-metadane`, z pliku na gałęzi wydania, tryby `podglad` → `zapis`, zgoda na zapis).
- **Wariant B2 (WY9, KO-300, P-1290; do wyboru po K4 przez koordynatora):** obecny punkt (prośba o ocenę) **bez zmian** + drugi punkt: „Na ekranie blokady +1 i −1 działają teraz bez odblokowania telefonu i bez Face ID.” (33 lokalizacje; trzy linie: nagłówek, punkt oceny, punkt ekranu blokady). Plik: `docs/wydanie/metadane/co-nowego-1-0-4-b2.wariant.json` (nazwa „.wariant.json” — `scripts/asc/metadane.mjs` czyta tylko `*.store.json`, więc B2 niczego nie zmienia i nie koliduje; obecne `co-nowego-1-0-4.store.json` i `en.store.json` bez zmian). Test: `tests/wydanie/co-nowego-1-0-4-b2.test.ts` (komplet 33 kodów, ≤ 4000 znaków, obecny punkt dosłownie jak w pliku B, cyfry tylko w 1.0.4 i „+1”/„−1”, Face ID w każdej lokalizacji, scalenie z asc-metadane po podmianie). **Kiedy B2, kiedy B:** B2 twierdzi coś o zachowaniu iOS, czego dziś **nie sprawdzono** (Linux, bez urządzenia; dokumentacja Apple sprzeczna — ADR-0042 H1), więc: **K4 „OK” → B2 jest prawdziwy** (zaleca 10: mówi użytkownikom o poprawce, o którą pytali; koszt: dwa punkty zamiast jednego, dłuższe 33 przekłady bez drugiego przeglądu); **K4 „Face ID/kod się pojawia” → tylko B** (B2 byłby nieprawdziwy; opcja B z ADR-0042); K4 niewykonany → B (nie obiecujemy niesprawdzonego, 2.3.1). Podmiana po wyborze B2: przepisz `releaseNotes` do `co-nowego-1-0-4.store.json` (29) i `en.store.json` (4 × en) i dostosuj `co-nowego-1-0-4.test.ts` (układ: nagłówek + 2 punkty; cyfry: 1.0.4, „+1”, „−1”). Przekład 28 języków: jeden przebieg AI, bez drugiego przeglądu (jak B).
- **Notatka dla App Review 1.0.4:** `docs/wydanie/metadane/notatka-recenzja-1-0-4.txt` (**3951 B z 4000 B**): akapit „New in this version (1.0.4)” (2.3.1(a): próg 3 dni, 4 s, wyłączone miejsca, limit, brak własnego okna, „system decides”, TestFlight nie pokazuje; recenzent najpewniej okna nie zobaczy) **oraz od WY9 akapit „Also new in 1.0.4”** (przyciski +1/−1 Live Activity na ekranie blokady deklarują `authenticationPolicy = .alwaysAllowed`; „so a tap should count without unlocking the phone … iOS decides” — mówi o deklaracji w kodzie, nie obiecuje wyniku; bez nowego ekranu, uprawnienia i danych). Mieści się w 4000 B po skróceniu trzech zdań (zdanie o regularnych aktualizacjach i Lifetime, „shared with the existing request…”, „Rate Oczko row unchanged”) — treść recenzencka bez utraty informacji o 2.3.1(a). Konta demo brak (brak logowania).

## 5. Kroki właściciela (kolejność wynika z zależności)

Czas to szacunek [OCENA]. „Gdzie” — [App Store Connect → Oczko (Apple ID 6823678721)](https://appstoreconnect.apple.com/apps/6823678721).

| # | Krok | Kiedy | Czas W | Zgoda | Analogia |
|---|---|---|---|---|---|
| 1 | ✔ (reguła zadziałała dla run 30 attempt 2; run 29 odrzuciła — KO-292; dla 1311 K sprawdza, że nadal dopuszcza gałąź, z której pójdzie build) **Dopuść gałąź wydania** `claude/wydanie-1-0-4` w środowisku `release` ([Środowiska](https://github.com/lkarwowski494/oczko/settings/environments); nazwę potwierdzi K po W2); stare reguły (`claude/wydanie-1-0-3` po akceptacji 1.0.3) usuń | przed (a) | 2 min | nie | `lista-1-0-3.md` krok 1 |
| 2 | ✘ nie wykonany (run 29 odrzucony, KO-292; build poszedł bez (a)) **Zatwierdź `release` dla przebiegu (a)** (bez wysyłki), obejrzyj podsumowanie | po W2, W4 | 3 min | **tak** (na (a)) | `lista-1-0-3.md` krok 2 |
| 3 | **Zatwierdź `release` dla przebiegu (b′)** — wysyłka **buildu 1311** do TestFlight (run 31; build 1302 z run 30 attempt 2, 16.12 17:49 UTC, jest historią — jego zgoda i Approve: wpis w `dziennik.md` robi koordynator `[DO USTALENIA]`). Przed Twoim Approve K potwierdza W8 (kontrola 3) i W9 (zielony „Jakość · iOS” na SHA buildu) | po W2, W8, W9 | 3 min | **tak** (osobno, na 1311) | `lista-1-0-3.md` krok 3 |
| 4 | **Zainstaluj 1311 z TestFlight i zrób test F: 2 punkty** (`docs/jakosc/test-fizyczny/1311.md`; zakres = zmiany od Twojego ostatniego testu, 1281): **(1) PU-126 K4** — zablokuj telefon, zasłoń dłonią kamerę TrueDepth (górna krawędź), na ekranie blokady „+1 rząd” ×3 i „−1 rząd” ×1, dopiero potem odblokuj; **oczekiwane: liczba rośnie (−1 maleje), kłódka cały czas zamknięta, brak Face ID i kodu**, w aplikacji +2. Stan „przed” to Twój pomiar z 20.12 na 1.0.3 ze sklepu („jak zasłonie kamerę i Face ID nie działa to nie da się stuknąć +1”) — ten test ma pokazać różnicę. **(2) PU-373 krok 1** — zakładki „Projekty” i „Historia” po 6 s, blokada ekranu na 2 s, licznik +1 ×3, Narzędzia, Ustawienia; oczekiwane: nic się nie pokazuje (w TestFlight okno oceny się nie pojawia — to norma), zakładki działają. Co sprawdził automat i czego nie może — w protokole przy punktach. Odpowiedź „1 OK, 2 OK” albo „1 nie OK, bo …” (przy 1: czy kamera była zasłonięta, czy Face ID włączony); pozostałe 69 pozycji koordynator zapisze Twoimi słowami (np. „reszta bez zmian od 1281 — pomijam”, jeśli to Twoja decyzja). **Wynik punktu 1 rozstrzyga wybór „What’s New” (§4: B albo B2) i ewentualny powrót do opcji B z ADR-0042** | po 3 i przetworzeniu przez Apple | **ok. 8 min** | nie (to test) | `lista-1-0-3.md` krok 4 |
| 5 | **Wygaś niepotrzebne buildy** w TestFlight (zostaw 1311; **1302 nie jest kandydatem — do wygaszenia**; 1281 po wydaniu 1.0.3 do wygaszenia) | po 4 | 2 min | nie | `lista-1-0.md` E15 |
| 6 | **Wersja 1.0.4 w ASC:** po akceptacji 1.0.3 — App Store → iOS App → „+ Version or Platform” → iOS → `1.0.4`. Jeśli ASC nie pozwala założyć jej w trakcie recenzji 1.0.3 (§1), poczekaj; napisz mi, co zobaczyłeś | po akceptacji 1.0.3 i kroku 3 | 3 min | nie | `lista-1-0-3.md` krok 6 |
| 7 | **„What’s New in This Version”** — 33 lokalizacje: K uruchamia `asc-metadane` w trybie `podglad` (tylko odczyt), potem `zapis`; źródło: `co-nowego-1-0-4.store.json` + `en.store.json` (wariant B; **jeśli po K4 koordynator wybierze B2 — §4 — najpierw podmiana tekstu z `co-nowego-1-0-4-b2.wariant.json` i poprawka testu, osobny commit**). Zatwierdzenie `release` przy każdym trybie. **Ręcznie, jeśli workflow niedostępny:** wklej tekst z pliku (limit 4000 znaków) | po 6 | 5 min | **tak** (zapis) | `lista-1-0-3.md` krok 7 |
| 8 | **Notatka dla App Review:** zastąp pole „Notes” treścią `notatka-recenzja-1-0-4.txt` (**3991 B / 4000 B**; od WY9 z akapitem „Also new in 1.0.4” o ekranie blokady — **przed Submit sprawdź, że wynik K4 nie zaprzecza temu akapitowi**) | po 6 | 3 min | nie | `lista-1-0-3.md` krok 8 |
| 9 | **Wybierz build 1311** w wersji 1.0.4 (Build → „+”); „Missing Compliance” → NO (`ITSAppUsesNonExemptEncryption: false`) | po 5 i przetworzeniu przez Apple | 3 min | nie | `lista-1-0-3.md` krok 9 |
| 10 | **Zrzuty:** wersja dziedziczy zrzuty poprzedniej (zweryfikuj w ASC); nowe zrzuty niepotrzebne (żadnego nowego ekranu) | po 6 | 2 min | nie | `lista-1-0-3.md` krok 10 |
| 11 | **Sposób wydania:** wybierz — **„Manually release this version”** (jak 1.0, 1.0.1; pełna kontrola startu) albo „Automatically release” (jak 1.0.3; o jeden krok mniej). Rekomendacja 10: ręczne — zmianę zachowania aplikacji (okno systemowe) wolno wypuścić w wybranej chwili; różnica kosztu ok. 2 min | przy 9 | 1 min | nie | `lista-1-0.md` F6 |
| 12 | **Przegląd Draft Submissions** (wersja 1.0.4 + build 1311; produkty bez zmian) | po 7–11 | 3 min | nie | `lista-1-0.md` F3 |
| 13 | **Warunek przed Submit:** protokół 1311 wypełniony słowami właściciela (krok 4) i `node scripts/jakosc/bramka-przypadki-uzycia.mjs recenzja 1311` kod 0 (K sprawdza; **bez wyjątków**) | po 4 | 0 | nie | zasada wspólna 22 |
| 14 | **Zgoda na wysłanie do recenzji** (słowa i data do `dziennik.md`) | po 12 i 13 | 1 min | **tak** | `lista-1-0.md` F2 |
| 15 | **„Submit for Review”** (Draft Submissions → Submit) | po 14 | 5 min | **tak (14)** | `lista-1-0.md` F3 |
| 16 | **Po akceptacji** (zwykle do 48 h): „Release this version” (przy wydaniu ręcznym) | po akceptacji | 2 min | **tak** (ręczne) | `lista-1-0.md` F6 |
| 17 | **Po wydaniu:** wiersz „Wydanie 1.0.4 (1311)” w `dziennik.md`; linia „Etap” w `CLAUDE.md` z datą; usuń regułę gałęzi wydania w `release` | po 16 | 5 min | nie | `lista-1-0.md` F7 |
| 18 | **Krok 2 PU-373 (opcjonalny, poza protokołem buildu):** na telefonie ze sklepu, ≥ 3 dni z robótką → zakładka „Projekty” → 6 s: najwyżej jedno okno systemowe; brak okna po jednej próbie to nie błąd. Wynik własnymi słowami; **nie blokuje niczego** | po 16 | 5 min | nie | `docs/jakosc/test-fizyczny/1302.md` |

## 6. Szacunki

- **Czas agenta (K):** (a) i (b) ≈ 30–60 min pracy agenta (czekanie na macOS 2–4 h); przebieg „Jakość · iOS” na SHA wydania ≈ 100 min macOS (+ powtórka przy każdej zmianie SHA i przy awarii maszyny); odczyt wyników i zapis w dzienniku ≈ 20 min; `asc-metadane` ≈ 10 min.
- **Czas właściciela:** suma kolumny „Czas W” ≈ **50–55 min** [OCENA] (z czego **test F 1311 ok. 8 min**: K4 ok. 5, PU-373 ok. 3; opcjonalny krok 18 +5 min); zgody: 2, 3, 7, 14, 15, 16 (przy wydaniu ręcznym).
- **Czekanie:** maszyny macOS (zwykle brak 14:00–23:00 UTC), przetwarzanie buildu przez Apple, **akceptacja 1.0.3** (§1) i recenzja 1.0.4 do ok. 48 h.

## 7. Niesprawdzone i otwarte

- **„Jakość · iOS” na integracji `ee1ddd13` niezielony** (run 49318969871, 2026-12-14 15:14 UTC, `failure`, wg koordynatora maszyna: „not acquired by Runner”) — nie naprawiano i nie uruchamiano (polecenie WY7); W2 do wykonania przez K na SHA kandydata.
- **Job `eksperymenty-wzoru` (informacyjny) ma błąd od 30.11:** brak dowiązania `PodzialStronWord.swift` w `TestyOknaMaszyn/Zrodla` — bez poprawiania w tej sesji (kod/konfiguracja poza zakresem 10).
- `PRZESUNIECIE` (zmienna repo) agent odczytać nie może — wartość 1000 zgodna z faktem run 28 → 1281 `[DO USTALENIA, jeśli zmieniona po 14.12]`.
- Czy ASC pozwala założyć wersję 1.0.4 w trakcie recenzji 1.0.3 i czy Apple przyjmie `.ipa` 1.0.4 w tym czasie — niedostępne dla agenta (§1).
- Podpięcie zakładek i `AppState` do drugiego momentu prośby nie ma testu automatycznego (PU-374); dowód tylko z E2E (przełączanie zakładek, po zielonej bramce na SHA) i punktu 1 testu F. Luka „import/synchronizacja w toku” nie jest zgłaszana z zakładek (P-1267, brzegowa).
- Przegląd tłumaczeń „What’s New” (B i B2) przez drugi model i człowieka — brak (§4).
- **K4 (PU-126) to jedyny dowód, że poprawka działa** (ADR-0042: dokumentacja Apple sprzeczna); do wyniku nie wiadomo, czy A wystarczy. K2 (X-DZ-16, cel XCTest) i K3 (metadane App Intents w archiwum) otwarte (P-1288). Kompilację `Stuknij.swift` sprawdzi dopiero macOS („Jakość · iOS”, `testflight.yml`; W9).
- **W8 (kontrola 3 czyta 1302) czerwone** — rozstrzygnięcie koordynatora (P-1291), bez niego dispatch 1311 się zatrzyma.
- Numer 1311 zakłada brak dispatchów i ponowień przed run 31; K odczytuje `run_number` tuż przed (W7); inny numer = `git mv 1311.md` po zielonym przebiegu i poprawka linii `Przegląd`.
- SHA buildu = ostatni commit gałęzi wydania po commitach WY9 (nie `812e3425`); linia `Przegląd: build 1311 @ 812e3425` nazywa kod, a nie commit buildu (jak przy 1302). „Jakość · iOS” musi być zielony na SHA buildu (W9).
- Okno oceny w App Store: wygląd, język, VoiceOver po zamknięciu — dopiero po wydaniu (krok 18, `[DO USTALENIA]`).

## Źródła

`docs/design/1-0-4.md`, `docs/decyzje.md` P-1246, P-1250…P-1267, P-1268…P-1272, `docs/wydanie/lista-1-0-3.md`, `lista-1-0-2.md`, `lista-1-0.md`, `docs/jakosc/test-fizyczny/1281.md`, `1302.md`, `1311.md`, `docs/adr/0042-ekran-blokady-jawna-polityka-uwierzytelniania-intencji.md`, `docs/wydanie/metadane/co-nowego-1-0-4-b2.wariant.json`, `scripts/jakosc/bramka-przypadki-uzycia.mjs`, `scripts/wydanie/testflight.mjs`, `scripts/asc/metadane.mjs`, Actions API `testflight.yml` i run 49318969871 (odczyt 2026-12-14), tagi `v*-b*`, wytyczne App Review i App Store Connect Help (odczyt 2026-12-14), `docs/fakty-wlasciciela.md`.
