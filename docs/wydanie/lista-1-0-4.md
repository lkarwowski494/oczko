# Lista kroków właściciela do wydania 1.0.4 (rola 10 · WY7 · KO-289 · 2026-12-14; aktualizacja WY8 · KO-294 · 2026-12-16: build 1302 zrobiony)

**Po co 1.0.4.** Jedna zmiana: **drugi moment prośby o ocenę** (OP-33, BR-DAN-012/S4–S16; projekt `docs/design/1-0-4.md`, decyzje P-1246, P-1250…P-1267): po co najmniej 3 różnych dniach z robótką (dziś włącznie) i 4 s spokojnego oglądania „Projektów” albo „Historii” po przełączeniu zakładki palcem aplikacja prosi **system** o jego standardowe okno oceny — nigdy w trakcie liczenia, przy płatnościach, w stanach pustych/błędu i przy otwartym arkuszu, menu lub oknie; najwyżej raz na wersję i 14 dni (wspólny limit z kartą ukończenia). Brak własnego okna, napisu i nagrody (App Review 5.6.1). Poza tym bez zmian: **brak migracji bazy, brak zmian w zegarku, widżecie, ekranie blokady, wzorach, liczniku** (`git diff v1.0.3-b1281..ee1ddd13` poza `docs/` i `tests/` = 10 plików tej jednej zmiany). Ta sesja zmieniła tylko pola wersji (1.0.3 → 1.0.4) i dokumenty wydania; dowód: `docs/wydanie/1-0-4-roznica.md` (skrypt `scripts/wydanie/roznica-wersji.mjs`, baza `ee1ddd13`).

**Stan tej sesji:** niczego nie wysłano do App Store Connect (ASC), żadnego workflowu nie uruchomiono (ani `testflight.yml`, ani „Jakość · iOS”), brak tagów, `main` i `claude/wydanie-1-0-3` nietknięte. Każdy krok „zgoda: tak” = osobne, wyraźne słowa właściciela na to jedno działanie (zasada roli 10 nr 2; zapis w `dziennik.md` robi koordynator).

**Stan 2026-12-16 (WY8, KO-294, P-1273…P-1276):** build 1.0.4 **zrobiony: numer 1302** (nie 1301 — §2), `testflight.yml` run 30 attempt 2 (run 49568914156), `success` 16.12 17:49 UTC, tag `v1.0.4-b1302` → `38033803` (`git ls-remote`, koordynator 16.12). 1.0.3 (1281) jest **wydana** (akceptacja Apple 14.12 ok. 18:50 UTC, wydanie automatyczne; właściciel 14.12 ok. 19:05 UTC: „pobralem 1.0.3 - dziala, dane nie przepadly”). Kroki 1–3 poniżej są wykonane (stan w tabeli); **zostają kroki od 4** (test F 1302 — wyniki puste; potem ASC). Ta sesja niczego nie wysłała, nie uruchomiła workflowu ani nie dotykała ASC.

**Gdzie szukano w Treningu (P-315):** repo `lkarwowski494/trening` poza zakresem tej sesji (dostęp tylko do `oczko` i `prompts`) — nie odczytane; analogie z `lista-1-0-3.md`, `lista-1-0-2.md` tego repo. Fakty o właścicielu: `docs/fakty-wlasciciela.md`.

## 1. Kolejność względem 1.0.3 (nazwane ryzyko, P-1272)

[Stan z 14.12 (WY7); **zaktualizowany 16.12: 1.0.3 jest wydana, więc blokada z tego paragrafu nie obowiązuje — kroki ASC (6–16) są odblokowane po kroku 4; czy ASC pozwolił założyć 1.0.4 w trakcie recenzji, nie ustalono, bo wersja 1.0.4 nie została założona]** 1.0.3 (1281) była w App Review od 14.12 ok. 12:42, wydanie automatyczne po akceptacji. **Wersji 1.0.4 w ASC nie założysz i nie zapiszesz jej metadanych, dopóki 1.0.3 jest w recenzji** (`scripts/asc/metadane.mjs` pisze tylko do wersji w stanie edytowalnym; czy ASC pozwala założyć 1.0.4 w trakcie recenzji 1.0.3 — `[DO USTALENIA]`, sprawdzasz w kroku 6). Dlatego: kroki 1–5 (reguła gałęzi, build, test F) można wykonać **już teraz**, kroki 6–16 (ASC) dopiero po akceptacji 1.0.3. Numer buildu 1301 > 1281, wersja 1.0.4 > 1.0.3 — Apple nie powinno odrzucić wgrania `.ipa` w trakcie recenzji 1.0.3 `[DO USTALENIA]`.

