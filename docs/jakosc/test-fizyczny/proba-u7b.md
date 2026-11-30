# Próba U7-B — instrukcja dla właściciela (build „1.0.3 (1265)”, ok. 10 min)

Dotyczy wyłącznie buildu próbnego z ADR-0038 (KO-267, KO-268). To **nie** jest protokół testu fizycznego klasy F (ten dla 1.0.2 to `1261.md`) i **nie** idzie do recenzji. Wynik odpowiada na jedno pytanie: czy karta Live Activity na ekranie blokady zmienia wygląd po `staleDate`, gdy Oczko jest zawieszone.

**Przed startem:** iPhone, Ustawienia iOS → Oczko → „Aktywności na żywo” włączone (jak w teście 1.0.2). Oczko **nie** zamykasz przeciągnięciem w przełączniku aplikacji (to kończy kartę, KO-241) — tylko blokujesz telefon. Instalacja build 1265 nad Oczkiem 1.0.1/1.0.2 uruchamia tę samą migrację bazy co build 1261 (schemat v2); po próbie wracasz na 1261 albo na kandydata 1.0.3 — baza bez zmian.

## Jak odróżnić build próbny od właściwego
- W TestFlight numer **1.0.3 (1265)**, opis „Co testować”: **PRÓBA U7-B — NIE WYSYŁAĆ DO RECENZJI**.
- W aplikacji: karta „Próba U7-B · przebieg N” na ekranie blokady. Kandydat 1.0.3 do recenzji ma numer **≥ 1271**; wybierasz tylko takie numery.

## Kroki (przebieg 1)
1. TestFlight → Oczko → „Zainstaluj” / „Uaktualnij” build **1265**. (1 min)
2. Otwórz Oczko. Po ok. 5 s na ekranie blokady (i w Dynamic Island) pojawi się karta „Próba U7-B · przebieg 1” z napisem „staleDate hh:mm”. **Zapamiętaj tę godzinę** (to start + 2 min).
3. **Od razu zablokuj telefon** przyciskiem bocznym. Nie odblokowuj do kroku 6.
4. **Zrzut 1** (ok. 1 min po otwarciu, przed godziną z karty): stuknij ekran, nie odblokowuj, zrób zrzut ekranu blokady (przycisk boczny + głośniej).
5. **Zrzut 2** (co najmniej 1 min **po** godzinie z karty, czyli ok. 3 min po otwarciu): zrzut ekranu blokady tak samo.
6. Odblokuj i otwórz Oczko: pojawi się okno „Próba U7-B — dziennik (przebieg 1)”. **Zrzut 3** okna z dziennikiem.

## Przebieg 2
7. W oknie dziennika stuknij **„Nowy przebieg”** i powtórz kroki 3–6 (nowa karta „przebieg 2”, nowa godzina, zrzuty 4, 5, 6).
8. Wyślij 6 zrzutów koordynatorowi. To wszystko; dalej instalujesz build 1261 albo czekasz na kandydata 1.0.3.

## Co oznaczają napisy na karcie (zrzuty 1 i 2)
| Napis | Co sprawdza | Dobrze, gdy |
|---|---|---|
| „M1 czas:” (licznik) | czy czas idzie bez procesu aplikacji | na zrzucie 2 czas większy niż na zrzucie 1 o ≥ 60 s |
| „M2 pasek:” | czy pasek idzie bez procesu | na zrzucie 1 częściowy, na zrzucie 2 pełny |
| „M3: PRZED” / „M3: PO (isStale)” | czy widok przerysowuje się po `staleDate` | zrzut 1 „PRZED”, zrzut 2 „PO (isStale)” w ramce |

## Kryterium (ADR-0038; oceniają koordynator i rola 05 ze zrzutów, nie Ty)
- **M1 TAK:** czas na zrzucie 2 większy niż na zrzucie 1 o ≥ 60 s w obu przebiegach.
- **M2 TAK:** pasek częściowy na zrzucie 1, pełny na zrzucie 2, w obu przebiegach.
- **M3 TAK:** zrzut 1 „PRZED”, zrzut 2 „PO” w obu przebiegach (dziennik: `stale` po terminie). **M3 NIE:** „PRZED” na zrzucie 2, a dziennik pokazuje `stale` (system zmienił stan, widok się nie przerysował). Dziennik z `active` po terminie, brak zrzutu albo brak karty = nierozstrzygnięte (jedno ponowienie po poprawce).

## Jak wygasić build po zrzutach (żeby nie trafił do recenzji)
App Store Connect → Aplikacje → Oczko → TestFlight → build **1265** → „Wygaś build” (Expire Build). Wygaszonego nie da się zainstalować ani dodać do wersji. Rola 10 dopisuje w dzienniku wydań wiersz „1.0.3 (1265) — próba U7-B, bez recenzji, wygaszony <data>”.

## Gdyby coś poszło inaczej
- Karta się nie pojawiła po 15 s: sprawdź „Aktywności na żywo” w Ustawieniach; otwórz Oczko ponownie (przebieg 1 startuje tylko raz na uruchomienie procesu — zamknięcie Oczka i ponowne otwarcie zaczyna od nowa, ale **po** pierwszym przebiegu nie zamykaj Oczka w jego trakcie).
- Okno z dziennikiem nie wyskoczyło po odblokowaniu: odczekaj do godziny z karty + 5 s i wróć do Oczka (okno pojawia się dopiero po `staleDate`).
- Dziennik leży w pliku `Documents/proba-u7b.log` aplikacji (okno pokazuje cały jego tekst).
