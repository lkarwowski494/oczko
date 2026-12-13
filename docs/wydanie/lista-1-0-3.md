# Lista kroków właściciela do wydania 1.0.3 (rola 10 · WY4 · KO-278 · 2026-12-03; aktualizacja WY5 · KO-279 · 2026-12-13)

**Po co 1.0.3.** Wydanie z funkcjami z `docs/zakres-1-0-3.md` w kodzie `cff8cbc1`: U8-A „Ile oczek ma być” (cel liczby oczek, migracja 0003), U12 prosta kreska zakreślacza, U13 wzór na pełną szerokość przy pierwszym otwarciu, poprawka PU-057 (Word bez pustej strony na końcu). **Nie wchodzi U7-B** (przypominacz na ekranie blokady — próba z urządzenia nierozstrzygnięta, kod `isStale` nie trafia do wydania, ADR-0038) **ani U11** (→ 1.1). Ta sesja zmieniła tylko pola wersji (1.0.2 → 1.0.3) i dokumenty wydania; dowód: `docs/wydanie/1-0-3-roznica.md` (skrypt `scripts/wydanie/roznica-wersji.mjs`, baza `cff8cbc1`, test `tests/wydanie/roznica-wersji.test.ts`).

**Stan tej sesji:** niczego nie wysłano do App Store Connect (ASC), żadnego workflowu nie uruchomiono (ani `testflight.yml`, ani „Jakość · iOS”), brak tagów, `main` nietknięty. Każdy krok „zgoda: tak” = osobne, wyraźne słowa właściciela na to jedno działanie (zasada roli 10 nr 2; zapis w `dziennik.md` robi koordynator).

**Gdzie szukano w Treningu (P-315):** repo `lkarwowski494/trening` poza zakresem tej sesji (dostęp tylko do `oczko` i `prompts`) — nie odczytane; analogie z `lista-1-0-2.md`, `lista-1-0-1.md`, `lista-1-0.md` tego repo. Fakty o właścicielu: `docs/fakty-wlasciciela.md`.

## 1. Skutek pustego protokołu 1261 dla bramki — **rozstrzygnięte: opcja C (P-1239, WY5, 2026-12-13)**

**Decyzja właściciela (13.12.2026 ok. 20:37 UTC, czat koordynatora): „Jedno 1.0.3, protokół 1261 zastąpiony testem 1281, wznów koordynację”.** Zapis: `docs/decyzje.md` P-1239. 1.0.2 (1261) **nie idzie do App Review**; użytkownicy z 1.0.1 dostają 1.0.2 i 1.0.3 jednym wydaniem. `1261.md`: 67 × `pominięte: zastąpiony testem F buildu 1281 (słowa właściciela 13.12.2026: „Jedno 1.0.3, protokół 1261 zastąpiony testem 1281”)` (uzasadnienie wg zasady 22, nie wyjątek; skrypt i `wyjatki.json` bez zmian). **Dowód (WY5):** `recenzja 1261` kod **0** i `bramka` (kontrole 2 i 3, `POMIN=true`) kod **0** — `docs/wydanie/wy5-bramka.txt`; kontrola 1 działa tylko w CI (przebieg „Jakość · iOS”). `1281.md` ma obowiązkowy „Blok 1.0.2”; łączny czas testu ok. 55–65 min.

*Poniżej analiza z WY4 (stan na 2026-12-03, przed decyzją) — historia.*

**Stan (dowód, 2026-12-03):** `node scripts/jakosc/bramka-przypadki-uzycia.mjs recenzja 1261` → kod **1**, „CZERWONA (67)”: każdy z 67 wierszy PU klasy F ma pusty wynik (katalog z tagu `v1.0.2-b1261`). Tag `v1.0.2-b1261` istnieje (run 26, 29.11), więc to „poprzedni wysłany build” dla kontroli 3.