## 2. Tożsamość buildu i numer protokołu F (KO-249, P-1151, ADR-0014 D3a, P-1269)

Numer = `run_number × 10 + run_attempt + PRZESUNIECIE` (`scripts/wydanie/testflight.mjs:21`; `PRZESUNIECIE` = zmienna repo, domyślnie 1000; zgodne z faktem: run 28 attempt 1 → 1281 = tag `v1.0.3-b1281`). **Odczyt Actions API `testflight.yml` 2026-12-14:** ostatni przebieg **run 28** (d7fa1e1f, 06:37 UTC, success), więc następny dispatch = run 29.

| Przebieg | Run | Numer | Uwagi (stan 2026-12-16) |
|---|---|---|---|
| (a) bez wysyłki | 29 | 1291 | **nie powstał:** run 29 odrzuciła reguła środowiska `release` (KO-292); numeru 1291 nie ma |
| (b) z wysyłką, attempt 1 | 30 | 1301 | **nie powstał:** run 30 attempt 1 bez maszyny macOS (KO-293); numeru 1301 nie ma |
| **(b) z wysyłką, attempt 2** | 30 | **1302** | **zrobiony:** run 49568914156, `success` 16.12 17:49 UTC, TestFlight, tag `v1.0.4-b1302` → `38033803`; protokół `docs/jakosc/test-fizyczny/1302.md` (przemianowany z 1301 po buildzie, wyjątek KO-293) |

**Wyjątek KO-293 (nazwany):** numer protokołu wynika z przebiegu, a plan z WY7 (run 30 attempt 1 = 1301) nie wytrzymał ponowienia (wzór `run_number × 10 + run_attempt + 1000`: 30 × 10 + 2 + 1000 = 1302). Protokół przemianowano `git mv 1302.md 1302.md` **po** buildzie; kod buildu = `38033803` (reguła z WY7: zmiana numeru = `git mv` protokołu + poprawka linii `Przegląd`; SHA buildu się nie zmienia — `38033803`). Wyniki w protokole puste do słów właściciela.

**Ryzyko (jak P-1151):** każdy dodatkowy dispatch `testflight.yml` albo ponowienie (b) zmienia numer; wtedy `git mv` protokołu, linia `Przegląd` w katalogu PU i **nowy zielony „Jakość · iOS” na nowym SHA** (KO-262). Zasada operacyjna na przyszłość: tuż przed (b) K odczytuje `run_number` i `run_attempt` ostatniego przebiegu; numer protokołu = (ostatni run + 1) × 10 + 1001, a po każdym ponowieniu +1 — i **protokół przemianuj dopiero po zielonym przebiegu**, na numer z tagu.

| Pole | Wartość | Dowód |
|---|---|---|
| Wersja | `1.0.4` (`app.json`, `package.json`, `package-lock.json` × 2; zegarek i widżet dziedziczą wersję — `kontrola-ipa.sh`) | `1-0-4-roznica.md`, `tests/jakosc/wersja-wydania.test.ts` |
| Kod | `ee1ddd13` (kod 1.0.4 po IM4); build z `38033803` (commity WY7 zmieniły SHA bez zmiany kodu) | `1-0-4-roznica.md`, tag `v1.0.4-b1302` |
| Tag po wysyłce | `v1.0.4-b1302` → `38033803` | `git ls-remote origin refs/tags/v1.0.4-b1302` (16.12) |

## 3. Warunki wstępne (po stronie koordynatora — nie kroki właściciela)

