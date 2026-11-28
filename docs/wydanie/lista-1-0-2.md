# Lista kroków właściciela do wydania 1.0.2 (rola 10 · WY3 · KO-251 · 2026-11-28)

**Po co 1.0.2.** Wydanie z funkcjami z `docs/zakres-1-0-2.md` (U1–U7 część A, U10; decyzja właściciela 2026-11-28): „−1” i „+2” na ekranie blokady i zegarku, krok „+2”, „Podpowiedz, gdy zapomnę +1”, „Zrealizuj kod”, domyślnie „Rząd, nad którym pracuję” dla nowych liczników, „Zdejmij z ekranu blokady”, poprawki (właściwa liczba po odblokowaniu, zakreślenia po cofnięciu). **Kod = 1.0.2 po JQ1 (ba89f648).** Ta sesja zmieniła tylko pola wersji (1.0.1 → 1.0.2) i dokumenty wydania; dowód: `docs/wydanie/1-0-2-roznica.md` (skrypt `scripts/wydanie/roznica-wersji.mjs`, test `tests/wydanie/roznica-wersji.test.ts`). Niezrobione w 1.0.2 (odłożone do 1.0.3, P-1127): forma B przypominacza i zwijanie karty po czasie — teksty sklepu ich nie obiecują.

**Stan tej sesji:** niczego nie wysłano do App Store Connect (ASC), żadnego workflowu nie uruchomiono, brak tagów, `main` nietknięty. Każdy krok „zgoda: tak” = osobne, wyraźne słowa właściciela na to jedno działanie (zasada roli 10 nr 2; zapis w `dziennik.md` robi koordynator).

**Gdzie szukano w Treningu (P-315):** repo `lkarwowski494/trening` poza zakresem tej sesji (dostęp tylko do `oczko`) — **nie odczytane**. Analogie wzięte z `docs/wydanie/lista-1-0.md` i `lista-1-0-1.md` tego repo, które same wskazują Trening: `48-zgloszenie-1-0.md` (Z-11, Z-22, Z-25a, Z-28, Z-31), `42-plan-wydania-1.0.md`, `39-lista-kontrolna-wydania.md`. Koordynator może je zweryfikować przed zgodami.

## Tożsamość buildu (KO-249, P-1151)

| Pole | Wartość | Dowód |
|---|---|---|
| Wersja | `1.0.2` (`app.json` `expo.version`; `package.json`, `package-lock.json` zgodne — `scripts/verify-native.mjs:33`) | `docs/wydanie/1-0-2-roznica.md` |
| Numer buildu | `run_number × 10 + run_attempt + PRZESUNIECIE` (`scripts/wydanie/testflight.mjs:21`; `PRZESUNIECIE` = zmienna repo, domyślnie 1000) | ostatni przebieg `testflight.yml` = run 24, attempt 1 → 24·10+1+1000 = **1241** (Actions run 45662990068, odczyt API 2026-11-28) |
| Przebieg bez wysyłki (a) | run **25**, attempt 1 → **1251** (nie trafia do TestFlight) | wyliczenie |
| Build z wysyłką (b) | run **26**, attempt 1 → **1261**; tag `v1.0.2-b1261` | wyliczenie; protokół F `docs/jakosc/test-fizyczny/1261.md` |

**Uwaga (ryzyko numeru):** numer zależy od liczby przebiegów `testflight.yml`. Każdy dodatkowy dispatch (także nieudany albo ponowiony: attempt 2 → ostatnia cyfra +1) przesuwa numer; wtedy `git mv docs/jakosc/test-fizyczny/1261.md …/<nowy>.md` i zmiana numeru w treści PRZED przebiegiem (b) (P-1151). `PRZESUNIECIE` agent odczytać nie może — wynik 1241 z runu 24 zgadza się z wartością 1000 [DO USTALENIA, jeśli ktoś ją zmienił od 25.11]. `kontrola-ipa.sh` przerwie przebieg, jeśli numer ≤ ostatni w ASC.

## Warunki wstępne (po stronie koordynatora — nie kroki właściciela)