**Skutek:**
1. **Kontrola 3 `bramka-przypadki` w `testflight.yml` (scripts/jakosc/bramka-przypadki-uzycia.mjs:429–444) czyta protokół najwyższego tagu `v*-b<N>` = 1261** i jest czerwona → **zablokowane oba przebiegi: (a) bez wysyłki i (b) z wysyłką** (oba zaczynają od zadań `bramka` i `bramka-przypadki`). Build 1.0.3 nie powstanie, dopóki 1261 nie ma 67 wpisów `zrobione: …` / `pominięte: <uzasadnienie ≥ 8 liter>`.
2. **Wyjątek nazwany z P-1207 nie obowiązuje tu:** `wyjatki.json` na tej gałęzi zna tylko 1171 (P-838), skrypt odrzuca wpis 1261 („dozwolony tylko 1171”); wyjątek P-1207 (zakres `protokol-niepelny`) istnieje wyłącznie na gałęzi próby `claude/proba-u7b-2026-11-30` i według swojego brzmienia „nie dotyczy kandydata 1.0.3 na integracji”.
3. Niezależnie od 1: **wysłanie 1.0.2 (1261) do recenzji** też wymaga kodu 0 z `recenzja 1261` (E4, zasada 22).
4. Po zbudowaniu 1281 kontrola 3 dla następnego buildu czyta `1281.md` (70 wierszy, puste do testu).

**Opcje (kompromis → rekomendacja):**

| Opcja | Co | Koszt/ryzyko | Uwagi |
|---|---|---|---|
| **A** | Właściciel robi test F buildu 1261 (instrukcja `docs/jakosc/test-fizyczny/1261.md`: 8 PU + PU-008, ok. 25 min + 10 min czekania + opcj. 2 h) i podaje słowa o pozostałych 59 PU (wynik albo „pominięte: …”), przed buildem 1.0.3 | najpełniejsza kontrola; właściciel nie odpowiada od 30.11 (`docs/koordynacja/stan.md`) — termin 1.0.3 zależy od niego; trzeba mieć na telefonie 1261 (jest w TestFlight) | wynik 1.0.2 w ręku także na wypadek, gdyby 1.0.2 jednak poszło do recenzji (wtedy A jest konieczne i tak) |
| **B** | Wyjątek nazwany jak P-1207, ale dla kandydata: wpis 1261 w `wyjatki.json` + zmiana skryptu (`kontrolaWyjatkow`) przez rolę 07, **tylko gdy 1.0.2 nie pójdzie do recenzji**; słowa właściciela z datą w `decyzje.md` | zasada 22: „wyjątek tylko słowami właściciela”; wymaga **kodu logiki bramki** (poza zakresem 10); zmiany 1.0.2 (PU-126, PU-346…351, PU-008) idą do użytkowników bez testu na urządzeniu | ryzyko: wysłany build z niesprawdzonymi PU, a następny build znów czyta 1261 (wyjątek musi objąć też wysyłkę 1281 do recenzji — `recenzja` jest „bez wyjątków”) |
| **C** (zalecana) | Jedno zdanie właściciela: protokół 1261 jest **zastąpiony** testem F buildu 1281 (1261 nie idzie do recenzji). Koordynator wpisuje do `1261.md` 67 × `pominięte: zastąpiony testem F buildu 1281 (słowa właściciela, <data>)` — to uzasadnienie wg zasady 22, nie wyjątek. Test F 1281 obejmuje wtedy **blok 1.0.2** (+ok. 25 min, ten sam telefon, jedna instalacja) | 0 min dodatkowego testu na 1261 i brak instalowania dwóch wersji; do przejścia raz więcej pozycji (blok 1.0.2 w `1281.md`); wymaga, by 1.0.2 **nie** szło do recenzji (inaczej wraca A) | bramka bez zmiany skryptu; zero kodu; koszt właściciela: 1 zdanie teraz + test 1281 (20–30 min + 25–35 min bloku 1.0.2) |

**Rekomendacja 10: C**, gdy 1.0.2 ma nie iść do recenzji osobno (wtedy 1.0.3 jest następną wersją po 1.0.1); **A**, gdy 1.0.2 ma jednak wyjść przed 1.0.3. B tylko jako ostateczność (kod bramki + niesprawdzone 1.0.2 na urządzeniu). **Zależy od pytania do koordynatora: czy 1.0.2 idzie do recenzji osobno?** — od tego zależy też treść „What’s New” (§4).