| # | Warunek | Dowód / sposób | Stan |
|---|---|---|---|
| W1 | Różnica względem `ee1ddd13` = tylko pola wersji i dokumenty | `node scripts/wydanie/roznica-wersji.mjs` kod 0 | w `1-0-4-roznica.md` |
| W2 | Zielony „Jakość · iOS” na **dokładnie tym SHA co build** (KO-262: gałąź wydania na SHA z zieloną bramką) | K: `workflow_dispatch` `jakosc-ios.yml` na gałęzi wydania (nazwa: `claude/wydanie-1-0-4`, utworzona przez K na zielonym SHA, precedens `claude/wydanie-1-0-3`); `node scripts/wydanie/testflight.mjs bramka lkarwowski494/oczko <SHA>`. **Stan 2026-12-14:** run 49318969871 na integracji `ee1ddd13` = `failure` (maszyna: „not acquired by Runner”, wg koordynatora) — **do powtórzenia przez K** (jedno ponowienie ręczne, potem diagnoza; maszyn macOS zwykle brak 14:00–23:00 UTC). Każdy nowy commit = powtórka | **do zrobienia (K)** |
| W3 | Gałąź wydania dopuszczona w środowisku `release` | krok właściciela 1 (API 403 dla agenta) | `[DO USTALENIA]` |
| W4 | **Kontrola 3 bramki dla (a) i (b) czyta protokół 1281** (najwyższy tag `v1.0.3-b1281`) — zielona | `recenzja 1281` kod **0**; `POMIN=true … bramka` kontrole 2–3 kod **0** (`docs/wydanie/wy7-bramka.txt`, 2026-12-14, tagi pobrane); kontrola 1 działa tylko w CI | **ZIELONE** (kontrola 1 w CI) |
| W5 | Protokół F **kandydata** (`1302.md`) w commicie kandydata, wyniki puste do słów właściciela | `docs/jakosc/test-fizyczny/1302.md` (71 wierszy F, 1 punkt dla właściciela); `recenzja 1302` kod 1 do testu — **oczekiwane** | w gałęzi; czeka na test |
| W6 | Linia `Przegląd: build 1302 @ 38033803` w katalogu PU | `docs/jakosc/przypadki-uzycia.md`; `bramka-przypadki-uzycia.mjs katalog` kod 0 | w gałęzi |
| W7 | Numer w protokole = numer z kolejności przebiegów (§2) | odczyt `run_number` tuż przed (b) | K |

### Wejścia `testflight.yml` (dispatch REST z `ref`, P-319; niczego nie uruchomiłem)

Wspólne: `ref` = gałąź wydania, SHA = HEAD po W2 (żaden commit po przebiegu „Jakość · iOS”); `pomin_bramke_e2e` **nie** używać; awaria maszyny macOS → jedno ponowienie ręczne, potem diagnoza (CLAUDE.md) — ponowienie zmienia numer (§2).
- **(a)** `bez_wysylki=true`, `pomin_bramke_e2e=false`, `powod=''` → run 29 → 1291. Zgoda W: tak (zatwierdzenie `release`). **Stan 16.12: nie powstał (KO-292).**
- **(b)** `bez_wysylki=false`, `pomin_bramke_e2e=false` → TestFlight, tag `v1.0.4-b<N>`; run 30 → 1301 (plan WY7). **Stan 16.12: attempt 1 bez maszyny (KO-293); attempt 2 = 1302, success.**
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
- **Notatka dla App Review 1.0.4:** `docs/wydanie/metadane/notatka-recenzja-1-0-4.txt` (**3951 B z 4000 B**): akapit „New in this version (1.0.4)” (2.3.1(a): próg 3 dni, 4 s, wyłączone miejsca, limit, brak własnego okna, „system decides”, TestFlight nie pokazuje; recenzent najpewniej okna nie zobaczy). Konta demo brak (brak logowania).

## 5. Kroki właściciela (kolejność wynika z zależności)

