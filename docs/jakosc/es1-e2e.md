# ES1 — czerwone E2E na kodzie 1.0.2 (run 46158712047, 4e41611a): diagnoza i poprawki scenariuszy

Sesja ES1 (rola 07-jakosc, tryb fix, moduł e2e-mobilne; KO-252), 2026-11-28. Gałąź `claude/es1-e2e-1-0-2-2026-11-28` od `3706f1f5` (kandydat 1.0.2: kod 4e41611a + tłumaczenia + JQ1 + WY3). Kod aplikacji nietknięty (`git diff --exit-code 3706f1f5 -- src app modules` = 0). Decyzje: P-1157…P-1160.

Dowody: dzienniki zadań e2e cz. 1–4 iPhone i iPad (pobrane przez MCP do scratchpada sesji), artefakty `e2e-czesc-1…4-iphone` (15272867661, 15273766194, 15272454838, 15273480734; ≈ 1 GB — repo publiczne, nie commitowane), junit + `commands.json` + zrzuty kroków.

## Wynik w jednym akapicie

W 1. podejściu czerwonych było **97 ze 114 scenariuszy iPhone** (cz. 1: 23, w tym 2 w kroku AX5; cz. 2: 24; cz. 3: 25; cz. 4: 25; zielone 17), na iPadzie **8 z 8** (job zielony, bo iPad jest informacyjny). **94 porażki to (a) — oczekiwany skutek ZM-21**: nowy licznik startuje w „rząd w trakcie”, więc liczba = skończone + 1; 68 scenariuszy (z 74, które go wołają) pada już we wspólnym `e2e/scenariusze/subflows/projekt-roboczy.yaml:9` („+1 → 1”, jest 2). **(b) realna regresja: 1 zaobserwowana (R1, PU-353) + 1 z kodu (R3, licznik oczek)** — zgłoszone koordynatorowi od razu, bez zmian kodu. **(c) maszyna: 0** (junit i `commands.json` są przy każdej porażce; 32 ponowienia P-091 9a też czerwone, tą samą asercją). **(d) wada scenariusza: 2** (92/PU-112, 111/PU-138, stałe od DG3).

## Regresje dla 08 (b)

| ID | Dowód | Skutek dla użytkownika | Test najpierw czerwony (propozycja) |
|---|---|---|---|
| R1 | scen. 123 krok 12, zrzut `step-012-assertCondition-current_row.png`: karta “Pierwszy licznik” “1 / row”; `src/ekrany/Dzis.tsx:121` (`licznik.jednostka` / `dzis.gotowe` bez `znaczenie`), liczba `:92` = dziergany; wymaganie `docs/design/1-0-2.md:21,29` (“1 · rząd w trakcie”) | każdy nowy użytkownik: “1 row” przed pierwszym rzędem; karta projektu w “w trakcie” mówi “2 rows done” przy 1 skończonym (fałszywe zdanie) | RNTL `Dzis`: pierwszy licznik `w_trakcie`, skończone 0 → “1” + “current row”; karta projektu `w_trakcie`, skończone 1 → “2” + “current row”, bez “rows done”; E2E 123 (już czerwony) |
| R3 | z kodu (scen. 54 padł wcześniej, w `projekt-roboczy`): `znaczenieNowegoLicznika` `src/dane/repozytoria/liczniki.ts:194-199` bez filtra rodzaju (wołane w `src/przypadki-uzycia/licznik.ts:194`), `src/ekrany/Licznik.tsx:86` liczy dziergany bez względu na rodzaj; menu oczek bez “What the number shows” (`src/ekrany/MenuProjektu.tsx:36`) | licznik oczek dodany w projekcie pokazuje “6 stitches” po 5 stuknięciach, bez sposobu zmiany | `tests/dane`: `dodajLicznik({ rodzaj: 'oczka' })` w projekcie z licznikiem `w_trakcie` → wartość wyświetlana = liczba plusów; E2E 54 (oczekuje 5) |