## 2. Tożsamość buildu i numer protokołu F (KO-249, P-1151, ADR-0014 D3a)

Numer = `run_number × 10 + run_attempt + PRZESUNIECIE` (`scripts/wydanie/testflight.mjs:21`; `PRZESUNIECIE` = zmienna repo, domyślnie 1000; zgodne z faktem: run 26 attempt 1 → 1261 = tag `v1.0.2-b1261`). Ostatni przebieg `testflight.yml` w dniu pracy: **run 26** (Actions API 2026-12-03, 10 ostatnich przebiegów odczytanych) → następny dispatch = run 27. **`run_number` liczy każdy dispatch tego workflowu, także nieudany, z innej gałęzi i z próby U7-B (PB2: `proba_u7b`, dwa przebiegi — bez wysyłki i z wysyłką); ponowienie przebiegu zmienia tylko ostatnią cyfrę (+1).**

| Kolejność | Przebiegi przed (b) | (a) bez wysyłki | (b) z wysyłką = numer protokołu | Protokół |
|---|---|---|---|---|
| **I. Kandydat najpierw (zalecana)** | brak | run 27 → 1271 | run 28 → **1281** | `1281.md` (w repo) |
| I′. Kandydat najpierw, bez (a) | brak | — | run 27 → **1271** | `git mv 1281.md 1271.md` |
| **II. Próba U7-B najpierw** | PB2: run 27 (bez wysyłki), run 28 (z wysyłką; numer jawny 1265) | run 29 → 1291 | run 30 → **1301** | `git mv 1281.md 1301.md` |
| II′. Próba najpierw, kandydat bez (a) | j.w. | — | run 29 → **1291** | `git mv 1281.md 1291.md` |

**Ryzyko (jak P-1151):** każdy dodatkowy dispatch `testflight.yml` albo ponowienie przebiegu (b) przed wysyłką zmienia numer; wtedy `git mv` protokołu **i nowy zielony przebieg „Jakość · iOS” na nowym SHA** (KO-262: bramka wymaga zielonego przebiegu na dokładnym SHA budowanym; ≈ 100 min macOS, maszyn zwykle brak ok. 14:00–23:00 UTC, e2e niestabilne — WG-39). Zasada operacyjna: **tuż przed dispatchem (b) koordynator odczytuje `run_number` ostatniego przebiegu `testflight.yml`; numer protokołu = (ostatni + 1) × 10 + 1001**; jeśli różni się od nazwy pliku — zmiana nazwy przed dispatchem, nie po.

**Uwaga dla próby U7-B po kandydacie (kolejność I):** `kontrola-ipa.sh` odrzuca numer ≤ ostatni w ASC, a ADR-0038 pkt 6 zakłada 1265 < 1271/1281. Przy kolejności I trzeba podać wejściem `numer_jawny` numer > 1281 (np. 1285 — luka: run 28 attempt 5 nie wystąpi) i zaktualizować opis próby (rola 08/05; poza zakresem 10). **Rekomendacja 10: kolejność I** — nie wiąże kandydata z odpowiedzią właściciela na próbę (właściciel nie odpowiada od 30.11), a U7-B i tak nie wchodzi do 1.0.3.

Tożsamość pozostała:

| Pole | Wartość | Dowód |
|---|---|---|
| Wersja | `1.0.3` (`app.json` `expo.version`, `package.json`, `package-lock.json` × 2; zegarek i widżet dziedziczą wersję z aplikacji — `scripts/wydanie/kontrola-ipa.sh` sprawdza spójność w pakietach) | `docs/wydanie/1-0-3-roznica.md`, `tests/jakosc/wersja-wydania.test.ts` |
| Kod | `cff8cbc1` (LO2: integracja 6895f482 + tłumaczenia U8-A) → commit wersji 1.0.3 zmienia SHA bez zmiany kodu | `1-0-3-roznica.md` |
| Tag po wysyłce | `v1.0.3-b<N>` (workflow `testflight.yml`) | `testflight.yml` job `tag` |

