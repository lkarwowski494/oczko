// Jedyne miejsce liczb (docs/architektura/moduly.md, „Konfiguracja”). Wartości z decyzji; testy importują stąd parametry produktowe.
// Plik utworzyła rola 07 (E3) jako wartości z tabeli roli 05, bez logiki. Liczby treści (F-38, RD-11) są w docs/tresci/parametry.json (rola 06).
export const LIMIT_DNI_W_MIESIACU = 5; // dni; P-057 (D2)
export const PRZERWA_NOWEGO_DNIA_MS = 3_600_000; // ms; P-057 (D3)
export const OKNO_OFFLINE_PRO_MS = 7 * 86_400_000; // ms; P-103 (3a): pamięć Pro przy błędzie sklepu, 7 dni po `wygasa` (jak Trening)
export const SKLEP_LIMIT_MS = 1500; // ms; P-396 (M1-022): najdłuższe czekanie pierwszego ekranu na odczyt sklepu; potem pamięć offline, wynik sklepu później przez nasłuch
export const STRAZNIK_SERIA_ZDARZEN = 3; // liczba dodań; RD-17, P-047
export const STRAZNIK_OKNO_S = 2; // s; RD-17, P-047
export const KOSZ_DNI = 30; // dni; P-026
export const MM_NARZEDZIA_MIEJSCA = 3; // miejsca po przecinku rozmiaru drutu/szydełka w mm; tabele CYC mają 3,125 mm (DRT-M03125, SZD-M03125; M1-021)
export const KROK_MOTKA = 0.5; // motki; krok krokowca zużycia na karcie ukończenia (design-spec „Zużycie włóczki przy ukończeniu”, P-126 (2a))
export const KOPIA_PRZED_IMPORTEM_DNI = 30; // dni; ADR-0004
export const KOPIA_PRZED_IMPORTEM_MAKS = 2; // kopie `oczko-przed-importem-*` / `oczko-przed-usunieciem-*` w Documents/Backup (każdego rodzaju osobno), które nie są pierwszą kopią swojego dnia (ADR-0032 pkt 4); pierwsze kopie dni zostają do KOPIA_PRZED_IMPORTEM_DNI w granicach KOPIA_PRZED_IMPORTEM_BUDZET_B (ADR-0033)
export const KOPIA_PRZED_IMPORTEM_BUDZET_B = 2_000_000_000; // B na rodzaj (importem / usunieciem osobno); ADR-0033 (P-437, M1-090): ponad budżet usuwane najpierw najstarsze pierwsze kopie dni, chronione najnowsza i pierwsza kopia najstarszego dnia; [OCENA 05] z pomiaru R 21–474 MB i darmowego iCloud 5 GB
export const SESJA_MAKS_H = 8; // h; P-072 (7a)
export const SESJA_DNIA_MIN_MS = 60_000; // ms; P-195 Q3b: sesja stopera ≥ 1 min po korekcie czyni dzień dniem z robótką (czas w pełnych minutach)
export const WERSJA_SCHEMATU = 3; // schemat.sql (v2 = v1 + licznik.krok, migracja 0002, ZM-24; v3 = v2 + licznik.cel_oczek, migracja 0003, ZM-30, ADR-0039)
export const CEL_OCZEK_MAKS = 9999; // oczka; projekt 04 P-1193 (`docs/design/1-0-3.md` § U8-A: cel 1–9999, pole do 4 cyfr), ZM-30
export const WERSJA_FORMATU_ARCHIWUM = 1; // ADR-0004
export const ROZSZERZENIE_ARCHIWUM = '.oczko'; // ADR-0004
export const ZAPAS_MIEJSCA_EKSPORTU = 2; // × rozmiar; [OCENA] roli 05
export const BLEDY_MAKS_WIERSZY = 200; // wiersze; [OCENA] roli 05
export const OSTATNIE_BLEDY = 20; // wiersze `blad` w „Zgłoś problem” (zwykłym i z trybu awaryjnego); F-57, ADR-0018 (M1-082: jedno źródło)
export const DZIENNIK_BLAD_TEKST_MAKS = 4096; // znaki; ADR-0008 (3′) (fix-3 05): tekst uszkodzonej linii dziennika w `blad`
export const WERSJA_STANU = 3; // stan Live Activity i zegarka, moduly.md (v1 → v2: 08 partia 3, P-111 (3), P-129 Q7a; v2 → v3 `zablokowany`: 08 partia 4, N1, P-135 Q7a)
export const STAN_NAZWA_MAKS_ZNAKOW = 60; // znaki (punkty kodowe); [OCENA] roli 05 (Z07-12): ładunek < 4 KB (rejestr Apple 1b)
export const STAN_PRZYPOMNIENIA_MAKS = 3; // liczba; [OCENA] roli 05 (Z07-12)
export const STAN_PRZYPOMNIENIE_TEKST_MAKS = 40; // znaki; [OCENA] roli 05 (Z07-12)
export const ZEGAREK_PONOWIENIE_MS = 900_000; // ms; [OCENA] roli 05 (fix-4, P-135 Q2a): ponowna wysyłka niepotwierdzonej linii z kolejki zegarka (ADR-0009, 2026-10-26)
export const ZEGAREK_POTWIERDZENIA_MAKS = 256; // id; [OCENA] roli 05 (fix-4, P-135 Q2a): ostatnie potwierdzone id zegarka w kontekście aplikacji (ok. 9 KB)
export const ODSTEP_PROSBY_DNI = 14; // dni kalendarzowe; P-150 E2-1a (jak Trening REVIEW.MIN_GAP_DAYS; HIG: „a week or two between requests”)
export const PROSB_NA_WERSJE = 1; // prośby na wersję aplikacji; P-150 E2-1a (jak Trening); inna wartość wymaga licznika w zapisie (zmiana kontraktu)
export const PROG_DNI_PROSBY = 3; // różne dni z robótką łącznie z dziś, od których drugi moment prośby o ocenę (`wejscie_na_spokojny_ekran`) może paść; P-1246 (analogia Trening `REVIEW.MIN_WORKOUTS = 3`), [OCENA] bez źródła dziedzinowego
export const OPOZNIENIE_PROSBY_MS = 4000; // ms; P-1250 (04): tyle zakładka Projekty/Historia musi być widoczna, zanim drugi moment prośby o ocenę może paść; [OCENA] — Apple: „a few seconds” bez wartości
export const PARTIA_SYNCHRONIZACJI = 200; // wiersze na transakcję; [OCENA] roli 05
export const POCZEKALNIA_EKRANU_MS = 86_400_000; // ms (24 h); P-1080 (EB1): tyle linia +1 z ekranu blokady bez rodzica czeka w poczekalni na rodzica (od pierwszego przyjścia); potem dołącza do bieżącej głowy licznika (rząd nie ginie)
export const POCZEKALNIA_DNI = 7; // dni; P-110 (Q1a): rekord z iCloud dłużej w poczekalni → „niepełna historia” w Data and sync, rekord zostaje
export const ICLOUD_W_1_0 = false; // ZM-06 (P-218 Q5a, P-233): przełącznik iCloud w wydaniu dopiero po teście „rekord z telefonu widoczny na iPadzie”; zmienia koordynator
export const MIN_IOS = '18.0'; // P-070, ADR-0006
export const MIN_WATCHOS = '10.0'; // P-070, ADR-0006; zegarek 10.0 od 2026-11-15 (KO-061, P-819)
export const PROG_NIEUDANYCH_STARTOW = 2; // P-080 (interpretacja do weta), ADR-0019
export const KOPIE_RATUNKOWE_DNI = 30; // P-080, ADR-0020
export const PROG_BRAK_MIEJSCA_OTWARCIA_B = 1_000_000; // B; [OCENA 12] (M1-157, 12-niezawodnosc-505 (a), ADR-0020 (4)): nieudane otwarcie bazy z powodem `zapis` przy znanym wolnym miejscu poniżej progu = `brak_miejsca` (SQLITE_IOERR przy powiększaniu `-shm`)
export const WZOR_MAKS_MB = 200; // MB; [OCENA] roli 05 (Z07-17): największy plik wzoru (rozszerzenie i import); do korekty po pomiarze
export const ZDJECIA_WZORU_MAKS = 20; // zdjęcia; [OCENA] roli 05 (moduly.md „Kontrakt partii 6”): najwięcej zdjęć stron jednego wzoru — wybór z biblioteki i reguła aktywacji celu share (`targets/share/Info.plist`, zgodność: generuj-stale --check)
export const MINIATURA_PT = 96; // pt; [OCENA 08], plan 1.1 pkt 7: szerokość miniatury pierwszej strony w wierszu wzoru (W8)
export const RYSIK_PODPOWIEDZ_MS = 4000; // ms; [OCENA 08], P-284 (1) A: jak długo widać podpowiedź rysika (raz na otwarcie wzoru)
export const POWIEKSZENIE_WZORU_MAKS = 16; // krotność dopasowania do szerokości; [OCENA 08], 07-jakosc-006: granica poprawności zapisanego powiększenia (widok natywny dodatkowo ogranicza maxScaleFactor PDFKit)
export const RYSUNEK_ZAPIS_MS = 1000; // ms; ADR-0012 (uzupełnienie, Z07-17): najdłuższe opóźnienie zapisu rysunku
export const MARGINES_WZORU_PT = 24; // pt; U13 (ADR-0041 r. 8, P-1189; projekt 04 P-1195 reguła 2): rama 12 pt z każdej strony obszaru wzoru, odejmowana od szerokości przy skali „do szerokości”; [OCENA] 04
// U12 (ZM-33, ADR-0040 kontrakt 8, P-1188; reguła 04 P-1194, docs/design/1-0-3.md § U12): prostowanie kreski zakreślacza; g = grubość pasa; [OCENA] 04, kalibracja w teście F (PU-364)
export const PROSTOWANIE_KROTKA_G = 2; // × g; cięciwa krótsza = kreska bez zmian (stuknięcie, kółko)
export const PROSTOWANIE_ODCHYLENIE_G = 1; // × g; każdy punkt najwyżej tyle od odcinka początek–koniec
export const PROSTOWANIE_DROGA_MAKS = 1.3; // × cięciwa; dłuższa droga = kreska zawraca, bez zmian
export const PROSTOWANIE_KAT_STOPNIE = 10; // °; przyciąganie do poziomu/pionu, granica włącznie
export const PROSTOWANIE_KROK_PT = 10; // pt; największy odstęp punktów kontrolnych odcinka
export const RYSUNEK_MIEJSCE_MIN_MB = 50; // MB; [OCENA 08] (M1-084, DEC-31 b): poniżej tego wolnego miejsca otwarcie wzoru ostrzega, że kreski mogą się nie zapisać; do korekty 05
export const SKRZYNKA_PORZUCONE_H = 1; // h; [OCENA] roli 05 (fix-7): katalog zlecenia bez manifestu usuwany po tym czasie
export const SIEC_PONOWIENIE_MS = 5000; // ms; [OCENA] roli 05 (ADR-0031 pkt 4): odstęp przed ponownym przetworzeniem skrzynki po zdarzeniu sieci „jest”
export const MIGAWKA_WERSJA = 1; // wersja koperty migawki projektów w App Group (P-220 N2)
export const PLIKI_OCHRONA_MIN = 10; // min; [OCENA] roli 05 (Z07-15): plik młodszy nie jest sprzątany przy starcie (zapis pliku przed wierszem odwołania)
/** ID produktów Pro: [DO USTALENIA] przy konfiguracji App Store Connect (P-038, P-089); tymczasowe jak w docs/monetyzacja/dostep.mjs.
 *  PRODUKT_DOZYWOTNI (M1-077, MON-12): jedyne miejsce roli produktu — adapter sklepu i stan dostępu rozpoznają dożywotni tylko po tym ID; pozostałe to subskrypcje. */