Wstępne PYTANIE R2 (wpis wartości w „w trakcie”) wycofane: pole ma etykietę „Rows already finished”, więc wpis = skończone, liczba = wpis + 1 (P-1159).

## Poprawki scenariuszy (a) i (d)

- **(a) P-1157:** każda asercja `licznik-wartosc` / `dzis-wartosc` +1 (wartość oczekiwana zmieniona, żadna asercja nie zniknęła); `projekt-roboczy.yaml` 2/1; `wpisz-wartosc.yaml` `${Number(WARTOSC) + 1}`; `dzien-z-robotka` WARTOSC +1 (05, 13); `pomiar-pieciu` OD 7/12/17 (31, 122); `licznik-teraz-rzad` w 01, 03, 18 → `assertNotVisible` + podpis „current row” (w „w trakcie” linii nie ma, `src/ekrany/Licznik.tsx:133`); 56 i 67 odwrócone: najpierw “w trakcie” (13, “current row”, powtórzenie 2 / rząd 5), potem ••• → “Rows finished” (12 i “row 13”; w 67 13 i “row 14”). Komentarz ZM-21 (P-1157) na końcu każdego zmienionego pliku (numery linii bez zmian). Odwołania `plik:linia` w `docs/jakosc/przypadki-uzycia.md` przeliczone tam, gdzie linie się przesunęły (01, 03, 54, 56, 67, 92, 111 i in.; bramka `tests/jakosc/bramka-przypadki-uzycia.test.ts` zielona). Testy struktury scenariuszy `tests/jakosc/e2e-noc-2026-11-02.test.ts`: NOC-2 wartości 34 (“0”→“1”) i 61 (“2”→“3”), NOC-3 kolejność 67 odwrócona (najpierw “w trakcie”, potem “Rows finished”) — na starym 67 NOC-3 pada (1 failed), na nowym przechodzi. Tak samo wartości w testach struktury `tests/jakosc/e2e-bx18-scenariusze.test.ts` (95; symulacja 31/122 startuje od 1), `e2e-kruchosc-145.test.ts` (29) i `e2e-scenariusz-04-kontrola-a1.test.ts` (04) — na kopii bazowej scenariuszy te testy padały (5 porażek w 1. przebiegu verify po zmianie scenariuszy, przed poprawką testów), po poprawce `npx jest tests/jakosc` 1075/1075.
- **Licznik oczek (54):** bez przesunięcia — oczekiwane 5 po 5 stuknięciach; czerwony = R3.
- **(d) P-1158:** 92 `scrollUntilVisible nav-wstecz UP` przed „Back” (Back w ScrollView Ustawień, `src/ekrany/Ustawienia.tsx:93-94`); 111 `scrollUntilVisible` do „Show ›” przed asercją „pod opisem”.

## Czego ES1 nie sprawdziła (do następnego przebiegu iOS)

- Maestro nie biegnie w Linuksie: przesunięcia są wyliczone z reguły (skończone + 1), nie uruchomione. Pierwsza porażka w każdym scenariuszu zasłaniała dalsze asercje, więc teksty liczone ze skończonych zostały bez zmian: baner “Removed 3 rows. Back to 1.” (`src/kompozycja/licznik.ts:303` bierze skończone, a liczba pokazuje 2 — możliwa niespójność tekstu, P2, do 04), “N of 40 rows”, historia “3 → 5”, “Rows.*20 rows”, cel części przy 40 (34), licznik całości (58). Następny przebieg pokaże, które z nich też są (a).
- **Scen. 100 (PU-008), panel ZA1 „stroke mismatches: N”:** scenariusz padł w `projekt-roboczy` (krok przed wzorem), panel nieosiągnięty — N nieodczytane; hipoteza ZA1 nierozstrzygnięta do następnego przebiegu.
- PU-168 (95): po poprawce (a) wróci znana wada scenariusza z DG4 (centrum powiadomień nie zamyka się).
- Uwaga P2 (poza zakresem, workflow): ponowienie P-091 9a objęło 32 porażki asercji licznika, bo plan części szuka „własnej asercji licznika” tylko w pliku scenariusza, nie w podprzepływie (`projekt-roboczy.yaml`).