| # | Warunek | Dowód / sposób | Stan |
|---|---|---|---|
| W1 | Różnica względem ba89f648 = tylko pola wersji i dokumenty | `node scripts/wydanie/roznica-wersji.mjs` kod 0 na HEAD | w `1-0-2-roznica.md` |
| W2 | Zielony „Jakość · iOS” na **tym samym SHA co build** | K: `workflow_dispatch` `jakosc-ios.yml`, `ref=claude/wy3-wydanie-1-0-2-2026-11-28`, `znacznik` = domyślny `[e2e-pelny]` (wyzwalacz `push` tego workflowu nie obejmuje gałęzi WY3, workflowu nie zmieniałem); odczyt: `node scripts/wydanie/testflight.mjs bramka lkarwowski494/oczko <SHA>`. Każdy nowy commit w gałęzi = powtórka | do zrobienia (K) |
| W3 | Gałąź dopuszczona w środowisku `release` | Settings → Environments → release → Deployment branches: dodać `claude/wy3-wydanie-1-0-2-2026-11-28` (agent reguł nie odczyta, API 403; reguła `claude/wydanie-1-0-1` z 1.0.1 mogła zostać — krok 1) | **[DO USTALENIA]** (W: krok 1) |
| W4 | Protokół F: poprzedni wysłany build (1241) zamknięty | `docs/jakosc/test-fizyczny/1241.md` (P-1153, słowa właściciela); kontrola 3 `bramka-przypadki` dla (a) i (b) czyta 1241 | w gałęzi |
| W5 | Protokół F **1261** — wyniki puste do słów właściciela | `1261.md` ma instrukcję 8 PU + PU-008; **nie blokuje (a) ani (b)**, blokuje wysyłkę do recenzji: `node scripts/jakosc/bramka-przypadki-uzycia.mjs recenzja 1261` musi dać kod 0 (kroki 7–8) | czeka na test F |

### Wejścia `testflight.yml` (dispatch REST z `ref`, P-319; niczego nie uruchomiłem)

Wspólne: `ref=claude/wy3-wydanie-1-0-2-2026-11-28`, SHA = HEAD gałęzi po W2 (żaden commit po przebiegu „Jakość · iOS”); `pomin_bramke_e2e` **nie** używać (zakaz polecenia WY3); awaria maszyny macOS → jedno ponowienie ręczne, potem diagnoza (CLAUDE.md) — uwaga: ponowienie zmienia numer (wyżej).