export const PRODUKT_DOZYWOTNI = 'oczko.pro.lifetime';
export const PRODUKTY_PRO: readonly string[] = Object.freeze([PRODUKT_DOZYWOTNI, 'oczko.pro.monthly', 'oczko.pro.yearly']);

/** Preferencje urządzenia (ADR-0029): wartości domyślne, gdy klucza w `ustawienie` brak albo zapis jest uszkodzony. Tylko preferencje interfejsu. */
export const PREFERENCJE_DOMYSLNE: { readonly wibracje: boolean; readonly ekranNieGasnie: boolean; readonly ukladMiar: 'auto' | 'metric' | 'imperial' } = { wibracje: true, ekranNieGasnie: true, ukladMiar: 'auto' };

export const DZIENNIK_PRZESUNIECIE_MAKS = 500; // zdarzeń; [OCENA] roli 05 (ADR-0035 „Parametr”, P-1096): ile zdarzeń od rodzica linii do głowy sprawdza przesunięcie rodzica; więcej = konflikt jak dziś
export const LIVE_KONIEC_PO_MS = 7_200_000; // ms (2 h); [OCENA] (ADR-0037 „Parametr produktowy”, P-1099): bez liczenia tak długo = koniec Live Activity przy najbliższej okazji aplikacji
export const ZNACZENIE_NOWEGO_LICZNIKA = 'w_trakcie' as const; // „Rząd, nad którym pracuję”; P-1090 (1), P-1098: nowy licznik bez wcześniejszej pracy w projekcie (zapisane jawnie w INSERT)

/** ZM-25 (U7 forma A, P-1103): progi „Podpowiedz, gdy zapomnę +1” w minutach i próg po włączeniu; [OCENA] 04, kalibracja w teście F właściciela (próg dłuższy niż typowy rząd). */
export const PODPOWIEDZ_PROGI_MIN: readonly number[] = [5, 10, 15, 30];
export const PODPOWIEDZ_PROG_DOMYSLNY_MIN = 10;
