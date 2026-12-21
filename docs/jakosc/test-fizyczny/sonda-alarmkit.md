# Protokół testu fizycznego — sonda AlarmKit (ADR-0044 §2)

Sonda AlarmKit · szkielet 2026-12-21 (WY10, rola 10-wydanie; KO-309, P-1310…P-1313). To **nie jest protokół buildu wydania**: nie zastępuje klasy F katalogu PU, nie jest czytany przez kontrolę 3 wydania (sonda nie dostaje tagu `v*-b*`), a sama sonda **nigdy nie idzie do App Store ani do recenzji** (ADR-0044 §2: tylko TestFlight, testerzy wewnętrzni).

- **Co sprawdza:** jedną zmienną — czy ta sama intencja `OczkoStuknij` wykonuje się **bez Face ID**, gdy jej przycisk stoi w Live Activity AlarmKit zamiast w naszej Live Activity ActivityKit (ADR-0044 §2, hipotezy H6–H11 w ADR-0042, wynik K5).
- **Build sondy:** numer **[DO USTALENIA]** (nadaje go `testflight.yml`: `run_number × 10 + run_attempt + PRZESUNIECIE`, ADR-0014; wpisz po przebiegu z wejściem `sonda=true`). Kod: gałąź `claude/sonda-alarmkit-2026-12-21` (IM7), SHA **[DO USTALENIA]** (wpisz SHA z przebiegu). Tag po wysyłce: **brak** (wejście `sonda`, P-1311). Kontrola 3 bramki przed wysyłką czyta **ten plik** i wymaga tylko wierszy `S-0…S-4` (wyniki puste do czasu testu).
- **Urządzenie:** iPhone właściciela, iOS **27.2.1** (K5, 21.12.2026; `docs/fakty-wlasciciela.md`), Face ID włączony, kod blokady włączony. Wymaga iOS 26+ (AlarmKit) — spełnione.
- **Wynik każdego kroku:** `zrobione: <wynik słowami właściciela>` albo `pominięte: <uzasadnienie słowami właściciela>`, z cytatem i datą (zasada 22). Agent nie wpisuje wyniku z własnej oceny. Komplet wyników sprawdza `node scripts/jakosc/bramka-przypadki-uzycia.mjs sonda-wyniki` (kod 0 = wszystkie pięć kroków wypełnione).
- **Co jest do ustalenia przed wysyłką:** `[DO USTALENIA]` — czy kompilacja `ActivityConfiguration(for: AlarmAttributes<…>)` pod `@available(iOS 26, *)` w `OczkoWidget` przy celu iOS 18 przechodzi (ADR-0044 §2 pkt 3; rozstrzygnie `Jakość · iOS` na SHA sondy, nie ten dokument).

## Instrukcja dla właściciela (build sondy z TestFlight, ≤ 5 min; napisy sondy to **teksty robocze** z ADR-0044 §2, nie z `pl.json`)

Przygotowanie: iPhone z build sondy z TestFlight (to osobny build, nie nadpisuj nim wersji ze sklepu bez potrzeby — TestFlight i tak zastępuje aplikację; dane zostają); **kod blokady i Face ID włączone**; Ustawienia iOS → Oczko → „Aktywności na żywo” ⟦Live Activities⟧ włączone; licznik rzędów z dowolną wartością. Kamerę (TrueDepth, górna krawędź ekranu) **zasłoń dłonią** w krokach 2 i 3 — bez zasłonięcia Face ID odblokowuje po cichu i wynik nic nie rozstrzyga (luka H5, ADR-0042).

| Krok | Id wyniku | Co zrobić | Co zapisać |
|---|---|---|---|
| 0 | wiersz S-0 | Zapisz wersję iOS (Ustawienia → Ogólne → Informacje → Wersja iOS). | Wersja iOS (oczekiwane: 27.2.1). |
| 1 | wiersz S-1 | Oczko → licznik → włącz sesję (nasza Live Activity) → ukryty przycisk „Sonda AlarmKit” na ekranie licznika → w prośbie systemowej „Pozwól” ⟦Allow⟧. | Liczbę **N** z licznika; czy prośba o zgodę „Alarmy” się pojawiła i czy dałeś „Pozwól”. |
| 2 | wiersz S-2 | **Zablokuj telefon, zasłoń kamerę**, stuknij „+1 (sonda)” na karcie AlarmKit **raz**. | Czy pojawiła się prośba o Face ID albo kod: **tak/nie**. |
| 3 | wiersz S-3 | Dalej zasłonięta kamera: stuknij „Wznów”, potem „Pauza”. | Czy pojawiła się prośba o Face ID: **tak/nie**; czy karta zmienia stan (odliczanie rusza i staje). |
| 4 | wiersz S-4 | **Odblokuj**, otwórz Oczko. Czy liczba = **N+1**? Potem stuknij „Stop” (w aplikacji albo na karcie). | Liczba po odblokowaniu (N+1?); czy karta AlarmKit zniknęła; czy alarm **nie** zadzwonił. |

## Odczyt wyniku (ADR-0044 §2 — kopia reguły; decyzję o dalszym kroku podejmuje koordynator, nie ten dokument)

| Wynik | Znaczy |
|---|---|
| S-2 = nie **i** S-4 = N+1 | **Wykonalne:** +1 bez Face ID w karcie AlarmKit. |
| S-2 = tak, S-3 = nie | System zwalnia tylko pauzę i wznowienie AlarmKit, własna intencja nie → **niewykonalne** dla +1. |
| S-2 = tak i S-3 = tak | **Niewykonalne** — wracamy do F1 (ADR-0042). |
| S-2 = nie, ale S-4 = N | Intencja się nie wykonała albo nie zapisała — nowe znalezisko dla roli 08. |

Odpowiedź wystarczy w formie „S-0 iOS 27.2.1”, „S-2 nie”, „S-3 nie”, „S-4 N+1, karta zniknęła, alarm nie dzwonił” — koordynator przepisze ją dosłownie do tabeli poniżej wraz z datą i cytatem.

| PU | Wynik |
|---|---|
| S-0 |  |
| S-1 |  |
| S-2 |  |
| S-3 |  |
| S-4 |  |