## 3. Warunki wstępne (po stronie koordynatora — nie kroki właściciela)

| # | Warunek | Dowód / sposób | Stan |
|---|---|---|---|
| W1 | Różnica względem `cff8cbc1` = tylko pola wersji i dokumenty | `node scripts/wydanie/roznica-wersji.mjs` kod 0 | w `1-0-3-roznica.md` |
| W2 | Zielony „Jakość · iOS” na **tym samym SHA co build** (KO-262: gałąź wydania na SHA z zieloną bramką) | K: `workflow_dispatch` `jakosc-ios.yml` na gałęzi wydania (nazwa: precedens `claude/wydanie-1-0-2` utworzona przez K na zielonym SHA; **[DO USTALENIA K]**); `node scripts/wydanie/testflight.mjs bramka lkarwowski494/oczko <SHA>`. Znane informacyjne: `docs/jakosc/es6-e2e.md` (scen. 102, 124 informacyjne; 55 i 107 klasa (c); wynik cz. 3 attempt 4 na ed17cd43 w toku wg `stan.md` z 03.12 07:45). Każdy nowy commit = powtórka | do zrobienia (K) |
| W3 | Gałąź wydania dopuszczona w środowisku `release` | Settings → Environments → release → Deployment branches (krok właściciela 1; API 403 dla agenta) | **[DO USTALENIA]** |
| W4 | **Protokół F poprzedniego wysłanego buildu (1261) zamknięty** — kontrola 3 | §1: opcja C (P-1239); `recenzja 1261` kod 0, `bramka` kontrole 2–3 kod 0 (`wy5-bramka.txt`, 2026-12-13) | **ZIELONE** (kontrola 1 tylko w CI) |
| W5 | Protokół F **kandydata** (`1281.md` albo przemianowany) w commicie kandydata, wyniki puste do słów właściciela | `docs/jakosc/test-fizyczny/1281.md` (70 wierszy F; 4 punkty dla właściciela + obowiązkowy blok 1.0.2, ok. 55–65 min łącznie); blokuje wysyłkę do recenzji: `bramka-przypadki-uzycia.mjs recenzja <N>` kod 0 | w gałęzi; czeka na test |
| W6 | Linia `Przegląd: build 1281 @ cff8cbc1` w katalogu PU | `docs/jakosc/przypadki-uzycia.md` (dopisana w WY4; zmienia numer przy `git mv` — popraw linię razem z plikiem) | w gałęzi |
| W7 | Numer w protokole = numer z kolejności przebiegów (§2) | odczyt `run_number` tuż przed (b) | K |

### Wejścia `testflight.yml` (dispatch REST z `ref`, P-319; niczego nie uruchomiłem)

Wspólne: `ref` = gałąź wydania, SHA = HEAD po W2 (żaden commit po przebiegu „Jakość · iOS”); `pomin_bramke_e2e` **nie** używać (zakaz polecenia WY4); awaria maszyny macOS → jedno ponowienie ręczne, potem diagnoza (CLAUDE.md) — ponowienie zmienia numer (§2).