- **(a) przebieg bez wysyłki:** `bez_wysylki=true`, `pomin_bramke_e2e=false`, `powod=''` → budowa, podpis, kontrola `.ipa` (spójność wersji 1.0.2 w pakietach: `scripts/wydanie/kontrola-ipa.sh`), walidacja Apple; **bez** wysyłki i **bez** tagu; numer 1251. Zgoda W: tak (zatwierdzenie `release`).
- **(b) właściwy:** `bez_wysylki=false`, `pomin_bramke_e2e=false` → wysyłka do TestFlight, tag `v1.0.2-b1261`, mapa źródeł JS. Numer 1261. Zgoda W: tak, osobno od (a).
- **Bramka „Jakość · iOS” na SHA kandydata:** (a) i (b) zaczynają od zadania `bramka` (`testflight.mjs bramka`): zielony przebieg `jakosc-ios.yml` na dokładnie `GITHUB_SHA` (każde zadanie poza informacyjnymi success/skipped, ≥ 1 zielone e2e iPhone'a), potem `bramka-przypadki` (zestaw PU, katalog, protokół poprzedniego buildu).
- Maszyn macOS zwykle brak ok. 14:00–23:00 UTC (`docs/fakty-wlasciciela.md`); `jakosc-ios.yml` pełny ≈ 100 min macOS na przebieg + każdy z przebiegów (a), (b) ≈ 1–2 h [OCENA].

## Kroki właściciela (kolejność wynika z zależności)

Czas to szacunek [OCENA]. „Gdzie” — [App Store Connect → Oczko (Apple ID 6823678721)](https://appstoreconnect.apple.com/apps/6823678721).

| # | Krok | Kiedy | Czas W | Zgoda | Analogia |
|---|---|---|---|---|---|
| 1 | **Dopuść gałąź `claude/wy3-wydanie-1-0-2-2026-11-28`** w środowisku `release` ([Środowiska](https://github.com/lkarwowski494/oczko/settings/environments)); stara reguła `claude/wydanie-1-0-1` — usuń, jeśli jeszcze jest (otwarte od 1.0.1, `lista-1-0-1.md` krok 2). Po wydaniu 1.0.2 usuń regułę WY3 | przed (a) | 2 min | nie | `lista-1-0.md` D2 |
| 2 | **Zatwierdź `release` dla przebiegu (a)** (bez wysyłki), obejrzyj podsumowanie | po W2 (K wyzwala) | 3 min | **tak** (na (a)) | `lista-1-0.md` A1c |
| 3 | **Zatwierdź `release` dla przebiegu (b)** (wysyłka build 1261 do TestFlight) | po (a) zielonym | 3 min | **tak** (osobno) | `lista-1-0.md` A1c |
| 4 | **Zainstaluj 1261 z TestFlight i zrób test F** według instrukcji w `docs/jakosc/test-fizyczny/1261.md` (8 PU + PU-008; ok. 25 min aktywnie + 10 min czekania + opcjonalnie 2 h w tle); odpowiedź w formie „1 OK, 2 OK, … 6c karta została” — koordynator przepisze dosłownie. Zakres: tylko to, co zmienia 1.0.2 (`docs/fakty-wlasciciela.md`). Pozostałe pozycje klasy F (59 PU): wynik albo uzasadnienie pominięcia słowami właściciela przez koordynatora | po 3 i przetworzeniu przez Apple | 35–45 min | nie (to test) | `lista-1-0.md` A1/F1a |
| 5 | **Wygaś niepotrzebne buildy** w TestFlight (zostaw 1261; 1241 jest w sprzedaży) — by w kroku 8 nie wybrać złego | po 4 | 2 min | nie | `lista-1-0.md` E15, Trening Z-25a |
| 6 | **Utwórz wersję 1.0.2:** App Store → iOS App → „+ Version or Platform” → iOS → `1.0.2` (stan Prepare for Submission; 1.0.1 jest w sprzedaży od 26.11) | po 3 | 2 min | nie | `lista-1-0-1.md` krok 5 |
| 7 | **„What’s New in This Version”** — 33 lokalizacje: K uruchamia `asc-metadane` w trybie `podglad` (tylko odczyt), potem `zapis`; źródło: `docs/wydanie/metadane/co-nowego-1-0-2.store.json` (29 lokalizacji) + `en.store.json` (en-US/GB/AU/CA). Workflow działa z pliku na `main` (P-319; do sprawdzenia przez K, że `main` ma `asc-metadane.yml` — odczyt 2026-11-28: ma, SHA 36d37c82). Zawiera tylko pola z `*.store.json`; zapis nie usuwa. Zatwierdzenie `release` przy każdym trybie. **Ręcznie, jeśli workflow niedostępny:** wklej tekst z pliku do pola w ASC (limit 4000 znaków, zob. niżej) | po 6 | 5 min | **tak** (zapis) | `lista-1-0.md` E13, `lista-1-0-1.md` krok 6 |
| 8 | **Notatka dla App Review** (2.3.1(a): nowe funkcje opisane konkretnie): zastąp zawartość pola „Notes” treścią `docs/wydanie/metadane/notatka-recenzja-1-0-2.txt` (3992 B z limitu 4000 B; różnica względem `notatka-recenzja.txt`: akapit „New in this version (1.0.2)” i „+1 and −1 buttons” w Live Activity). Konta demo brak (brak logowania) | po 6 | 3 min | nie | `lista-1-0.md` E6 |
| 9 | **Wybierz build 1261** w wersji 1.0.2 (Build → „+”); jeśli „Missing Compliance” → NO (`ITSAppUsesNonExemptEncryption: false`, jak w 1.0 i 1.0.1) | po 5 i przetworzeniu przez Apple | 3 min | nie | `lista-1-0.md` E16 |
| 10 | **Zrzuty:** wersja 1.0.2 dziedziczy zrzuty 1.0.1 (zweryfikuj w ASC, że są); nowych zrzutów nie przygotowywano w WY3 — jeśli chcesz pokazać „−1”/„+2”, to osobna decyzja (rola 11, `asc-zrzuty`) | po 6 | 2 min | nie | `lista-1-0-1.md` krok 8 |
| 11 | **Sposób wydania:** „Manually release this version” (rekomendacja; jak 1.0 i 1.0.1) | przy 9 | 1 min | nie | `lista-1-0.md` E16, F6 |
| 12 | **Przegląd Draft Submissions** (wersja 1.0.2 + build 1261; produkty bez zmian — nie dołączać na nowo, chyba że ASC tego wymaga) | po 7–11 | 3 min | nie | `lista-1-0.md` F3 |
| 13 | **Warunek przed Submit:** protokół 1261 wypełniony słowami właściciela (krok 4) i `node scripts/jakosc/bramka-przypadki-uzycia.mjs recenzja 1261` kod 0 (K sprawdza) | po 4 | 0 | nie | zasada wspólna 22 |
| 14 | **Zgoda na wysłanie do recenzji** (słowa i data do `dziennik.md`) | po 12 i 13 | 1 min | **tak** | `lista-1-0.md` F2 |
| 15 | **„Submit for Review”** (Draft Submissions → Submit) | po 14 | 5 min | **tak (14)** | `lista-1-0.md` F3 |
| 16 | **Po akceptacji** (czas Apple, zwykle do 48 h): „Release this version” (wydanie ręczne) | po akceptacji | 2 min | **tak** | `lista-1-0.md` F6, 1.0.1 krok 15 |
| 17 | **Po wydaniu:** wiersz „Wydanie 1.0.2 (1261)” w `dziennik.md`; linia „Etap” w `CLAUDE.md` z datą; usuń regułę gałęzi WY3 w `release` (K/S) | po 16 | 5 min | nie | `lista-1-0.md` F7 |

## What’s New: limit i mechanizm

- **Limit:** „Limited to 4000 characters” — App Store Connect Help, „Platform version information” (`https://developer.apple.com/help/app-store-connect/reference/app-information/platform-version-information/`, odczyt surowego HTML `curl` 2026-11-28; cytat dosłowny z pola „What’s New in this Version”). Pole „isn't available for the first version … but required for all subsequent versions”. Teksty mają 324–945 znaków (najdłuższy fr-FR); test `tests/wydanie/co-nowego-1-0-2.test.ts` pilnuje ≤ 4000.
- **Mechanizm:** `scripts/asc/metadane.mjs` scala `releaseNotes` z `*.store.json` w `whatsNew` (pomijane przy pierwszej wersji); `co-nowego-1-0-2.store.json` zastąpił `co-nowego-1-0-1.store.json` (zmiana nazwy, test przeniesiony i rozszerzony).
- **Zgodność z 2.3.12:** wszystkie zmiany widoczne dla użytkownika wymienione (nie ogólnik); nic spoza kodu 1.0.2 (forma B i zwijanie karty po czasie — poza tekstem, P-1127).
- **Źródło twierdzeń:** `docs/zakres-1-0-2.md`, `docs/decyzje.md` P-1100…P-1107, P-1115, P-1127, P-1130…P-1135; napisy interfejsu dosłownie ze słowników aplikacji (test).

## Szacunki

- **Czas agenta (K/S):** przebiegi (a) i (b) ≈ 30–60 min pracy agenta (czekanie na macOS 2–4 h); odczyt wyników i zapis w dzienniku ≈ 20 min.
- **Czas właściciela:** suma kolumny „Czas W” ≈ 70–90 min [OCENA], z tego test F 35–45 min; zgody: 2, 3, 7, 14, 15, 16.
- **Czekanie:** maszyny macOS (zwykle brak 14:00–23:00 UTC), przetwarzanie buildu przez Apple, recenzja Apple do ok. 48 h.

## Źródła

`docs/wydanie/lista-1-0.md`, `lista-1-0-1.md`, `docs/zakres-1-0-2.md`, `.github/workflows/testflight.yml`, `.github/workflows/jakosc-ios.yml`, `.github/workflows/asc-metadane.yml`, `scripts/wydanie/testflight.mjs`, `scripts/wydanie/kontrola-ipa.sh`, `scripts/jakosc/bramka-przypadki-uzycia.mjs`, `docs/jakosc/test-fizyczny/1241.md`, `1261.md`, `docs/fakty-wlasciciela.md`, Actions API (`list_workflow_runs` `testflight.yml`, odczyt 2026-11-28).