Czas to szacunek [OCENA]. „Gdzie” — [App Store Connect → Oczko (Apple ID 6823678721)](https://appstoreconnect.apple.com/apps/6823678721).

| # | Krok | Kiedy | Czas W | Zgoda | Analogia |
|---|---|---|---|---|---|
| 1 | ✔ (reguła zadziałała dla run 30 attempt 2; run 29 odrzuciła — KO-292) **Dopuść gałąź wydania** `claude/wydanie-1-0-4` w środowisku `release` ([Środowiska](https://github.com/lkarwowski494/oczko/settings/environments); nazwę potwierdzi K po W2); stare reguły (`claude/wydanie-1-0-3` po akceptacji 1.0.3) usuń | przed (a) | 2 min | nie | `lista-1-0-3.md` krok 1 |
| 2 | ✘ nie wykonany (run 29 odrzucony, KO-292; build poszedł bez (a)) **Zatwierdź `release` dla przebiegu (a)** (bez wysyłki), obejrzyj podsumowanie | po W2, W4 | 3 min | **tak** (na (a)) | `lista-1-0-3.md` krok 2 |
| 3 | ✔ build 1302 w TestFlight (run 30 attempt 2, 16.12 17:49 UTC; słowa zgody i Approve — wpis w `dziennik.md` robi koordynator `[DO USTALENIA]`) **Zatwierdź `release` dla przebiegu (b)** (wysyłka build 1302 do TestFlight) | po (a) zielonym | 3 min | **tak** (osobno) | `lista-1-0-3.md` krok 3 |
| 4 | **Zainstaluj 1302 z TestFlight i zrób test F: 1 punkt** (PU-373, krok 1; `docs/jakosc/test-fizyczny/1302.md`): zakładki „Projekty” i „Historia” po 6 s, blokada ekranu na 2 s, licznik +1 ×3, Narzędzia, Ustawienia. **Oczekiwane: nic się nie pokazuje (w TestFlight okno oceny się nie pojawia — to norma), zakładki działają, nic się nie zawiesza.** Co sprawdził automat i czego nie może — w protokole przy punkcie. Odpowiedź „1 OK” albo „1 nie OK, bo …”; resztę 70 pozycji koordynator zapisze Twoimi słowami (np. „reszta bez zmian od 1281 — pomijam”, jeśli to Twoja decyzja) | po 3 i przetworzeniu przez Apple | **ok. 3 min** | nie (to test) | `lista-1-0-3.md` krok 4 |
| 5 | **Wygaś niepotrzebne buildy** w TestFlight (zostaw 1302; 1281 po wydaniu 1.0.3 do wygaszenia) | po 4 | 2 min | nie | `lista-1-0.md` E15 |
| 6 | **Wersja 1.0.4 w ASC:** po akceptacji 1.0.3 — App Store → iOS App → „+ Version or Platform” → iOS → `1.0.4`. Jeśli ASC nie pozwala założyć jej w trakcie recenzji 1.0.3 (§1), poczekaj; napisz mi, co zobaczyłeś | po akceptacji 1.0.3 i kroku 3 | 3 min | nie | `lista-1-0-3.md` krok 6 |
| 7 | **„What’s New in This Version”** — 33 lokalizacje: K uruchamia `asc-metadane` w trybie `podglad` (tylko odczyt), potem `zapis`; źródło: `co-nowego-1-0-4.store.json` + `en.store.json`. Zatwierdzenie `release` przy każdym trybie. **Ręcznie, jeśli workflow niedostępny:** wklej tekst z pliku (limit 4000 znaków) | po 6 | 5 min | **tak** (zapis) | `lista-1-0-3.md` krok 7 |
| 8 | **Notatka dla App Review:** zastąp pole „Notes” treścią `notatka-recenzja-1-0-4.txt` (3951 B / 4000 B) | po 6 | 3 min | nie | `lista-1-0-3.md` krok 8 |
| 9 | **Wybierz build 1302** w wersji 1.0.4 (Build → „+”); „Missing Compliance” → NO (`ITSAppUsesNonExemptEncryption: false`) | po 5 i przetworzeniu przez Apple | 3 min | nie | `lista-1-0-3.md` krok 9 |
| 10 | **Zrzuty:** wersja dziedziczy zrzuty poprzedniej (zweryfikuj w ASC); nowe zrzuty niepotrzebne (żadnego nowego ekranu) | po 6 | 2 min | nie | `lista-1-0-3.md` krok 10 |
| 11 | **Sposób wydania:** wybierz — **„Manually release this version”** (jak 1.0, 1.0.1; pełna kontrola startu) albo „Automatically release” (jak 1.0.3; o jeden krok mniej). Rekomendacja 10: ręczne — zmianę zachowania aplikacji (okno systemowe) wolno wypuścić w wybranej chwili; różnica kosztu ok. 2 min | przy 9 | 1 min | nie | `lista-1-0.md` F6 |
| 12 | **Przegląd Draft Submissions** (wersja 1.0.4 + build 1302; produkty bez zmian) | po 7–11 | 3 min | nie | `lista-1-0.md` F3 |
| 13 | **Warunek przed Submit:** protokół 1302 wypełniony słowami właściciela (krok 4) i `node scripts/jakosc/bramka-przypadki-uzycia.mjs recenzja 1302` kod 0 (K sprawdza; **bez wyjątków**) | po 4 | 0 | nie | zasada wspólna 22 |
| 14 | **Zgoda na wysłanie do recenzji** (słowa i data do `dziennik.md`) | po 12 i 13 | 1 min | **tak** | `lista-1-0.md` F2 |
| 15 | **„Submit for Review”** (Draft Submissions → Submit) | po 14 | 5 min | **tak (14)** | `lista-1-0.md` F3 |
| 16 | **Po akceptacji** (zwykle do 48 h): „Release this version” (przy wydaniu ręcznym) | po akceptacji | 2 min | **tak** (ręczne) | `lista-1-0.md` F6 |
| 17 | **Po wydaniu:** wiersz „Wydanie 1.0.4 (1302)” w `dziennik.md`; linia „Etap” w `CLAUDE.md` z datą; usuń regułę gałęzi wydania w `release` | po 16 | 5 min | nie | `lista-1-0.md` F7 |
| 18 | **Krok 2 PU-373 (opcjonalny, poza protokołem buildu):** na telefonie ze sklepu, ≥ 3 dni z robótką → zakładka „Projekty” → 6 s: najwyżej jedno okno systemowe; brak okna po jednej próbie to nie błąd. Wynik własnymi słowami; **nie blokuje niczego** | po 16 | 5 min | nie | `docs/jakosc/test-fizyczny/1302.md` |

## 6. Szacunki

- **Czas agenta (K):** (a) i (b) ≈ 30–60 min pracy agenta (czekanie na macOS 2–4 h); przebieg „Jakość · iOS” na SHA wydania ≈ 100 min macOS (+ powtórka przy każdej zmianie SHA i przy awarii maszyny); odczyt wyników i zapis w dzienniku ≈ 20 min; `asc-metadane` ≈ 10 min.
- **Czas właściciela:** suma kolumny „Czas W” ≈ **45–50 min** [OCENA] (z czego **test F ok. 3 min**; opcjonalny krok 18 +5 min); zgody: 2, 3, 7, 14, 15, 16 (przy wydaniu ręcznym).
- **Czekanie:** maszyny macOS (zwykle brak 14:00–23:00 UTC), przetwarzanie buildu przez Apple, **akceptacja 1.0.3** (§1) i recenzja 1.0.4 do ok. 48 h.

## 7. Niesprawdzone i otwarte

- **„Jakość · iOS” na integracji `ee1ddd13` niezielony** (run 49318969871, 2026-12-14 15:14 UTC, `failure`, wg koordynatora maszyna: „not acquired by Runner”) — nie naprawiano i nie uruchamiano (polecenie WY7); W2 do wykonania przez K na SHA kandydata.
- **Job `eksperymenty-wzoru` (informacyjny) ma błąd od 30.11:** brak dowiązania `PodzialStronWord.swift` w `TestyOknaMaszyn/Zrodla` — bez poprawiania w tej sesji (kod/konfiguracja poza zakresem 10).
- `PRZESUNIECIE` (zmienna repo) agent odczytać nie może — wartość 1000 zgodna z faktem run 28 → 1281 `[DO USTALENIA, jeśli zmieniona po 14.12]`.
- Czy ASC pozwala założyć wersję 1.0.4 w trakcie recenzji 1.0.3 i czy Apple przyjmie `.ipa` 1.0.4 w tym czasie — niedostępne dla agenta (§1).
- Podpięcie zakładek i `AppState` do drugiego momentu prośby nie ma testu automatycznego (PU-374); dowód tylko z E2E (przełączanie zakładek, po zielonej bramce na SHA) i punktu 1 testu F. Luka „import/synchronizacja w toku” nie jest zgłaszana z zakładek (P-1267, brzegowa).
- Przegląd tłumaczeń „What’s New” przez drugi model i człowieka — brak (§4).
- Okno oceny w App Store: wygląd, język, VoiceOver po zamknięciu — dopiero po wydaniu (krok 18, `[DO USTALENIA]`).

## Źródła

`docs/design/1-0-4.md`, `docs/decyzje.md` P-1246, P-1250…P-1267, P-1268…P-1272, `docs/wydanie/lista-1-0-3.md`, `lista-1-0-2.md`, `lista-1-0.md`, `docs/jakosc/test-fizyczny/1281.md`, `1302.md`, `scripts/jakosc/bramka-przypadki-uzycia.mjs`, `scripts/wydanie/testflight.mjs`, `scripts/asc/metadane.mjs`, Actions API `testflight.yml` i run 49318969871 (odczyt 2026-12-14), tagi `v*-b*`, wytyczne App Review i App Store Connect Help (odczyt 2026-12-14), `docs/fakty-wlasciciela.md`.