- **(a) bez wysyłki:** `bez_wysylki=true`, `pomin_bramke_e2e=false`, `powod=''` → budowa, podpis, kontrola `.ipa` (spójność wersji 1.0.3 w pakietach), walidacja Apple; bez wysyłki i bez tagu; run 27 → 1271 (kolejność I). Zgoda W: tak (zatwierdzenie `release`).
- **(b) właściwy:** `bez_wysylki=false`, `pomin_bramke_e2e=false` → TestFlight, tag `v1.0.3-b<N>`, mapa źródeł JS; run 28 → 1281. Zgoda W: tak, osobno od (a).
- **Bramki:** (a) i (b) zaczynają od zadania `bramka` (zielony „Jakość · iOS” na dokładnie `GITHUB_SHA`, ≥ 1 zielone e2e iPhone'a) i `bramka-przypadki` (zestaw PU, katalog, **protokół poprzedniego buildu = 1261**, §1).

## 4. What’s New 1.0.3 i notatka dla App Review

- **Źródło:** `docs/wydanie/metadane/co-nowego-1-0-3.store.json` (29 lokalizacji bez en-*) + `en.store.json` (en-US/GB/AU/CA). Treść (WY5, P-1239) = 3 punkty 1.0.3 (U8-A, U12, U13) + 6 punktów 1.0.2 + jedna linia poprawek (PU-057 i poprawki 1.0.2), 11 linii. Bez U7-B i U11 (2.3.12: opis zmian zgodny z buildem). 1.0.2 nie idzie do recenzji osobno, więc jego funkcje są nowe względem 1.0.1 w sklepie.
- **Limit:** „Limited to 4000 characters” — App Store Connect Help, „Platform version information” (`https://developer.apple.com/help/app-store-connect/reference/app-information/platform-version-information/`, odczyt surowego HTML 2026-11-28, z `lista-1-0-2.md`; **w dniu wysyłki sprawdź ponownie**). Teksty mają 565–1744 znaków; test `tests/wydanie/co-nowego-1-0-3.test.ts` pilnuje ≤ 4000, układu (nagłówek, 3 punkty, poprawki), znaczników („48 / 64”, „•••”) i dosłownych napisów interfejsu z `src/i18n/slowniki` w każdym języku.
- **Przekład:** PL i EN — rola 10; 28 pozostałych — 4 subagenci AI (po 7 języków; wejście: dosłowne napisy interfejsu i tekst 1.0.2 danego języka) + walidator struktury; część 1.0.2 = teksty z WY3; **WY5 (P-1240):** drugi przegląd AI (jeden subagent, 28 języków, tylko 3 punkty 1.0.3 względem PL i napisów interfejsu) — poprawki: „linia” → „rząd/wiersz” w es-ES, es-MX, pt-PT, pt-BR, da, no, tr, zh-Hant; „kaava” (formuła) → „ohje” w fi; spacja w ko po złączeniu; przeglądu człowieka brak — `[DO USTALENIA]`.
- **Mechanizm:** `scripts/asc/metadane.mjs` scala `releaseNotes` do `whatsNew` (workflow `asc-metadane`, z pliku na `main`, tryby `podglad` → `zapis`, zgoda na zapis).
- **Funkcje 1.0.2 w 1.0.3 (P-1239, wykonane WY5):** sześć punktów 1.0.2 („−1” i „+2” na ekranie blokady, krok „+2”, podpowiedź +1, „Zrealizuj kod”, domyślnie „rząd w trakcie”, „Zdejmij z ekranu blokady”) dołożono do „What’s New” (wszystkie lokalizacje, teksty z `git show cff8cbc1:docs/wydanie/metadane/co-nowego-1-0-2.store.json`) i do notatki dla App Review. Zasada 2.3.12 / 2.3.1(a) spełniona względem wersji 1.0.1 w sklepie. Dowód: `docs/wydanie/wy5-metadane.txt` (testy `tests/wydanie`: 72 zestawy, 1176 testów, kod 0).
- **Notatka dla App Review 1.0.3:** `docs/wydanie/metadane/notatka-recenzja-1-0-3.txt` (**3975 B z limitu 4000 B** (WY5); akapit „New in this version (1.0.3 also carries 1.0.2…)”: z 1.0.3 „Target stitch count”, „Highlighter”, szerokość wzoru, Word; z 1.0.2 ekran blokady „−1”/„+2”, „+1” przypominacza, „Oczko Pro” → „Redeem code”, „Remove from Lock Screen”, domyślny „The row I’m on”; inne akapity skrócone bez utraty informacji o funkcjach). Konta demo brak (brak logowania).

## 5. Kroki właściciela (kolejność wynika z zależności)

Czas to szacunek [OCENA]. „Gdzie” — [App Store Connect → Oczko (Apple ID 6823678721)](https://appstoreconnect.apple.com/apps/6823678721). Warunek wstępny wszystkich kroków 2–: W4 (§1) rozstrzygnięty.

| # | Krok | Kiedy | Czas W | Zgoda | Analogia |
|---|---|---|---|---|---|
| 0 | ~~Pytania o 1.0.2 i opcję A/B/C~~ — **rozstrzygnięte** słowami właściciela 13.12.2026 (P-1239): jedno wydanie 1.0.3, 1261 nie idzie do recenzji, test 1281 zastępuje protokół 1261. Nic do zrobienia | — | 0 | — | `lista-1-0-2.md` W5 |
| 1 | **Dopuść gałąź wydania** w środowisku `release` ([Środowiska](https://github.com/lkarwowski494/oczko/settings/environments); nazwę poda K po W2); stare reguły (`claude/wydanie-1-0-1`, `claude/wydanie-1-0-2`) usuń, jeśli są | przed (a) | 2 min | nie | `lista-1-0-2.md` krok 1 |
| 2 | **Zatwierdź `release` dla przebiegu (a)** (bez wysyłki), obejrzyj podsumowanie | po W2, W4 | 3 min | **tak** (na (a)) | `lista-1-0.md` A1c |
| 3 | **Zatwierdź `release` dla przebiegu (b)** (wysyłka build <N> do TestFlight) | po (a) zielonym | 3 min | **tak** (osobno) | `lista-1-0.md` A1c |
| 4 | **Zainstaluj <N> z TestFlight i zrób test F** według `docs/jakosc/test-fizyczny/1281.md` (4 punkty: aktualizacja + cel oczek, zakreślacz iPhone i „kreska B po A”, iPad zakreślacz + szerokość wzoru, 4 pliki Word; ok. 20–30 min; **+ obowiązkowy blok 1.0.2 ok. 25–35 min (P-1239); łącznie ok. 55–65 min**); odpowiedź „1 OK, 2 OK, 3 …” — koordynator przepisze dosłownie. Przed aktualizacją na iPadzie otwórz jakiś wzór PDF; pliki Word: zob. nota w protokole `[DO USTALENIA]` | po 3 i przetworzeniu przez Apple | 20–60 min | nie (to test) | `lista-1-0-2.md` krok 4 |
| 5 | **Wygaś niepotrzebne buildy** w TestFlight (zostaw <N>; 1261 do wygaszenia — nie idzie do recenzji, P-1239) — by w kroku 9 nie wybrać złego | po 4 | 2 min | nie | `lista-1-0.md` E15 |
| 6 | **Wersja 1.0.3 w ASC:** sprawdź, czy istnieje rekord „1.0.2” w stanie Prepare for Submission (w WY3 mógł powstać) — jeśli tak, **zmień jego numer na 1.0.3** (jedna edytowalna wersja naraz); jeśli nie: App Store → iOS App → „+ Version or Platform” → iOS → `1.0.3` (1.0.1 jest w sprzedaży od 26.11.2026) | po 3 | 3 min | nie | `lista-1-0-2.md` krok 6 |
| 7 | **„What’s New in This Version”** — 33 lokalizacje: K uruchamia `asc-metadane` w trybie `podglad` (tylko odczyt), potem `zapis`; źródło: `co-nowego-1-0-3.store.json` + `en.store.json`. Zatwierdzenie `release` przy każdym trybie. **Ręcznie, jeśli workflow niedostępny:** wklej tekst z pliku (limit 4000 znaków) | po 6 | 5 min | **tak** (zapis) | `lista-1-0-2.md` krok 7 |
| 8 | **Notatka dla App Review:** zastąp pole „Notes” treścią `notatka-recenzja-1-0-3.txt` (3975 B / 4000 B) | po 6 | 3 min | nie | `lista-1-0-2.md` krok 8 |
| 9 | **Wybierz build <N>** w wersji 1.0.3 (Build → „+”); „Missing Compliance” → NO (`ITSAppUsesNonExemptEncryption: false`) | po 5 i przetworzeniu przez Apple | 3 min | nie | `lista-1-0.md` E16 |
| 10 | **Zrzuty:** wersja dziedziczy zrzuty poprzedniej (zweryfikuj w ASC); nowe zrzuty — osobna decyzja (rola 11) | po 6 | 2 min | nie | `lista-1-0-1.md` krok 8 |
| 11 | **Sposób wydania:** „Manually release this version” (rekomendacja; jak 1.0, 1.0.1) | przy 9 | 1 min | nie | `lista-1-0.md` F6 |
| 12 | **Przegląd Draft Submissions** (wersja 1.0.3 + build <N>; produkty bez zmian) | po 7–11 | 3 min | nie | `lista-1-0.md` F3 |
| 13 | **Warunek przed Submit:** protokół <N> wypełniony słowami właściciela (krok 4) i `node scripts/jakosc/bramka-przypadki-uzycia.mjs recenzja <N>` kod 0 (K sprawdza; **bez wyjątków**) | po 4 | 0 | nie | zasada wspólna 22 |
| 14 | **Zgoda na wysłanie do recenzji** (słowa i data do `dziennik.md`) | po 12 i 13 | 1 min | **tak** | `lista-1-0.md` F2 |
| 15 | **„Submit for Review”** (Draft Submissions → Submit) | po 14 | 5 min | **tak (14)** | `lista-1-0.md` F3 |
| 16 | **Po akceptacji** (zwykle do 48 h): „Release this version” (wydanie ręczne) | po akceptacji | 2 min | **tak** | `lista-1-0.md` F6 |
| 17 | **Po wydaniu:** wiersz „Wydanie 1.0.3 (<N>)” w `dziennik.md`; linia „Etap” w `CLAUDE.md` z datą; usuń regułę gałęzi wydania w `release` | po 16 | 5 min | nie | `lista-1-0.md` F7 |

## 6. Szacunki

- **Czas agenta (K):** (a) i (b) ≈ 30–60 min pracy agenta (czekanie na macOS 2–4 h); przebieg „Jakość · iOS” na SHA wydania ≈ 100 min macOS (+ powtórka przy każdej zmianie SHA); odczyt wyników i zapis w dzienniku ≈ 20 min; złożenie rozszerzonego „What’s New” wykonane w WY5 (P-1239).
- **Czas właściciela:** suma kolumny „Czas W” ≈ 90–150 min [OCENA], z tego test F ok. 55–65 min (z obowiązkowym blokiem 1.0.2, P-1239); zgody: 2, 3, 7, 14, 15, 16.
- **Czekanie:** maszyny macOS (zwykle brak 14:00–23:00 UTC), przetwarzanie buildu przez Apple, recenzja Apple do ok. 48 h, odpowiedź właściciela na test F.

## 7. Niesprawdzone i otwarte

- `PRZESUNIECIE` (zmienna repo) agent odczytać nie może — wartość 1000 wynika z zgodności run 26 → 1261 `[DO USTALENIA, jeśli zmieniona po 29.11]`.
- Stan rekordu wersji w ASC (czy „1.0.2” istnieje) — niedostępny dla agenta.
- Dostarczenie plików Word korpusu na telefon właściciela (protokół, „Przygotowanie”).
- Wynik cz. 3 „Jakość · iOS” na ed17cd43 (attempt 4) i bramka e2e na SHA wydania — niepewne (WG-39); nie uruchamiano.
- Przegląd AI części 1.0.3 wykonany w WY5 (P-1240); część 1.0.2 = przegląd z WY3; przegląd człowieka tłumaczeń — brak `[DO USTALENIA]`.

## Źródła

`docs/zakres-1-0-3.md`, `docs/wydanie/lista-1-0-2.md`, `lista-1-0.md`, `docs/jakosc/test-fizyczny/1261.md`, `1281.md`, `wyjatki.json`, `scripts/jakosc/bramka-przypadki-uzycia.mjs`, `scripts/wydanie/testflight.mjs`, `.github/workflows/testflight.yml` (w tym wersja z gałęzi `claude/proba-u7b-2026-11-30` @ 88fd23ee), `docs/adr/0038*.md` pkt 6–7, `docs/decyzje.md` P-1151, P-1186, P-1192, P-1207 (gałąź próby), Actions API `list_workflow_runs testflight.yml` i tagi `v*-b*` (odczyt 2026-12-03), `docs/jakosc/es6-e2e.md`, `docs/fakty-wlasciciela.md`.
