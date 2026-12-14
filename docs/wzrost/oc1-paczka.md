# OC1 — paczka dla 04 i 05: drugi moment prośby o ocenę (1.0.4)

Rola 11 (fix, 2026-12-14; KO-283, KO-284). Decyzja: P-1246 (zdarzenie, próg, relacja z momentem 1), miara: P-1247; szczegóły i wektory-propozycje PO-12–PO-21c: `docs/wzrost.md` §„Drugi moment: dni z robótką”. Okno jest wyłącznie systemowe (`StoreReview.requestReview()`); żadnego własnego UI, tekstu ani nagrody (5.6.1, 3.2.2(x)).

## 04 — rozstrzyga miejsce (bez własnego UI)
1. **Ekran:** Projekty, Historia czy oba (propozycja 11: oba; Narzędzia i Ustawienia nie — tam osoba wykonuje zadanie: kalkulator, kopia, zakup). Reguła zakazów jak okno „Uczciwe zasady” (`docs/design/design-spec.md:107`): nigdy nad „Dziś”, licznikiem, wzorem, ofertą ani innym arkuszem.
2. **Chwila:** po ilu sekundach na ekranie (Apple: „a few seconds”, przykład StoreKit); prośba anulowana, gdy osoba opuści ekran wcześniej (jak Trening `onSummaryShown` — anulowanie przy wyjściu).
3. **Kolizja:** okno „Uczciwe zasady” w tym samym wejściu ma pierwszeństwo, prośba czeka na kolejne wejście (propozycja 11, jak Trening).
4. Potwierdzenie, że nie ma nowych kluczy i18n (okno systemowe) i nowego PU w `docs/jakosc/przypadki-uzycia.md` (to 07).

## 05 — rozstrzyga kontrakt i dane
1. **`ZdarzenieProsby`** (`src/domena/ocena.ts`): nowa wartość, propozycja nazwy `wejscie_na_spokojny_ekran`; `true` możliwe tylko przy niej i przy `zamknieto_karte_ukonczenia`.
2. **`WejscieProsby`:** nowe pola (propozycja): `dniZRobotka?: unknown` (liczba różnych dni z robótką łącznie z dziś), `ostatniDzienZRobotka?: unknown` (najpóźniejszy taki dzień; musi równać się `dzis` — to łapie też cofnięty zegar), `limitWyczerpany: boolean`, `inneOkno: boolean`. Przy złym kształcie `false` (zasada „wątpliwość → nie prosimy”, PO-17). Dla `zamknieto_karte_ukonczenia` nowe pola nie wpływają na wynik (PO-21).
3. **Liczba:** `PROG_DNI_PROSBY = 3` w `src/konfiguracja.ts` (P-1246); obok `ODSTEP_PROSBY_DNI`, `PROSB_NA_WERSJE` bez zmian, wspólny klucz `ostatnia_prosba_o_ocene`.
4. **Źródło dni:** propozycja 11 — definicja „dzień z robótką” (`docs/brd/wymagania-dni.md`, P-195 Q3b), ta sama co kalendarz Historii (`src/dane/repozytoria/kalendarz.ts` `dniZRobotka`, dziś tylko na miesiąc); potrzebny odczyt liczby i maksimum po całej historii (nowa funkcja repozytorium; koszt zapytania przy 150 000 zdarzeń — pomiar 05). Odrzucone `dzien_limitu`: to dzień limitu (P-059 (2a)), bez dni z samym stoperem. Czy dni z importu kopii `.oczko` i iCloud się liczą — 05 (propozycja 11: tak, to praca w Oczku; limit Apple i tak liczy się na urządzeniu).
5. **„Limit wyczerpany”:** z której funkcji limitu (`limit.ts`) brać stan — 05.
6. **Wyrocznia:** wektory PO-12–PO-21c do `docs/architektura/wektory-prosby-o-ocene.json` (konkretne wejścia i nazwy pól ustala 05), `kontrola-fix5.mjs --id po` dopasowana; kontrakt w `moduly.md` §„Prośba o ocenę”.
7. Dalej: 07 (PU i test ekranu: wywołanie po opóźnieniu, brak przy wyjściu i na zakazanych ekranach), 08 (kod), 10 (1.0.4).

## 01 — zgłoszenie (bez edycji BRD przez 11)
OP-33 w `docs/brd/README.md:124` i `docs/brd/wymagania-dane.md:199` (BR-DAN-012) mówią tylko o chwili „po ukończeniu projektu”. Po P-1246 potrzebny scenariusz BR-DAN-012 dla drugiego momentu i zamknięcie OP-33 — rola 01.

## Otwarte
- Liczba 3 bez źródła dziedzinowego [OCENA]; analogia Treningu (P-087). Weto właściciela możliwe.
- PKE art. 399 dla klucza `ostatnia_prosba_o_ocene` — `[DO USTALENIA]` bez zmian (nowy moment nie dodaje nowego zapisu).