## Tabela porażek (1. podejście; ponowienia `.ponowienie` — ta sama asercja)

| Część | Scenariusz | Krok (commands.json) | Asercja | Zrzut kroku (artefakt `e2e-czesc-N-iphone`) | Klasa | Uwagi |
|---|---|---|---|---|---|---|
| 3 | `01-nfr-pie-001-pierwsze-liczenie` | 37 | ".*row 3", id: licznik-teraz-rzad is visible | `01-nfr-pie-001-pierwsze-liczenie/…/screenshots/step-037-assertCondition-row_3.png` | a (ZM-21) | licznik-teraz-rzad ukryty w „w trakcie” |
| 4 | `03-br-lic-001-s2-pierwszy-rzad-jednym-stuknieciem` | 11 | "0", id: dzis-wartosc is visible | `03-br-lic-001-s2-pierwszy-rzad-jednym-stuknieciem/…/screenshots/step-011-assertCondition-0.png` | a (ZM-21) |  |
| 4 | `04-br-lic-002-s1-plus-minus-cofnij` | 11 | "0", id: licznik-wartosc is visible | `04-br-lic-002-s1-plus-minus-cofnij/…/screenshots/step-011-assertCondition-0.png` | a (ZM-21) |  |
| 4 | `05-br-zak-006-s1-limit-zawczasu` | 19 | "1", id: licznik-wartosc is visible | `05-br-zak-006-s1-limit-zawczasu/…/screenshots/step-019-assertCondition-1.png` | a (ZM-21) |  |
| 1 | `06-br-zak-001-s1-zakup-przywrocenie` | 19 | "1", id: licznik-wartosc is visible | `06-br-zak-001-s1-zakup-przywrocenie/…/screenshots/step-019-assertCondition-1.png` | a (ZM-21) |  |
| 2 | `07-p-089-3a-uczciwe-zasady` | 19 | "1", id: licznik-wartosc is visible | `07-p-089-3a-uczciwe-zasady/…/screenshots/step-019-assertCondition-1.png` | a (ZM-21) |  |
| 4 | `08-br-dan-006-s1-eksport-import` | 24 | "2", id: licznik-wartosc is visible | `08-br-dan-006-s1-eksport-import/…/screenshots/step-024-assertCondition-2.png` | a (ZM-21) |  |
| 1 | `09-adr-0019-start-awaryjny` | 19 | "1", id: licznik-wartosc is visible | `09-adr-0019-start-awaryjny/…/screenshots/step-019-assertCondition-1.png` | a (ZM-21) |  |
| 1 | `10-nfr-dan-002-kazda-zmiana-trwala` | 19 | "1", id: licznik-wartosc is visible | `10-nfr-dan-002-kazda-zmiana-trwala/…/screenshots/step-019-assertCondition-1.png` | a (ZM-21) |  |
| 4 | `100-pu-008-zakreslenie-widac-od-razu-cofnij-ostatnia-kreske` | 21 | "1", id: licznik-wartosc is visible | `100-pu-008-zakreslenie-widac-od-razu-cofnij-ostatnia-kreske/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) | panel ZA1 nieosiągnięty |
| 4 | `101-pu-296-gumka-zmazuje-jedno-zakreslenie` | 21 | "1", id: licznik-wartosc is visible | `101-pu-296-gumka-zmazuje-jedno-zakreslenie/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 1 | `102-pu-292-przywroc-usuniety-wzor-z-zakresleniami` | 21 | "1", id: licznik-wartosc is visible | `102-pu-292-przywroc-usuniety-wzor-z-zakresleniami/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 3 | `103-pu-066-znacznik-stukniecie-przytrzymanie-obrot-restart` | 21 | "1", id: licznik-wartosc is visible | `103-pu-066-znacznik-stukniecie-przytrzymanie-obrot-restart/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 3 | `104-pu-067-notatka-przy-rzedzie` | 21 | "1", id: licznik-wartosc is visible | `104-pu-067-notatka-przy-rzedzie/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 3 | `105-pu-071-ekrany-poza-wzorem-zostaja-w-pionie` | 27 | "0", id: licznik-wartosc is visible | `105-pu-071-ekrany-poza-wzorem-zostaja-w-pionie/…/screenshots/step-027-assertCondition-0.png` | a (ZM-21) |  |
| 2 | `107-pu-288-udostepnij-zdjecie-arkusz-systemowy-i-powrot` | 21 | "1", id: licznik-wartosc is visible | `107-pu-288-udostepnij-zdjecie-arkusz-systemowy-i-powrot/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 1 | `108-pu-044-cel-dnia-na-liscie-i-projekcie-projekt-z-terminem-wyzej` | 26 | "0", id: licznik-wartosc is visible | `108-pu-044-cel-dnia-na-liscie-i-projekcie-projekt-z-terminem-wyzej/…/screenshots/step-026-assertCondition-0.png` | a (ZM-21) |  |
| 3 | `109-pu-291-zmien-nazwe-wzoru-tytul-grupa-pusta-nazwa` | 21 | "1", id: licznik-wartosc is visible | `109-pu-291-zmien-nazwe-wzoru-tytul-grupa-pusta-nazwa/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 4 | `11-br-dan-001-s1-baza-bez-sieci` | 19 | "1", id: licznik-wartosc is visible | `11-br-dan-001-s1-baza-bez-sieci/…/screenshots/step-019-assertCondition-1.png` | a (ZM-21) |  |
| 1 | `111-pu-138-ax5-przewodnik-i-zebatka-nad-tytulem` | 19 | id: przewodnik-f-kontynuuj-pokaz, Below id: przewodnik-f-kontynuuj-opis is visible | `111-pu-138-ax5-przewodnik-i-zebatka-nad-tytulem/…/screenshots/step-019-assertCondition-przewodnik-f-kontynuuj-p.png` | d |  |
| 3 | `118-pu-175-jezyk-de-i-ja-tytuly-przyciski-przypomnienie-pro` | 21 | "1", id: licznik-wartosc is visible | `118-pu-175-jezyk-de-i-ja-tytuly-przyciski-przypomnienie-pro/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 1 | `119-pu-057-word-bez-pustej-strony-na-koncu-trzy-pliki` | 21 | "1", id: licznik-wartosc is visible | `119-pu-057-word-bez-pustej-strony-na-koncu-trzy-pliki/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 2 | `12-br-zak-006-s4-bez-oferty-w-pracy` | 9 | "1", id: dzis-wartosc is visible | `12-br-zak-006-s4-bez-oferty-w-pracy/…/screenshots/step-009-assertCondition-1.png` | a (ZM-21) |  |
| 4 | `120-pu-135-ax5-licznik-dzis-historia-ustawienia-oczko-pro-licencje` | 21 | "1", id: licznik-wartosc is visible | `120-pu-135-ax5-licznik-dzis-historia-ustawienia-oczko-pro-licencje/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 2 | `121-pu-135-ax5-wzor-z-notatka-tytul-karta-worda-projekt` | 21 | "1", id: licznik-wartosc is visible | `121-pu-135-ax5-wzor-z-notatka-tytul-karta-worda-projekt/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 3 | `122-nfr-wyd-001-reakcja-licznika-bez-panelu-wejscia` | 13 | "1", id: licznik-wartosc is visible | `122-nfr-wyd-001-reakcja-licznika-bez-panelu-wejscia/…/screenshots/step-013-assertCondition-1.png` | a (ZM-21) |  |
| 2 | `123-pu-353-pierwszy-licznik-rzad-w-trakcie` | 12 | "current row" is visible | `123-pu-353-pierwszy-licznik-rzad-w-trakcie/…/screenshots/step-012-assertCondition-current_row.png` | b (R1) |  |
| 1 | `124-pu-358-krok-plus-dwa` | 26 | "0", id: licznik-wartosc is visible | `124-pu-358-krok-plus-dwa/…/screenshots/step-026-assertCondition-0.png` | a (ZM-21) |  |
| 3 | `13-kp-10-zakup-tylko-po-dzialaniu` | 20 | "1", id: licznik-wartosc is visible | `13-kp-10-zakup-tylko-po-dzialaniu/…/screenshots/step-020-assertCondition-1.png` | a (ZM-21) |  |
| 4 | `14-br-lic-004-s4-gest-od-krawedzi` | 19 | "1", id: licznik-wartosc is visible | `14-br-lic-004-s4-gest-od-krawedzi/…/screenshots/step-019-assertCondition-1.png` | a (ZM-21) |  |
| 3 | `15-br-lic-015-s2-przypomnienie-zegarek` | 21 | "1", id: licznik-wartosc is visible | `15-br-lic-015-s2-przypomnienie-zegarek/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 1 | `17-br-prj-003-s1-zdjecie-etykiety` | 21 | "1", id: licznik-wartosc is visible | `17-br-prj-003-s1-zdjecie-etykiety/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 2 | `18-br-prj-011-s1-start-po-zamknieciu` | 21 | "1", id: licznik-wartosc is visible | `18-br-prj-011-s1-start-po-zamknieciu/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 2 | `19-br-prj-011-s2-powrot-z-innej-aplikacji` | 19 | "1", id: licznik-wartosc is visible | `19-br-prj-011-s2-powrot-z-innej-aplikacji/…/screenshots/step-019-assertCondition-1.png` | a (ZM-21) |  |
| 4 | `20-br-prj-016-s2-powrot-po-przerwie` | 21 | "1", id: licznik-wartosc is visible | `20-br-prj-016-s2-powrot-po-przerwie/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 3 | `21-br-wzr-001-s1-pdf-z-plikow` | 21 | "1", id: licznik-wartosc is visible | `21-br-wzr-001-s1-pdf-z-plikow/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 2 | `22-br-wzr-002-s1-zdjecie-strony` | 21 | "1", id: licznik-wartosc is visible | `22-br-wzr-002-s1-zdjecie-strony/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 1 | `23-br-wzr-005-s1-poziomo-na-stojaku` | 21 | "1", id: licznik-wartosc is visible | `23-br-wzr-005-s1-poziomo-na-stojaku/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 3 | `24-br-wzr-007-s1-strona-www-bez-sieci` | 21 | "1", id: licznik-wartosc is visible | `24-br-wzr-007-s1-strona-www-bez-sieci/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 3 | `25-br-wzr-007-s2-plik-word` | 21 | "1", id: licznik-wartosc is visible | `25-br-wzr-007-s2-plik-word/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 2 | `26-br-wzr-008-s1-zakreslenie` | 26 | "0", id: licznik-wartosc is visible | `26-br-wzr-008-s1-zakreslenie/…/screenshots/step-026-assertCondition-0.png` | a (ZM-21) |  |
| 2 | `27-br-wzr-008-s3-przewijanie-bez-zakreslacza` | 26 | "0", id: licznik-wartosc is visible | `27-br-wzr-008-s3-przewijanie-bez-zakreslacza/…/screenshots/step-026-assertCondition-0.png` | a (ZM-21) |  |
| 1 | `28-nfr-off-001-bez-sieci` | 24 | "0", id: licznik-wartosc is visible | `28-nfr-off-001-bez-sieci/…/screenshots/step-024-assertCondition-0.png` | a (ZM-21) |  |
| 4 | `29-nfr-dos-001-voiceover` | 22 | "1", id: licznik-wartosc is visible | `29-nfr-dos-001-voiceover/…/screenshots/step-022-assertCondition-1.png` | a (ZM-21) |  |
| 1 | `30-nfr-dos-002-duzy-tekst` | 21 | "1", id: licznik-wartosc is visible | `30-nfr-dos-002-duzy-tekst/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 4 | `31-nfr-wyd-001-reakcja-licznika` | 19 | "1", id: licznik-wartosc is visible | `31-nfr-wyd-001-reakcja-licznika/…/screenshots/step-019-assertCondition-1.png` | a (ZM-21) |  |
| 3 | `32-nfr-sys-001-nowy-ios` | 19 | "1", id: licznik-wartosc is visible | `32-nfr-sys-001-nowy-ios/…/screenshots/step-019-assertCondition-1.png` | a (ZM-21) |  |
| 3 | `33-br-prj-001-s1-nowy-projekt-z-czesciami` | 69 | "1", id: licznik-wartosc is visible | `33-br-prj-001-s1-nowy-projekt-z-czesciami/…/screenshots/step-069-assertCondition-1.png` | a (ZM-21) |  |
| 2 | `34-br-lic-011-s1-nastepna-czesc-blizniak` | 21 | "1", id: licznik-wartosc is visible | `34-br-lic-011-s1-nastepna-czesc-blizniak/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 2 | `35-br-dni-005-s1-termin-cel-dnia` | 21 | "1", id: licznik-wartosc is visible | `35-br-dni-005-s1-termin-cel-dnia/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 4 | `36-br-dan-008-s1-usun-przywroc-z-kosza` | 21 | "1", id: licznik-wartosc is visible | `36-br-dan-008-s1-usun-przywroc-z-kosza/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 1 | `37-p-191-stoper-start-pauza-stop` | 21 | "1", id: licznik-wartosc is visible | `37-p-191-stoper-start-pauza-stop/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 1 | `38-br-prj-013-s1-korekta-sesji` | 21 | "1", id: licznik-wartosc is visible | `38-br-prj-013-s1-korekta-sesji/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 4 | `42-p-191-zdjecie-usun` | 21 | "1", id: licznik-wartosc is visible | `42-p-191-zdjecie-usun/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 4 | `43-br-prj-015-s2-udostepnienie-karty` | 21 | "1", id: licznik-wartosc is visible | `43-br-prj-015-s2-udostepnienie-karty/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 2 | `45-br-wzr-005-s3-obrot-strona-licznik` | 21 | "1", id: licznik-wartosc is visible | `45-br-wzr-005-s3-obrot-strona-licznik/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 3 | `48-br-dan-002-s3-icloud-wylaczony` | 11 | "1", id: licznik-wartosc is visible | `48-br-dan-002-s3-icloud-wylaczony/…/screenshots/step-011-assertCondition-1.png` | a (ZM-21) |  |
| 3 | `49-nfr-dan-003-konflikt-icloud` | 11 | "1", id: licznik-wartosc is visible | `49-nfr-dan-003-konflikt-icloud/…/screenshots/step-011-assertCondition-1.png` | a (ZM-21) |  |
| 1 | `52-p-230-skrzynka-rozszerzenia` | 21 | "1", id: licznik-wartosc is visible | `52-p-230-skrzynka-rozszerzenia/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 2 | `53-p-282-word-tabela-obraz` | 21 | "1", id: licznik-wartosc is visible | `53-p-282-word-tabela-obraz/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 2 | `54-br-lic-006-s1-drugi-licznik` | 21 | "1", id: licznik-wartosc is visible | `54-br-lic-006-s1-drugi-licznik/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) | po poprawce oczekiwane czerwone na R3 (oczka) |
| 1 | `55-br-lic-007-s1-powtorzenie` | 21 | "1", id: licznik-wartosc is visible | `55-br-lic-007-s1-powtorzenie/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 3 | `56-br-lic-012-s1-znaczenie-liczby` | 26 | "0", id: licznik-wartosc is visible | `56-br-lic-012-s1-znaczenie-liczby/…/screenshots/step-026-assertCondition-0.png` | a (ZM-21) | odwrócony kierunek |
| 3 | `57-br-prj-002-s1-notatka-przy-liczniku` | 21 | "1", id: licznik-wartosc is visible | `57-br-prj-002-s1-notatka-przy-liczniku/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 4 | `58-br-lic-018-s1-licznik-calosci` | 21 | "1", id: licznik-wartosc is visible | `58-br-lic-018-s1-licznik-calosci/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 4 | `59-br-dni-004-s1-postep-w-procentach` | 21 | "1", id: licznik-wartosc is visible | `59-br-dni-004-s1-postep-w-procentach/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 3 | `60-br-prj-004-s1-drut-mm-i-us` | 21 | "1", id: licznik-wartosc is visible | `60-br-prj-004-s1-drut-mm-i-us/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 3 | `61-br-prj-007-s1-zrob-taka-sama` | 21 | "1", id: licznik-wartosc is visible | `61-br-prj-007-s1-zrob-taka-sama/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 3 | `62-br-wzr-003-s1-znacznik-idzie-z-licznikiem` | 21 | "1", id: licznik-wartosc is visible | `62-br-wzr-003-s1-znacznik-idzie-z-licznikiem/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 1 | `63-br-dan-010-s1-zglos-problem-podglad` | 21 | "1", id: licznik-wartosc is visible | `63-br-dan-010-s1-zglos-problem-podglad/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 4 | `64-br-dni-001-s1-kalendarz-dzien-podsumowanie` | 21 | "1", id: licznik-wartosc is visible | `64-br-dni-001-s1-kalendarz-dzien-podsumowanie/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 2 | `65-br-dan-012-s1-prosba-o-ocene` | 21 | "1", id: licznik-wartosc is visible | `65-br-dan-012-s1-prosba-o-ocene/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 4 | `66-br-dan-006-s3-zastap-kopia-przed` | 19 | "1", id: licznik-wartosc is visible | `66-br-dan-006-s3-zastap-kopia-przed/…/screenshots/step-019-assertCondition-1.png` | a (ZM-21) |  |
| 4 | `67-br-lic-012-s1-podpis-w-pasku-wzoru` | 21 | "1", id: licznik-wartosc is visible | `67-br-lic-012-s1-podpis-w-pasku-wzoru/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) | odwrócony kierunek |
| 3 | `68-br-zak-004-s1-polityka-prywatnosci-w-ustawieniach` | 21 | "1", id: licznik-wartosc is visible | `68-br-zak-004-s1-polityka-prywatnosci-w-ustawieniach/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 2 | `69-p-687-przewodnik-z-dzis-pokaz` | 21 | "1", id: licznik-wartosc is visible | `69-p-687-przewodnik-z-dzis-pokaz/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 2 | `71-pu-198-historia-dzien-projekt-wstecz` | 21 | "1", id: licznik-wartosc is visible | `71-pu-198-historia-dzien-projekt-wstecz/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 4 | `72-pu-200-licznik-z-listy-projektow-wstecz` | 21 | "1", id: licznik-wartosc is visible | `72-pu-200-licznik-z-listy-projektow-wstecz/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 4 | `73-pu-202-wzor-zrodla-wstecz` | 21 | "1", id: licznik-wartosc is visible | `73-pu-202-wzor-zrodla-wstecz/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 1 | `74-pu-205-arkusz-cel-anuluj` | 21 | "1", id: licznik-wartosc is visible | `74-pu-205-arkusz-cel-anuluj/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 1 | `75-pu-209-nowy-projekt-zapisz-anuluj` | 21 | "1", id: licznik-wartosc is visible | `75-pu-209-nowy-projekt-zapisz-anuluj/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 3 | `76-pu-211-wloczka-w-projekcie` | 21 | "1", id: licznik-wartosc is visible | `76-pu-211-wloczka-w-projekcie/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 2 | `77-pu-217-usun-wszystko-anuluj-potwierdz` | 21 | "1", id: licznik-wartosc is visible | `77-pu-217-usun-wszystko-anuluj-potwierdz/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 2 | `78-pu-219-sesje-wstecz` | 21 | "1", id: licznik-wartosc is visible | `78-pu-219-sesje-wstecz/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 1 | `80-pu-226-kalkulator-probki-wstecz` | 21 | "1", id: licznik-wartosc is visible | `80-pu-226-kalkulator-probki-wstecz/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 2 | `81-pu-228-podglad-zdjecia-zamknij` | 21 | "1", id: licznik-wartosc is visible | `81-pu-228-podglad-zdjecia-zamknij/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 3 | `86-pu-107-przewodnik-kroki-licznik-i-wzor` | 21 | "1", id: licznik-wartosc is visible | `86-pu-107-przewodnik-kroki-licznik-i-wzor/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 1 | `90-pu-334-jezyk-wyslany-do-zegarka-niemiecki` | 21 | "1", id: licznik-wartosc is visible | `90-pu-334-jezyk-wyslany-do-zegarka-niemiecki/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 1 | `91-pu-290-dwa-wzory-przelaczanie-i-restart` | 21 | "1", id: licznik-wartosc is visible | `91-pu-290-dwa-wzory-przelaczanie-i-restart/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 4 | `92-pu-112-przewodnik-z-ustawien-pokaz-wraca-do-ustawien` | 31 | Element not found: Id matching regex: nav-wstecz | `92-pu-112-przewodnik-z-ustawien-pokaz-wraca-do-ustawien/…/screenshots/step-031-tapOnElement-nav-wstecz.png` | d |  |
| 4 | `93-pu-113-przewodnik-zegarek-i-ekran-blokady` | 21 | "1", id: licznik-wartosc is visible | `93-pu-113-przewodnik-zegarek-i-ekran-blokady/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 2 | `94-pu-322-dozywotnio-bez-planow-po-zakupie` | 19 | "1", id: licznik-wartosc is visible | `94-pu-322-dozywotnio-bez-planow-po-zakupie/…/screenshots/step-019-assertCondition-1.png` | a (ZM-21) |  |
| 3 | `95-pu-168-centrum-powiadomien-i-sterowania-bez-rzedu` | 19 | "1", id: licznik-wartosc is visible | `95-pu-168-centrum-powiadomien-i-sterowania-bez-rzedu/…/screenshots/step-019-assertCondition-1.png` | a (ZM-21) | dalej wada DG4 (centrum powiadomień) |
| 1 | `96-pu-170-stoper-po-powrocie-z-tla` | 21 | "1", id: licznik-wartosc is visible | `96-pu-170-stoper-po-powrocie-z-tla/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 4 | `97-pu-165-klawiatura-liczbowa-pole-i-zapisz` | 21 | "1", id: licznik-wartosc is visible | `97-pu-165-klawiatura-liczbowa-pole-i-zapisz/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 2 | `98-pu-180-linki-z-ustawien-i-ofert-opuszczaja-aplikacje` | 21 | "1", id: licznik-wartosc is visible | `98-pu-180-linki-z-ustawien-i-ofert-opuszczaja-aplikacje/…/screenshots/step-021-assertCondition-1.png` | a (ZM-21) |  |
| 2 | `99-pu-052-bez-prosb-o-powiadomienia-sledzenie-biblioteke` | 15 | "1", id: licznik-wartosc is visible | `99-pu-052-bez-prosb-o-powiadomienia-sledzenie-biblioteke/…/screenshots/step-015-assertCondition-1.png` | a (ZM-21) |  |
