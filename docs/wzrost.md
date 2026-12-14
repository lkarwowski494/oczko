# Wzrost — Oczko — 2026-10-26

Rola 11-wzrost, tryb build (prompt `prompts` @97ec212). Stan: **STOP E3** (lista startowa, szkice, przekazanie); E0: P-145, E1: P-148, nazwa: P-149, E2: P-150; zmiany P-146, P-147. Szczegóły, nazwy miejsc i aplikacji, kopie źródeł: `oczko-warsztat/11-wzrost/2026-10-26-build/` (prywatne; P-107, P-121 (5)). Niczego nie publikujemy: szkice przygotowuje rola 11, publikuje właściciel ze swojego konta twórcy (jak Trening).

## Sesja 2 (2026-11-24): odświeżenie pod premierę — STOP E0
Rola 11-wzrost, tryb build (prompt `prompts` @af4c0a8, start przez /apps4brew). Zlecenie właściciela: „Chcę po prostu porozmawiać o marketingu aplikacji po zaaprobowaniu jej w App Store.” Sekcje niżej (sesja 1, 26.10) obowiązują do zmiany decyzją.
- **Środowisko (24.11):** Linux w chmurze, push na gałąź `claude/charming-feynman-9rd5mg` (= `main` @ d7d4778). CI na `main`: CI, Jakość · Linux, Jakość · iOS — success (d7d4778, 22.11). „ASC kontrola ustawień” — failure (run 45044504737, 22.11): znalezisko do roli 10, przyczyny nie badano. `oczko-warsztat` (szkice) niedołączone do tej sesji. Fora i Reddit z kontenera: odczyt ograniczony (403 w sesji 1).
- **Wejście jako hipoteza — co się zmieniło od 26.10:** (1) premiera zakładana 12–14.11 (P-147) nie nastąpiła; kandydat 1.0 = build 1221, zgłoszenie jeszcze niewysłane (`docs/wydanie/lista-1-0.md`, kroki 6–15) → horyzont „8 tygodni od premiery” i data oceny H-11–H-13 (2027-01-09) nieaktualne; (2) warunek zegarka (P-146): PU-155 (zegarek) OK w teście fizycznym 1221 (P-1009) — do potwierdzenia werdyktem 07 przed użyciem w przekazie; (3) „35 languages” w pozycjonowaniu czeka na 09 E2–E4 (P-144) — stan lokalizacji metadanych do sprawdzenia u roli 10; (4) kanały: E1-1a „przez 8 tygodni tylko sklep” zostaje do decyzji.
- **Reguły z dnia pracy:** App Review Guidelines „Last Updated: October 16, 2026” (odczyt 2026-11-24) — bez zmian względem odczytu sesji 1; pozostałe źródła (HIG, StoreKit, App Analytics) czytane ponownie przy użyciu.
- **Decyzje E0 sesji 2 (P-1028):** temat „Społeczności i twórcy”; budżet 1 h/tydz. (zmieniony w E1: ok. 5–7 h/tydz., P-1030); horyzont i daty oceny H-11–H-13 od faktycznej daty wydania (propozycja roli, do weta).

### E1 sesji 2: kanały poza sklepem (odczyt 2026-11-24)
| Kanał | Dowód niszy | Reguła (cytat, data) | Forma dozwolona | Decyzja |
|---|---|---|---|---|
| **grupy dziewiarskie na Facebooku (PL, EN)** | grupy wymagają logowania — z kontenera nie sprawdzono; liczbę członków, aktywność i zasady odczytuje właściciel (tabela niżej) | platforma, https://transparency.meta.com/policies/community-standards/spam/ (2026-11-24, odczyt narzędziem, cytat niesprawdzony dosłownie): zakaz publikowania „at very high frequencies”; „We may place restrictions on accounts that are acting at lower frequencies … when other indicators of Spam (e.g., posting repetitive content) … are present”; zasady grupy: [DO USTALENIA] dla każdej grupy | wpis autora, jawnie, w grupie bez zakazu promocji; odpowiedź na pytanie o licznik w wątku | **na liście startowej po wydaniu (P-1029, P-1030: 2–4 grupy dziennie)** |
| największy serwis dziewiarski (fora główne i grupy) | fora wymagają logowania (przekierowanie na logowanie, 2026-11-24) — wątków nie sprawdzono | wytyczne społeczności i zasady forów głównych (odczyt 2026-11-24, adresy i cytaty: `oczko-warsztat/11-wzrost/2026-11-24-fb/zrodla.md`): niezamówione prywatne wiadomości promocyjne to spam; ten sam wpis w więcej niż 2 działach tylko za zgodą moderatorów; konto piszące o firmie, z którą autor jest związany, bez ujawnienia — zakazane; grupy mają własne zasady; fora główne bez zasady o autopromocji, jest dział o narzędziach; reklama płatna z cennikiem po założeniu konta reklamodawcy | wpis jawny w dziale o narzędziach możliwy według odczytanych zasad; reklama płatna — decyzja właściciela z kosztem (domyślnie nie, 0 zł) | poza startem; do decyzji na punkcie kontrolnym |
| r/crochet, wątek promocyjny miesiąca | Rule 4 odczytana przez właściciela 2026-11-03 (sekcja „Kanały” sesji 1) | późniejsze zmiany zasad znane tylko z kopii lustrzanych (szczebel 5, nie potwierdza) — odczyt przypiętego wątku przez właściciela | tylko w comiesięcznym wątku promocyjnym | poza startem (krok 5b sesji 1 bez zmian) |
| twórcy YouTube | recenzje aplikacji dziewiarskich są popularne i często krytyczne: wyszukiwarka YouTube 2026-11-24 — filmy w rodzaju „czy ta aplikacja to oszustwo” i „gorsza, niż myślałam” o trzech aplikacjach konkurencji, 22–34 tys. wyświetleń w 3–4 miesiące; nowe aplikacje z własnymi filmami: kilkadziesiąt wyświetleń (tytuły i kanały w warsztacie) | PKE art. 398 (informacja handlowa tylko za zgodą) — czy adres „do współpracy” to zgoda, [DO USTALENIA] (moduł) | jedna wiadomość kanałem wskazanym przez twórcę, kod oferty bez warunku recenzji | poza startem; wniosek: nisza czujna na nachalną promocję — dotyczy też Facebooka |

### Grupy na Facebooku — zasady (P-1029, tempo i jawność: P-1030)
1. **Kiedy:** dopiero gdy Oczko jest w App Store i link działa w storefroncie grupy; twierdzenia tylko z wydanej wersji (opis w sklepie po akceptacji Apple).
2. **Wybór grupy (krok właściciela, ok. 5 min na grupę):** zakładka „Informacje” i przypięte posty; zapisać do warsztatu (`oczko-warsztat/11-wzrost/2026-11-24-fb/grupy.md`, nazw grup nie ma w publicznym repo): nazwa, język, liczba członków, daty 2–3 ostatnich wpisów, czy wpisy zatwierdza administrator, cytat zasady o promocji, linkach i reklamie albo „brak zasad”, data odczytu. Grupa z zakazem promocji, linków albo z osobnym wątkiem promocyjnym — tylko w tym wątku albo wcale.
3. **Tempo (P-1030):** 2–4 grupy dziennie od pierwszego dnia, w kilku językach; nigdy dwa wpisy w odstępie krótszym niż kilka godzin [OCENA]; budżet ok. 5–7 h/tydz. (wpisy + odpowiedzi). Odpowiedzi na komentarze najpóźniej następnego dnia, także w obcych językach (tłumacz; zdanie „I use a translator” w odpowiedzi, gdy to prawda). Wpisy w innym języku niż pl i en: tekst od roli 09 (przekład szkiców i krytyk, jak P-808).
4. **Treść:** każdy wpis inny (inne pierwsze zdanie, nawiązanie do tematu grupy), nigdy kopia — przy 2–4 wpisach dziennie to najważniejsza obrona przed „repetitive content”; pierwsze zdanie „jestem autorem”; wpis nie mówi, czy autor dzierga, zapytany odpowiada zgodnie z prawdą (P-1030); bez próśb o polubienia i udostępnienia i bez nagród; prośba o ocenę tylko jako warunkowe, szczere zdanie końcowe wpisu (KO-218, P-1070, 27.11). Szkice: `docs/wzrost/szkice-facebook.md` (bez nazw i danych osób).
5. **Lepsza forma, gdy się da:** odpowiedź w wątku, w którym ktoś pyta o licznik rzędów albo gubienie miejsca — jawnie jako autor; liczy się do limitu tygodnia.
6. **Złe przyjęcie:** krytykę zostawiamy i odpowiadamy rzeczowo; wpis usunięty przez administratora = grupa skreślona, bez ponawiania; **2 usunięcia albo jakiekolwiek ostrzeżenie Facebooka = stop** i powrót do opcji (a) „najpierw pytanie do administratora”.
7. **Dziennik:** każdy wpis w warsztacie (`oczko-warsztat/11-wzrost/2026-11-24-fb/grupy.md`: data, grupa, komentarze, usunięty czy nie); w publicznym `docs/wzrost/dziennik.md` podsumowanie tygodnia (liczba wpisów według języka, usunięcia, ostrzeżenia). Link kampanii po jednym na język `ct=fb-<język>`, gdy właściciel ma `pt` z App Store Connect; nowa H po pierwszym tygodniu danych (P-1030 (3)).

### Zamknięcie sesji 2 (E3, 2026-11-24)
**Definicja ukończenia — zmiana względem sesji 1:**
| Punkt | Wynik | Dowód |
|---|---|---|
| plan w budżecie godzin właściciela; płatne tylko jako decyzja | tak: ok. 5–7 h/tydz. (P-1030); 0 zł; reklama płatna w serwisie dziewiarskim — poza planem | P-1028, P-1030 |
| kanał na liście startowej z adresem, dowodem niszy i regułą z datą | **częściowo:** reguła platformy (Meta, 2026-11-24) jest; adres, dowód niszy i zasady każdej grupy — odczyt właściciela przed pierwszym wpisem (`grupy.md`); grupa bez odczytu nie dostaje wpisu (pkt 2 zasad) | sekcja „E1 sesji 2”; P-1029 |
| twierdzenia z dowodem | tak: szkice tylko z opisu sklepu 1.0, bez cen w kwotach i bez zegarka | `docs/wzrost/szkice-facebook.md` |
| funkcje powrotu i opinii z ZM | bez zmian względem sesji 1 (brak nowych funkcji) | — |
| najwyżej 3 aktywne H; `hipotezy.mjs` kod 0 | tak: H-11–H-13 bez zmian; nowa H po tygodniu danych (P-1030 (3)) | `node docs/wzrost/hipotezy.mjs docs/wzrost/hipotezy.json` kod 0 (2026-11-24) |
| działania zewnętrzne ze zgodą; nic nie opublikowano | tak: agent niczego nie opublikował; wpisy publikuje właściciel po wydaniu; `marki.mjs` kod 0 | `docs/wzrost/dziennik.md` |

**Przekazanie sesji 2:**
- **Właściciel (po akceptacji Apple i wydaniu):** wypełnić `oczko-warsztat/11-wzrost/2026-11-24-fb/grupy.md` (ok. 5 min/grupa), potem 2–4 wpisy dziennie według zasad; codziennie odpowiedzi; stop przy 2 usunięciach albo ostrzeżeniu Facebooka; `pt` z App Store Connect, gdy pojawi się zakładka Campaigns.
- **09 Lokalizacja:** przekład szkiców `docs/wzrost/szkice-facebook.md` (najpierw szkic C, P-1031) na języki grup wybranych przez właściciela (przekład + krytyk, jak P-808); bez nowych twierdzeń.
- **02 Monetyzacja:** wyjątek od P-057 dla kodów z wpisów (P-1031 (1)): kontrakt i rachunek — 3 mies. Pro bez odnowienia, osobny kod na język.
- **10 Wydanie (grafika, P-1032):** po przebiegu „Zrzuty sklepu” na buildzie wysłanym do Apple skopiować surowe `03-wzor` (iPhone, wszystkie języki) do `oczko-warsztat/11-wzrost/2026-11-24-fb/grafika/`, zanim artefakt wygaśnie.
- **10 Wydanie:** kody ofert w App Store Connect po akceptacji 1.0 (P-1031): instrukcja sprawdzona u źródła (darmowa oferta bez odnowienia, link realizacji, limit), krok właściciela.
- **10 Wydanie:** znalezisko — „ASC kontrola ustawień” failure 22.11 (run 45044504737); data wydania 1.0 do `docs/wzrost.md` (horyzont i daty oceny H, P-1028 (4)).
- **07 Jakość:** werdykt dla zegarka (PU-155) przed użyciem go w przekazie.
- **11 (reaudit):** po pierwszym tygodniu wpisów — decyzja o H kanału Facebook (P-1030 (3)); po 8 tygodniach od wydania — ocena H-11–H-13: `node tools/assemble.mjs 11-wzrost --tryb reaudit --baza <sha>`.

## Sesja 3 (2026-11-27): materiały do wpisów w grupach po wydaniu 1.0.1 (WZ1, KO-216; P-1065–P-1068)
Rola 11-wzrost, tryb build (prompt `prompts` @af4c0a8). Zlecenie właściciela (27.11 ok. 08:45 UTC): „chce zaczac postowac w grupach. Mozemy przygotowac jakies materialy?” Niczego nie opublikowano, do grup nie dołączono, kodów ani niczego w App Store Connect nie utworzono; nazwy grup i osób tylko w warsztacie.

**Stan wydania (odczyt 2026-11-27 08:44 UTC, Apple Lookup API `bundleId=com.apps4brew.knitting`, kraje us, pl, gb, ca, au):** wersja 1.0.1 w sprzedaży (`currentVersionReleaseDate` 2026-11-26T19:07:54Z), `releaseDate` 2026-11-24T08:00:00Z, cena 0 (zakupy w aplikacji), `features` `iosUniversal`, `minimumOsVersion` 18.0, 33 języki, liczba ocen 0 (`userRatingCount`), notatki 1.0.1: „Updated App Store screenshots. The app itself is unchanged.” Adres strony: `https://apps.apple.com/<kraj>/app/oczko-row-counter/id6823678721` (HTTP 200 we wszystkich pięciu krajach). **Uwaga techniczna:** `lookup?country=pl` bez `&lang=pl_pl` zwraca opis i nazwę angielskie; opis polski (identyczny z `pl.store.json`) tylko z `lang=pl_pl`. Opis en identyczny z `en.store.json` (us, gb, ca, au: ten sam tekst).

### Zadanie 1: twierdzenia ze szkiców C i E a opis wydanej wersji
Źródło: pole `description` z lookup (szczebel 1: strona sklepu autora) oraz `docs/wydanie/metadane/en.store.json` i `pl.store.json` (zgodne bajt w bajt po `trim`).

| ID | Zdanie w szkicu (C/E, pl/en) | Miejsce w opisie wydanej wersji | Wynik |
|---|---|---|---|
| T-01 | licznik rzędów na iPhone'a i iPada / a row counter for iPhone and iPad | en: „Oczko is a row counter for knitting and crochet”; pl: „licznik rzędów do robótek na drutach i szydełku”; urządzenia: lookup `features: iosUniversal`, `supportedDevices` (iPhone, iPad), `minimumOsVersion` 18.0 | OK; opis nie nazywa iPada słowami — dowód z pól lookup |
| T-02 | jedno stuknięcie dodaje rząd / one tap adds a row | „One tap adds a row, with a vibration you can feel.” / „Jedno stuknięcie dodaje rząd, a wyczuwalna wibracja to potwierdza.” | OK |
| T-03 | pomyłkę cofniesz jednym ruchem / a mistake is undone just as quickly | „Tap −1 to take one back.”; „undo is one tap away” / „Stuknij −1, żeby go cofnąć.”; „Cofnij działa jednym stuknięciem” | OK; w C0/E0 „stuknięcie −1 go cofa” (ściśle jak opis) |
| T-04 | wzór (PDF albo zdjęcie) obok licznika / your pattern (PDF or photo) next to the counter | „Add a pattern from a PDF, a Word file, a photo or scan of a page, or a web page”; „Pattern and counter share one screen.” / „Wzór i licznik są na jednym ekranie.” | OK (lista w opisie szersza niż „PDF albo zdjęcie”; nie fałszywe) |
| T-05 | z zaznaczonym bieżącym rzędem / with your current row marked | „Mark your current row on the pattern” / „Zaznacz na wzorze bieżący rząd” — zaznacza użytkownik | **Zmienione w C0/E0:** „bieżący rząd zaznaczasz na nim sam” (szkic C/E mógł sugerować automat); zrzut `03-wzor` pokazuje linię „Rząd 21” i licznik 20 |
| T-06 | po przerwie otwiera się dokładnie tam, gdzie skończyliście / after a break it opens exactly where you left off | „Oczko opens where you stopped, with your note next to the counter.” / „otwiera się dokładnie tam, gdzie była przerwa, z twoją notatką obok licznika” | OK; w C0/E0 brzmienie jak opis, z notatką |
| T-07 | (C) „Zrobiłem kiedyś aplikację do śledzenia treningów…” | nie z opisu; słowa właściciela 24.11 (P-1031); aplikacja Trening istnieje (konto wspólne, `docs/fakty-wlasciciela.md`) | OK jako historia autora; zdanie jest obserwacją („w robótkach liczy się to samo”), nie mówi, że autor dzierga (P-1030 (2)) |
| T-08 | (C) „świeża w App Store” / “brand new on the App Store” | lookup `releaseDate` 2026-11-24, 1.0.1 z 2026-11-26 | OK do ok. 2026-12-24 [OCENA: „świeża” to ok. 4 tygodnie]; po tej dacie wykreślić; w C0/E0 zdanie pominięte (nie jest potrzebne) |
| T-09 | (E) „Aplikację rozwijam sam” / “I'm developing the app on my own” | nie z opisu; słowa właściciela 24.11 (P-1031) | OK po potwierdzeniu przez właściciela przed publikacją (jak w D) |
| T-10 | (C, E) „3 miesiące pełnej wersji za darmo — nic się potem samo nie pobierze”, „Kod: OCZKOPL → …” | brak w opisie i w sklepie: kody nie istnieją | **Wykreślone w C0/E0**; C i E z kodem czekają na kody |
| T-11 | (C, E) „szczera ocena w App Store pomaga” | prośba, nie twierdzenie o aplikacji; P-1031 (2) zostawia prośbę bez warunku. Liczba ocen 0 (lookup 2026-11-27) | **Rozstrzygnięte słowami właściciela 2026-11-27 ok. 09:25 UTC (KO-218; P-1070):** zdanie końcowe o ocenie we wszystkich C0/E0 (warunkowe, szczere, bez nagrody); wariant K z kodem bez niego (P-1066 w tej części zastąpiony) |
| T-12 | (A, B, C0, E0) „za darmo przez 5 dni robótkowych w miesiącu; Pro znosi limit; eksport zawsze; bez konta, reklam, śledzenia; działa bez internetu; historia z godziną; wzór ze strony internetowej” | „Oczko is free for 5 crafting days every month”; „Oczko Pro removes the monthly limit”; „Export everything at any time”; „No account, no ads, no tracking. Oczko works offline.”; „A history shows every change with its time”; „…or a web page” | OK (A i B też; bez kwot cen) |
| T-13 | zegarek (w żadnym szkicu) | opis sklepu o zegarku nie mówi; PU-155 „zrobione: OK” (`docs/jakosc/test-fizyczny/1221.md:6–8`, `przypadki-uzycia.md:58`, P-1009): jeden scenariusz właściciela (+1 na telefonie, +1 ×2 na zegarku) na buildzie **1221**, nie na wydanym 1241 | **Bez zegarka** (P-1065) |
| T-14 | (G, 27.11) „Dziś umie to: licznik rzędów: +1 stuknięciem, −1 cofa pomyłkę; wzór z PDF albo zdjęcia obok licznika, z zaznaczonym przez Ciebie rzędem; powrót po przerwie dokładnie w to miejsce, z notatką”; „Jest na iPhone'a i iPada, bez konta i bez reklam” | T-02, T-03 (+1, −1), T-04 i T-05 (wzór obok licznika; „Mark your current row on the pattern” — rząd zaznacza użytkownik), T-06 („otwiera się dokładnie tam, gdzie była przerwa, z twoją notatką”), T-01 i T-12 („No account, no ads, no tracking”) | **Wszystkie zdania zgodne z opisem**, bez poprawek. Brak w G: części płatnej (5 dni robótkowych, Pro) — dodana linia ograniczeń (jawność, T-12). Zdania o chęci pomocy („chcę ją robić tak, żeby naprawdę pomagała”, „czego Wam brakuje”) to intencje autora, nie twierdzenia o aplikacji |

**Wynik:** w szkicach C i E poprawiono T-05 i T-10; reszta zdań zgodna z opisem. Nowe twierdzenia w C0/E0 i G pochodzą wyłącznie z wierszy T-01–T-06 i T-12 (G: T-14).

### Zadanie 2: C0 i E0
Warianty bez kodu (pl, en), po 3 otwarcia pod typ grupy (ogólna dziewiarska, szydełkowa, początkujący), rotacja punktów i zamknięć, linki storefrontów (pl, us, gb, ca, au): `docs/wzrost/szkice-facebook.md`, sekcja „Warianty bez kodu C0 i E0”. Rekomendacja kolejności: C0 (pl) pierwszy w grupie ogólnej, potem naprzemiennie po grupach (P-1066).

### Zadanie 3: grafika `03-wzor` (P-1032; od KO-217 kopia do warsztatu poza tą sesją)
Surowe kadry (bez ramki; zawierają pasek stanu symulatora 9:41 i dane fikcyjne) z przebiegów „Zrzuty sklepu”: **45633013976** (en, pl; artefakt `sklep-zrzuty-surowe` 15032670732, `sha256:9953f5b2…7c2e`, wygasa **2026-12-09 14:24 UTC**) i **45633019859** (27 pozostałych języków iPhone; artefakt 15031673750, `sha256:898fb89e…7923c`, wygasa **2026-12-09 14:31 UTC**), gałąź ZR8 @ 8685b098, 25.11. Pobrane 27.11, sumy SHA-256 zgodne z `digest` z API. Razem 29 języków (1320×2868 px). Opis en i pl (obejrzane): PDF „Cable Hat” / „Czapka z warkoczem”, jedna linia podświetlona (wiersz 9), pionowa linia „Row 21 ↓” / „Rząd 21 ↓” (bieżący rząd), na dole −1, licznik 20, „Now working row 21” / „Teraz rząd 21”, przycisk „+1 row” / „+1 rząd”. Kopię do `oczko-warsztat/11-wzrost/2026-11-24-fb/grafika/<język>/` wykonuje osobna sesja z dostępem do warsztatu (KO-217); ta sesja tylko wskazuje artefakty (przekazanie niżej). Ścieżka w artefakcie: `6.9/<język>/03-wzor.png` (kody lokalizacji, 29: cs, da, de, el, en, es, es-419, fi, fr, hr, hu, id, it, ja, ko, ms, nb, nl, pl, pt, pt-BR, ro, ru, sk, sv, tr, uk, vi, zh-Hant).

### Zadanie 5: przekazanie dalej (sesja 3)
**(a) 09 Lokalizacja — przekład C0 i E0** (otwarcia ×3 typy grup, 3 punkty, linia ograniczeń, zamknięcia K1/K2; bez nowych twierdzeń, przekład + krytyk jak P-808; teksty z `docs/wzrost/szkice-facebook.md`, sekcja „Warianty bez kodu”). Kolejność według przesiewu 02 (`docs/monetyzacja.md:837`: EN, JA, NB, DE, FR, NL, SV, DA, KO, ES, RU, IT, FI) i popytu (ZAL-006: US, CA, GB, JP, NO, AU, DE, FR): **partia 1: de, fr, nb** (rynki z przesiewu, języki, w których aplikacja ma lokalizację sklepu z badania fraz); **partia 2: nl, sv, da**; **partia 3: ja, ko, es, it** — ja tylko wtedy, gdy właściciel znajdzie grupę; reszta na żądanie. Przekład rusza dopiero po wyborze grup przez właściciela (jego lista języków zawęża partie); linki storefrontów innych krajów: ten sam identyfikator `id6823678721`, kraj w adresie. Bez cen w kwotach; polskie „jestem autorem” i zdanie o limicie 5 dni zachować w każdym języku.
**(b) 02 + 10 — kody ofert** (wymóg P-1031 (1); do tej pory wpisy idą w wariantach C0/E0): 02: kontrakt wyjątku od P-057 (P-1031: 3 mies.; **właściciel 27.11 chce rok** — wariant K w `szkice-facebook.md`, zapis decyzji: koordynator; Pro bez odnowienia, subskrypcja miesięczna, osobny kod na język: `OCZKOPL`, `OCZKOEN`, potem język po języku według partii (a)), rachunek kosztu (przychód utracony z kodów [OCENA] dla ok. 250 pobrań/8 tyg.), limit realizacji; 10: instrukcja z App Store Connect Help odczytana u źródła w dniu pracy (darmowa oferta bez odnowienia, link realizacji, limit 1 mln/kwartał — wg P-1031 do sprawdzenia), kolejność kroków właściciela: (1) oferta „free, 3 months” na subskrypcji miesięcznej w ASC, (2) kod własny `OCZKOPL` i `OCZKOEN` bez odnowienia, (3) skopiowanie linków realizacji do warsztatu, (4) podmiana szkiców C i E na wersje z linkiem. **Czas właściciela:** ok. 20–30 min [OCENA, ASC, bez zmiany aplikacji]. Do tego czasu C0/E0; po kodach test C vs E zaczyna się od nowa.

### Sesja 3: stan i przekazanie (WZ1)
- Zrobione: tabela twierdzeń (T-01–T-13), C0/E0 (pl, en) z otwarciami pod typ grupy, rekomendacja kolejności, pakiet startowy i szablon grupy (zadanie 4 w repo oczko), przekazania (a) i (b), decyzje P-1065–P-1068 (`docs/decyzje.md`).
- **Zmiana zakresu (KO-217, do weta):** `add_repo` dla `oczko-warsztat` (push) odrzucony przez klasyfikator uprawnień 27.11, niczego nie obchodzono. Zadanie 4 w repo `oczko` bez danych prywatnych: `docs/wzrost/pakiet-startowy.md` (lista 5-minutowa, gotowe teksty pl/en, linki storefrontów, odpowiedzi na komentarze, zasada stop) i `docs/wzrost/szablon-grupy.md` (pusty szablon odczytu grupy i kolumny dziennika); wypełniona kopia z nazwami grup — tylko w `oczko-warsztat/11-wzrost/2026-11-24-fb/grupy.md`. Zadanie 3 (kopia grafiki do warsztatu) przejmuje osobna sesja z dostępem do warsztatu; **artefakty wygasają 2026-12-09**.
- Otwarte dla właściciela: wybór grup i odczyt zasad (`grupy.md`, ok. 5 min na grupę); potwierdzenie „rozwijam sam” (T-09); kody w ASC (przekazanie (b)).
- Dziennik działań zewnętrznych (`docs/wzrost/dziennik.md`): brak nowych wpisów, bo niczego nie opublikowano.

## Rama (E0)
- **Aplikacja niewydana:** poprzednia wersja tylko w TestFlight; zgłoszenie 1.0 realnie w 1. poł. grudnia 2026 (`docs/plan-app-store.md`). Danych App Analytics nie ma.
- **Rynek i język:** najpierw angielski (US, CA, GB, AU), potem ja, nb, de, fr według przesiewu 02 (ZAL-006). Wyjątek nazwany od „najpierw polski” z promptu roli: rynek główny globalny (`CLAUDE.md`), polski rynek narzędzi jest mały (przesiew 02).
- **Odczyt społeczności z kontenera:** jeden duży serwis dyskusyjny zwraca HTTP 403, grupy z logowaniem niedostępne; bez odczytu regulaminu kanał nie trafia na listę startową.
- **Ryzyko jawności:** właściciel nie dzierga (`docs/brd/odkrywanie.md`, „Źródło wiedzy”); szkice mówią „jestem autorem”, nigdy nie sugerują, że autor dzierga.
- **Twierdzenia:** tylko funkcje wydanej wersji 1.0 (OG-05, 2.3.1(a)); o zegarku i ekranie blokady dopiero po 07 audit i teście z testerkami.

## Reguły z dnia pracy (odczyt 2026-10-26)
| Reguła | Cytat (skrót) | Źródło |
|---|---|---|
| wytyczne | „Last Updated: October 16, 2026” | App Review Guidelines |
| 2.3.7 | nazwa do 30 znaków; bez „trademarked terms, popular app names, pricing information” w metadanych | j.w. |
| słowa kluczowe | „each greater than two characters”, „up to 100 bytes”, „Names of other apps or companies aren't allowed” | App Store Connect Help, Platform version information |
| podtytuł | „can’t be longer than 30 characters” | App Store Connect Help, App information |
| 4.5.4, 5.6.1, sekcja 3, 5.6.3 | powiadomienia nie są warunkiem działania; ocena tylko przez API; bez „paid, incentivized, filtered, or fake feedback”; bez manipulacji wyszukiwaniem i recenzjami | App Review Guidelines |
| nominacja „App Launch” | „minimum lead time of 3 weeks” | App Store Connect Help, nominate your app for featuring |

## Decyzje E0 (przyjęte: P-145 — D1a–D5a)
| ID | Pytanie | Opcje | Rekomendacja |
|---|---|---|---|
| D1 | budżet czasu właściciela | (a) 1 h/tydz. × 8 tygodni od premiery; (b) 2–3 h/tydz. z kontaktem z twórcami | (a) |
| D2 | ASO a rola 10 | (a) 11: pozycjonowanie i badanie fraz (en-US/en-GB, pl, ja, nb, de, fr) z propozycją nazwy, podtytułu i słów; 10: 35 lokalizacji po zamrożeniu funkcji (jak Trening); (b) 11: pełne 35 lokalizacji teraz | (a) |
| D3 | fora i grupy | (a) jak Trening: wpis tylko po pisemnej zgodzie administracji; (b) wątek autora bez zgody, gdy regulamin wprost pozwala | (a) |
| D4 | miejsca bez odczytu z kontenera | (a) „nie sprawdzono”, poza listą; (b) właściciel wkleja reguły 3–4 miejsc (ok. 15 min) | (a) |
| D5 | miejsce dokumentu | `docs/wzrost.md` + `docs/wzrost/dziennik.md` (kontrakt roli, jak Trening) albo `docs/marketing/` | `docs/wzrost.md` |

## Plan
E1 ludzie, kanały, pozycjonowanie i frazy (3–5 h agenta) → E2 powrót, prośba o ocenę (OP-33), pomiar (1,5–2,5 h) → E3 lista startowa i szkice (1–2 h; właściciel 20–30 min na zatwierdzenie). Po P-147: bez nominacji „App Launch”, premiera ok. 12–14.11 (wydanie ręczne po akceptacji Apple); w E3 szkic nominacji „App Enhancements” dla 1.1 (min. 3 tygodnie przed jej datą).

## Budżet i horyzont
**Zmienione 2026-11-24 (P-1030): ok. 5–7 h/tydz. z grupami na Facebooku.** Pierwotnie: ok. 1 h tygodniowo przez 8 tygodni od premiery, czyli do ok. 7–9.01.2027 (P-145 D1a, do weta właściciela). Jednorazowy wpis metadanych i zrzutów w App Store Connect należy do kroku 11 planu i roli 10, nie do tego budżetu.

## Pozycjonowanie (E1; przyjęte P-148 E1-2a)
*For knitters and crocheters who lose count: one tap adds a row, undo takes it back, and your own pattern sits beside the counter. It opens where you stopped. No account, no ads, no tracking.*

| Twierdzenie | Dowód (kontrakt 1.0; potwierdza 07 audit) | Warunek |
|---|---|---|
| one tap adds a row, wibracja, ekran nie gaśnie | F-01, F-10 | — |
| undo, historia z godziną | F-02, F-45 | — |
| a warning when taps pile up; optional lock | F-47 (baner „Cofnąć?”), F-03 (domyślnie wyłączona) | nie pisać „protection” |
| your own pattern beside the counter | F-24–F-26, F-55, F-56, F-28 | OG-07 (weryfikacja patentowa, P-024); bez niej wariant bez wzoru |
| opens where you stopped | F-49, F-18, F-15 | — |
| reminders every N rows | F-06, F-48 | — |
| no account, no ads, no tracking; offline | F-36, NFR-PRY-001, P-021, `docs/architektura/prywatnosc.md` | „Data Not Collected” dopiero po decyzji roli 10 |
| export and import, recently deleted for 30 days | F-31–F-33, KP-02 | iCloud warunkowo (F-27, ZM-06) |
| free for 5 days a month, Pro removes the limit | P-057, `docs/monetyzacja.md` „Opis w sklepie” | E1-4: „knitting days” pomija szydełko — do 02/04 |
| 35 languages | D-026 | dopiero po 09 E2–E4 (P-144) |
| Apple Watch, ekran blokady | F-11, F-12 | warunkowo; bez obietnicy gestu podwójnego stuknięcia (P-146) |

Różnica wobec alternatyw: kartka i licznik mechaniczny gubią liczbę przy przerwie i nie mają historii ani wzoru obok; arkusz nie daje +1 jednym ruchem przy zajętych rękach; w recenzjach innych aplikacji najostrzejsze skargi to utrata danych i zakupu oraz przypadkowe stuknięcia (BRD, J-01, J-07). Ograniczenia jawne: iPhone i iPad (zegarek warunkowo), bez biblioteki wzorów, bez słownika i nauki w 1.0, limit 5 dni bez Pro, kalkulatory tylko podstawowe.

## Kanały (E1; przyjęte P-148 E1-1a)
Szczegóły z adresami, wątkami i cytatami regulaminów: `oczko-warsztat/11-wzrost/2026-10-26-build/e1/B-kanaly.md`.

| Kanał (adres) | Dowód niszy | Reguła (cytat, data odczytu) | Forma dozwolona | Godz./tydz. | Efekt × pewność ÷ godziny [OCENA] | Decyzja |
|---|---|---|---|---|---|---|
| sklep: ASO 7 lokalizacji | frazy licznika: US „row counter” — pozycje 1–2 mają ok. 3,9 tys. i 17 tys. ocen, słaba konkurencja tylko na miejscach 3–10 (pomiar 3.11, iTunes Search API, jedno zapytanie; poprzednia teza „pierwsza dziesiątka 150–330 ocen” wycofana, P-484); PL 0–7 wyników | 2.3.7, limity ASC | metadane (rola 10) | 0 | 3 × 2 ÷ 0,25 = 24 | E1-1 |
| sklep: odpowiedzi na recenzje | linia bazowa: liderzy odpowiadają na 6–7 z 8 recenzji w próbce | 5.6.1 | odpowiedź (en, pl zawsze; inne ≤ 3★) | 0,25 | 2 × 2 ÷ 0,25 = 16 | E1-1 |
| prośba o ocenę w aplikacji | F-64 | requestReview (E2) | systemowa | 0 | funkcja produktu | E2 |
| forum EN: KnittingHelp, https://forum.knittinghelp.com/ (wygasające) | wątki o liczniku na iPhone (2024) i zgubionym miejscu (2026) | 2026-11-03, FAQ forum https://forum.knittinghelp.com/faq: „Respect our forum. Don’t post spam or otherwise vandalize the forum.”; ToS https://forum.knittinghelp.com/tos: „does not contain unethical or unwanted commercial content designed to drive traffic to third party sites” | odpowiedź w wątku o liczniku wyłącznie po zgodzie administracji; bez niej nic; kontakt wymaga konta | 0,25 | 1 × 1 ÷ 0,25 = 4 | poza startem (rekomendacja) |
| forum DE: strickforum.de, https://www.strickforum.de/forum/ (aktywne) | dział dziergania aktywny (10.2026) | 2026-11-03, warunki https://www.strickforum.de/forum/ucp.php?mode=terms: „Das Strickforum ist keine Verkaufsplattform.” i „Reine Werbelinks werden kommentarlos gelöscht.”; dział blogów https://www.strickforum.de/forum/viewtopic.php?t=26285: „Jedes Mitglied kann hier einmalig sein eigenes Blog oder seine Website vorstellen. Forumsfremde Einträge werden entfernt.” | nic: dział jest dla bloga lub strony członka, aplikacja to nie blog; wpis o aplikacji tylko po zgodzie operatora | 0,25 | 1 × 0,5 ÷ 0,25 = 2 | poza startem |
| forum PL: Gazeta.pl, działy „Robótki na drutach” https://forum.gazeta.pl/forum/f,15333,robotki_na_drutach.html i „Szydełkomania” https://forum.gazeta.pl/forum/f,23884,Szydelkomania.html | wątki o czytaniu schematu i pomocy z wzorem (tytuły, odczyt 2026-11-03); dat ostatnich wpisów nie ustalono, więc aktywność niepotwierdzona | 2026-11-03, regulamin serwisów https://pomoc.gazeta.pl/pomoc/7,154322,12911765,zasady-korzystania-z-serwisow-internetowych-agory-sa.html, § 9.4: „Niedopuszczalne jest także umieszczanie przez uczestników na stronach Forum.gazeta.pl oraz w komentarzach pod artykułami: a) przekazów reklamowych”; § 9.10: reklama „wyłącznie” na forach ogłoszeniowych i sponsorowanych oraz przez uczestników uprawnionych przez Gazeta.pl; § 9.1: login nie może być „oznaczeniem komercyjnym” (produkt, usługa) | nic: oba działy nie są ogłoszeniowe ani sponsorowane, Oczko nie jest uprawnionym uczestnikiem; wpis o aplikacji niedozwolony | — | 0 | poza listą |
| Reddit: r/knitting https://www.reddit.com/r/knitting/ i r/crochet https://www.reddit.com/r/crochet/ | **przeczytane (właściciel, 2026-11-03): autopromocja aplikacji zakazana na r/knitting; na r/crochet tylko w comiesięcznym wątku promocyjnym** | r/knitting, 2026-11-03 (tekst wklejony przez właściciela), Rule 6 „No spam, no self-promotion”: „Promotional content is not allowed in r/knitting with the exception of self-designed patterns.” oraz „You may not link directly to your own Instagram, website, etc.” · r/crochet, 2026-11-03, Rule 4: „No self-promotion (including pattern tester requests & surveys) except in the monthly promo thread.”; Rule 14: „Please don't use or suggest the use of AI/ChatGPT” (dotyczy treści postów; aplikacja nie używa AI) · wcześniej: 2026-11-03 `about/rules.json` obu subredditów → HTTP 403. Platforma, 2026-11-03, https://redditinc.com/policies/reddit-rules, Rule 2: „Abide by community rules. Participate authentically in communities where you have a personal interest, and do not spam or engage in disruptive behaviors (including content manipulation) that interfere with Reddit communities.” Zasada autopromocji każdego subreddita: do odczytu przez właściciela (lista startowa, krok 5b) | nieustalona do odczytu; do tego czasu nic | — | — | poza listą do kroku 5b |
| fora EN/NO z zakazem reklamy, portal wzorów | — | reklama zakazana albo tylko dla autorów wzorów | nic | — | 0 | poza listą |
| agregatory aplikacji | publiczność techniczna, nie dziergający | wpis autora bez próśb o głosy | — | 1 (dzień startu) | 0,5 × 1 ÷ 1 = 0,5 | poza listą |
| największy serwis dziewiarski (grupy), grupy społecznościowe, JA i FR | — | **nie sprawdzono** (logowanie; P-145 D4a; strona zasad społeczności tego serwisu 2026-11-03 → HTTP 500; adres i regulamin serwisu w warsztacie, P-107 (3)) | — | — | — | poza listą |

Skala [OCENA]: efekt 0–3 (zasięg wśród person), pewność 0–2 (przeczytana reguła i dowód niszy), godziny właściciela na tydzień. Heurystyka roli, nie norma.

## ASO — propozycja dla roli 10 (P-145 D2a; P-148 E1-3a)
Znaki i bajty UTF-8 policzone skryptem; nazwa ≤ 30, podtytuł ≤ 30, słowa ≤ 100 B, każde > 2 znaki, bez nazw innych firm i aplikacji. **Stan 2026-11-03:** wiersze en = `docs/wydanie/metadane/en.store.json` (K1, P-484; nazwa N0 i podtytuł S0 bez zmian; en-AU = en-GB, en-CA = en-US); nazwy wszystkich lokalizacji = `nazwy.store.json` po P-170 i P-172 (fr-FR i nb „Oczko”, nie „Maille”/„Maske”); fi „Silmukka: kerroslaskuri” zgodne z P-174 (sprawdzone skryptem, brak rozbieżności). Słowa pl, ja, nb, de-DE, fr-FR z 2026-10-26 (badanie fraz E1), bez zmian.

| Lok. | Nazwa | Podtytuł | Słowa kluczowe | B |
|---|---|---|---|---|
| en-US, en-CA | Oczko: Row Counter | Knit & crochet, no account | knitting,stitch,tracker,pattern,pdf,yarn,stash,needles,project,tally,gauge,crochet,amigurumi,swatch | 99 |
| en-GB, en-AU | Oczko: Row Counter | Knit & crochet, no account | knitting,stitch,tracker,pattern,pdf,yarn,wool,stash,needles,project,tally,gauge,crochet,amigurumi | 97 |
| pl | Oczko: Licznik rzędów | Druty i szydełko, bez konta | dzierganie,włóczka,oczka,rzędy,wzór,pdf,projekt,robótki,szydełkowanie,druty,notatki,zapas | 95 |
| ja | 編み目: 編み物カウンター | かぎ針・棒針の段数と編み図 | 棒針編み,かぎ針編み,あみぐるみ,目数計算,リマインド,PDF,メモ帳,毛糸管理 | 100 |
| nb | Oczko: Strikk og hekle | Teller for omganger og pinner | strikking,hekling,strikkeapp,omgangsteller,garn,oppskrift,prosjekter,masker,notater,strikkeprosjekt | 99 |
| de-DE | Masche: Reihenzähler | Häkeln, Stricken, eigenes PDF | Strickzähler,Maschenzähler,Wolle,Garn,Nadeln,Strickmuster,Häkelmuster,Handarbeit,Projekte | 92 |
| fr-FR | Oczko: Compteur de rangs | Tricot & crochet, votre patron | tricoter,crocheter,laine,pelote,aiguilles,mailles,projet,modèle,amigurumi,PDF,notes | 84 |

Podtytuły awaryjne de, fr, ja (wersja bez słów o wzorze, gdyby funkcja wzoru nie przeszła OG-07): **do 09** — w tabeli nie ma dla nich wersji bez wzoru, a tekstów obcych tu nie piszę; podtytuły z tabeli (wszystkie trzy niosą wzór) obowiązują tylko po OG-07. Wersja robocza en: „Knit & crochet, no account” nie zawiera wzoru; wariant S1 z wzorem — test strony produktu H-12 po 1.0 (P-484).

**Hipoteza dla storefrontów z językiem dodatkowym (obok H-13; ocena z H-13, 2027-01-09):** w storefroncie, w którym kraj nie ma własnej lokalizacji metadanych (PL: domyślny en-GB), wyszukiwanie może korzystać ze słów lokalizacji dodatkowej — więc słowa en-GB mogłyby dawać wyświetlenia z wyszukiwania w PL niezależnie od słów pl. To założenie, nie wiedza: u źródła pierwotnego niepotwierdzone (zob. „Nie wiemy” niżej). Pomiar: pobrania z wyszukiwania ÷ wszystkie w PL (App Analytics); próg i wpis do `hipotezy.json` dopiero po decyzji koordynatora (limit 3 aktywnych H).

Warunki: słowa o wzorze (pattern, pdf, wzór, 編み図, oppskrift, Strickmuster, eigenes PDF, modèle, votre patron) tylko po potwierdzeniu funkcji wzoru (OG-07); bez słów o zegarku, ekranie blokady i widżecie do potwierdzenia przez 07 (P-146); bez słów o dodawaniu i ujmowaniu oczek (F-40 PÓŹNIEJ). Do przeglądu native speakera: ja 目数計算 i あみぐるみ, nb omgang/pinne, de umlauty, fr patron/modèle, wymowa „Oczko” w ja. Kategoria: wyniki fraz to głównie Lifestyle (rekomendacja badania), decyduje rola 10. Nie wiemy: liczby wyszukań (bez płatnych narzędzi) ani tego, czy storefront z językiem dodatkowym indeksuje słowa tej lokalizacji.

## Linia bazowa najlepszych w niszy (E1)
Trzy najczęściej oceniane aplikacje tej samej pracy i jedna szybko rosnąca (strona produktu, wersje, odpowiedzi, recenzje; odczyt 2026-10-26, szczegóły w warsztacie): obietnica w pierwszej linii to licznik z własnym wzorem; rytm wersji nie tłumaczy oceny (4 wersje w roku przy ocenie 4,83); najlepsze odpowiedzi na recenzje podają konkret naprawy; recenzje karzą okna zakupu przy starcie, utratę danych i zabieranie opłaconych funkcji. Blogi i newslettery autorów zamarłe (ostatnie wpisy 2022–2024) — kanału własnego nie proponuję.

## Decyzje E1 (przyjęte: P-148 — E1-1a, E1-2a, E1-3a jako propozycja dla 10, E1-4a; nazwa w sklepie do decyzji właściciela, opcje w E2)
| ID | Pytanie | Opcje | Rekomendacja |
|---|---|---|---|
| E1-1 | kanały startu | (a) tylko sklep przez 8 tygodni (ASO, recenzje, prośba o ocenę, strona www); społeczności na punkcie kontrolnym albo z 1.1; (b) sklep + prośba o zgodę jednego forum EN albo DE | (a), jak Trening |
| E1-2 | pozycjonowanie | przyjąć zdanie i tabelę z warunkami; albo przekaz funkcyjny (H-03 (b)) | przyjąć |
| E1-3 | ASO | pola 7 lokalizacji dla roli 10 z warunkami; albo wariant pl z angielskimi frazami | przyjąć pola |
| E1-4 | „knitting days” w opisie sklepu | zgłoszenie do 02/04: „5 project days” (en) | przekazać do 02 |

## Powrót i opinie (E2)
### Rytm pracy i co daje powrót
- **Rytm:** praca J-01 to każda sesja przy robótce (od kilku minut do godzin), J-05 to powrót po tygodniach albo latach (`docs/brd/odkrywanie.md`, J-01, J-05, „Kontekst użycia”). Typ aplikacji: narzędzie na sesję — liczy się szybki start w ostatnim miejscu.
- **Co daje powrót (kontrakt 1.0):** otwarcie w ostatnim miejscu (F-49, F-18), notatka przy liczniku (F-15), historia zmian z cofnięciem (F-02), znacznik we wzorze (F-26, warunek OG-07), „ostatnia praca N dni temu” na liście (F-54), kalendarz dni i podsumowanie okresu (F-59), pełny eksport (F-32). Wniosek: powrót daje wartość bez żadnego mechanizmu nacisku; nowych funkcji powrotu nie proponuję (zasada wspólna 18).
- **Linia bazowa:** recenzje liderów chwalą „pick up where you left off” i karzą utratę danych; o seriach i powiadomieniach 0 z 32 wzmianek w próbce (brak wzmianki, nie dowód).

### Macierz powiadomień
| Powiadomienie | O co prosił użytkownik | Wyzwalacz | Poziom przerwania | Zgoda i wyłączenie | Focus | Anulowanie |
|---|---|---|---|---|---|---|
| **brak w 1.0** | — | — | — | — | — | — |

Wersja 1.0 nie ma powiadomień push ani lokalnych: przypomnienie „co N rzędów” (F-06, F-48) to wibracja i widok w trakcie liczenia, a BRD wprost wyklucza licznik serii i przypomnienia o niedzierganiu (`docs/brd/wymagania-dni.md:30`, P-043). Rekomendacja roli 11: **zostaje bez powiadomień**. Jeśli kiedyś wejdzie przypomnienie, to tylko o rzeczy zaplanowanej przez użytkownika (np. termin F-61), ze zgodą w kontekście i wyłączeniem w aplikacji (4.5.4, 5.1.2(i)), nigdy „dawno cię nie było”; ścieżka ZM → 03.

### Etyka powrotu (sprawdzenie kontraktu 1.0)
| Ryzyko z tabeli modułu | Stan w 1.0 | Wynik |
|---|---|---|
| seria dni zerowana przerwą | brak (BR-DNI, P-043) | zgodne |
| „Dawno cię nie było” | F-54 pokazuje fakt „ostatnia praca N dni temu” bez wezwania | zgodne; tekst neutralny według głosu 04 |
| fałszywy postęp | % tylko z celów części (F-60); część bez celu oznaczona | zgodne |
| poziomy, odznaki | brak | zgodne |
| koszt odejścia | pełny darmowy eksport zawsze, także przy limicie (KP-02) | zgodne |
| nagroda za ocenę, ocena jako warunek | brak; prośba tylko systemowa (OG-15) | zgodne (sekcja 3, 3.2.2(x)) |
| wina w tekstach | cel dzienny i „termin minął, zostało N rzędów” to fakty | zgodne; tekst przez 04 |
| filtrowanie opinii | „Oceń” i „Zgłoś problem” to dwa niezależne wejścia | **zasada:** nigdy pytanie o zadowolenie przed prośbą ani rozwidlenie „podoba się → oceń / nie → zgłoś” (sekcja 3: „filtered”, 5.6.3) |

### Prośba o ocenę — OP-33 (propozycja ZM do 03)
Stan: BR-DAN-012 (MVP, F-64) — systemowa prośba po zamknięciu karty ukończenia; test akceptacyjny woła ją przy każdym zamknięciu (`tests/akceptacja/ekrany/ukonczenie.test.tsx:38`). Chwila i własny limit: P-150 E2-1a (niżej); drugi moment (dni z robótką): P-1246, 1.0.4.

Reguły z dnia pracy (odczyt 2026-10-26): „a maximum of three times within a 365-day period”, „don’t call it in response to a button tap or other user action”, w TestFlight „this method has no effect” (StoreKit, RequestReviewAction); „Avoid asking for a rating on first launch or during onboarding”, „Consider allowing at least a week or two between requests” (HIG, Ratings and reviews).

Wzorzec Treningu (`trening/docs/26-prosba-o-ocene.md`): czysta funkcja, odstęp 14 dni, najwyżej 1 na wersję, pole „kiedy i w której wersji ostatnio prosiliśmy” w ustawieniach bez podbicia schematu; Trening nie ma linku „Oceń” w Ustawieniach, Oczko ma (P-059 (3a), bez zmian).

**Propozycja (E2-1):** chwila bez zmian (zamknięcie karty ukończenia — naturalny koniec pracy; ukończenie projektu już jest dowodem zaangażowania, więc bez progu N); **własny limit jak Trening: odstęp ≥ 14 dni i najwyżej 1 na wersję aplikacji**; zapis `ostatniaProsba = { wersja, dzien }` w konfiguracji (05) w chwili wywołania (nie wiemy, czy system pokazał okno). Liczby w module konfiguracji (ARCH-05): `ODSTEP_PROSBY_DNI = 14`, `PROSB_NA_WERSJE = 1`.

Czysta funkcja `czyProsicOOcene({ zdarzenie, wersja, ostatniaProsba, dzis, dostepna })` → `true | false`. Wektory:
| ID | Stan | Oczekiwane |
|---|---|---|
| PO-01 | pierwsze uruchomienie, zdarzenie „start” | nie |
| PO-02 | zamknięto kartę ukończenia, brak wcześniejszej prośby, `dostepna` | tak |
| PO-03 | zamknięto kartę, ta sama wersja co przy ostatniej prośbie (odstęp 30 dni) | nie |
| PO-04 | inna wersja, 13 dni od ostatniej prośby | nie |
| PO-05 | inna wersja, dokładnie 14 dni | tak |
| PO-06 | liczenie, cofnięcie, komunikat limitu, okno „Uczciwe zasady”, ekran zakupu | nie |
| PO-07 | stuknięcie „Oceń” w Ustawieniach | nie (otwiera `action=write-review`) |
| PO-08 | `isAvailableAsync()` = false (TestFlight) | nie |
| PO-09 | `dzis` wcześniej niż `ostatniaProsba.dzien` (zegar cofnięty) | nie |
| PO-10 | drugi projekt ukończony tego samego dnia po prośbie | nie |
| PO-11 | brak albo uszkodzony zapis `ostatniaProsba` | jak brak prośby (PO-02), zapis po wywołaniu |

Koszt [OCENA]: 05 pole konfiguracji 0,25 h, 08 funkcja i wywołanie 0,5 h, 07 test z wektorów 0,25 h. Bez nowego tekstu (okno systemowe). Czy zapis `ostatniaProsba` wymaga zgody z PKE art. 399 (wyjątek usługi „żądanej”), `[DO USTALENIA]` jak w module; Trening przechowuje takie pole w ustawieniach.

#### Drugi moment: dni z robótką (P-1246, P-1247; 1.0.4; 2026-12-14)
Problem (KO-283): projekt trwa tygodnie, nie każdy oznacza ukończenie, więc prośba tylko po zamknięciu karty ukończenia pada rzadko albo wcale. Właściciel 14.12.2026: „B” (drugi moment po kilku dniach aktywnego liczenia, poza liczeniem, te same limity).

Źródła z dnia pracy (odczyt 2026-12-14, surowy JSON stron dokumentacji Apple): HIG „Ratings and reviews” — „Ask for a rating only after people have demonstrated engagement with your app or game”, „some possible ways to do this involve looking at how many times or how frequently people launch your app, the number of features someone explores, or the number of tasks they complete”, „Look for natural breaks or stopping points”; StoreKit „Requesting App Store reviews” — „Avoid showing a request for a review immediately when a user launches your app, even if it isn’t the first time it launches”, w przykładzie warunek „at least four times. This number is arbitrary”, a prośba pada po kilku sekundach na ekranie końca („must pause on the Process Completed scene for a few seconds”); RequestReviewAction — limit 3 w 365 dniach, „don’t call it in response to a button tap or other user action”. Trening (`trening/docs/26-prosba-o-ocene.md`, `lib/review.ts`): po ukończonym treningu, próg 3 (przed blokadą przy 5 darmowych dniach), 14 dni, 1 na wersję.

| Opcja zdarzenia | Kompromis |
|---|---|
| **A (wybrana): pierwsze wejście na zakładkę bez „+1” (Projekty, Historia) w dniu z robótką, po kilku sekundach** | obejmuje liczenie z „Dziś”, licznika, zegarka i ekranu blokady; naturalna przerwa (osoba odeszła od liczenia); miejsce jak okno „Uczciwe zasady” (`docs/design/design-spec.md:107`, KP-16). Kto nie opuszcza „Dziś”, nie dostanie prośby z tego momentu |
| B: wyjście z ekranu licznika po ≥ 1 rzędzie | najbliżej Treningu (koniec sesji), ale pomija kartę „+1” na „Dziś” (P-545) i zegarek; ekran docelowy to zwykle „Dziś” z „+1” |
| C: koniec sesji stopera | tylko osoby ze stoperem (F-21) |

Próg: `PROG_DNI_PROSBY = 3` różne dni z robótką (definicja z `docs/brd/wymagania-dni.md`, P-195 Q3b; ta sama co kalendarz Historii) łącznie z dziś — analogia Treningu (P-087), liczba [OCENA] bez źródła dziedzinowego; 5 = limit darmowych dni (prośba przy blokadzie), 7 = darmowa osoba czeka ok. 2 miesiące. Wspólny limit z momentem 1: klucz `ostatnia_prosba_o_ocene`, 1 na wersję, 14 dni. Dodatkowe `false`: darmowe dni miesiąca wyczerpane; w tym wejściu pokazuje się okno „Uczciwe zasady” (najwyżej jedno okno, jak Trening `onSummaryShown`).

**Wektory — propozycja roli 11** (wyrocznię JSON zapisuje 05 w `docs/architektura/wektory-prosby-o-ocene.json`; nazwy pól wejścia ustala 05). Wspólne wejście, jeśli wiersz nie mówi inaczej: `zdarzenie = wejscie_na_spokojny_ekran`, `wersja = 1.0.4`, `dzis = 2026-12-20`, `dostepna = true`, brak `ostatniaProsba`, dni z robótką = 3, ostatni dzień z robótką = `2026-12-20`, limit niewyczerpany, bez innego okna.
| ID | Stan | Oczekiwane |
|---|---|---|
| PO-12 | wspólne wejście (próg N = 3, dziś dzień z robótką) | tak |
| PO-13 | dni z robótką = 2 (N − 1) | nie |
| PO-13b | dni z robótką = 40 (dużo ponad próg) | tak |
| PO-14 | ostatni dzień z robótką `2026-12-19` (dziś bez robótki) | nie |
| PO-15 | ostatni dzień z robótką `2026-12-21`, później niż `dzis` (zegar cofnięty) | nie |
| PO-15b | `ostatniaProsba = { 1.0.3, 2027-01-05 }`, później niż `dzis` (zegar cofnięty), próg spełniony | nie |
| PO-16 | ten sam dzień: `ostatniaProsba = { 1.0.4, 2026-12-20 }` (prośba po ukończeniu dziś) | nie |
| PO-16b | ten sam dzień, inna wersja: `ostatniaProsba = { 1.0.3, 2026-12-20 }` (0 dni < 14) | nie |
| PO-17 | brak danych o dniach: liczba dni nieobecna, `null`, `NaN`, ujemna, ułamek; ostatni dzień nieobecny albo nie data RRRR-MM-DD | nie (każdy wariant) |
| PO-18 | darmowe dni miesiąca wyczerpane | nie |
| PO-19 | w tym wejściu pokazuje się okno „Uczciwe zasady” | nie |
| PO-20 | `ostatniaProsba = { 1.0.3, 2026-12-06 }` (inna wersja, dokładnie 14 dni), próg spełniony | tak |
| PO-20b | `ostatniaProsba = { 1.0.3, 2026-12-07 }` (13 dni) | nie |
| PO-21 | `zdarzenie = zamknieto_karte_ukonczenia`, dni z robótką = 1 (moment 1 bez progu — PO-02 bez zmian) | tak |
| PO-21b | `zdarzenie = plus` / `start` / `komunikat_limitu` przy spełnionym progu | nie |
| PO-21c | `dostepna = false` (TestFlight) przy spełnionym progu | nie |

**Miara skutku (P-1247):** liczba ocen per storefront w App Store Connect → Apps → Oczko → Ratings and Reviews (kraj lub region z menu w lewym górnym rogu; App Store Connect Help „View ratings and reviews”, odczyt 2026-12-14). Odczyt bazowy w dniu wydania 1.0.4, potem po 28 i 56 dniach; 5 storefrontów z największą liczbą pobrań w App Analytics w dniu bazowym; dane poza repo (`oczko-warsztat/11-wzrost/`). Werdykt opisowy (przyrost ocen w 28 dniach przed i po) — progu brak, H wymaga decyzji właściciela. Bez resetu podsumowania ocen przy 1.0.4 (decyzja 10, WYD-04).

Przekazanie: `docs/wzrost/oc1-paczka.md` (04 miejsce i opóźnienie, 05 kontrakt i wyrocznia, 01 OP-33 w BRD).

### Opinie i recenzje
- **Pętla opinii wersji 1** (moduł, kontrakt 03): systemowa prośba (F-64), „Oceń” w Ustawieniach (BR-DAN-012), „Zgłoś problem” bez konta (F-57) — wszystkie MVP; sprawdzenie w wydanej wersji: po premierze (07 audit przed wydaniem, rola 11 w reaudycie).
- **Rytm odpowiedzi na recenzje** (w budżecie 1 h/tydz.): raz w tygodniu ok. 15–30 min; en i pl — każda recenzja z treścią; inne języki — tylko ≤ 3★; odpowiedź rzeczowa, z konkretem naprawy albo pytaniem o szczegóły, bez danych osobowych, spamu i marketingu (5.6.1); „When you respond to a customer review, the customer is notified and can update their review” (moduł). Każda odpowiedź to działanie zewnętrzne: w E3 szablony, zgoda właściciela na sposób pracy zapisana w dzienniku.
- **Droga zgłoszenia:** recenzja albo e-mail ze „Zgłoś problem” → błąd: ER do 01 / zgłoszenie do 07 i 08 (szybka poprawka, ADR-0021); prośba o funkcję: ZM do 03 z bramką zasady 18.

## Pomiar (E2)
Źródła bez SDK: App Analytics (odczyt właściciela; metryki sklepu „Available once you have at least five first-time downloads”, odczyt 2026-10-26), oceny i recenzje, zgłoszenia. Bez linków kampanii: `pt` dostępny dopiero, gdy aplikacja ma dane analityczne (moduł) — po premierze. Test modelu V4 (konwersja 4,53%) prowadzi rola 02 (`docs/monetyzacja.md`), nie liczy się do H roli 11.

Cel pobrań (rachunek, [OCENA]): tempo progu opłacalności ≈ 1944 zł/rok ÷ 26 477 zł/rok × ok. 22 500 instalacji/rok (wynik normalny V4 i jego instalacje, `docs/monetyzacja.md`) ≈ **1650 pobrań/rok, ok. 140 miesięcznie, ok. 250 w 8 tygodniach** (proporcja liniowa przy założeniach normalnych 02).

| H | Pytanie (decyzja) | Metryka i źródło | Mierzalność: oczekiwane n, zastępnik | Próg | Min. próba | Data oceny | Werdykt |
|---|---|---|---|---|---|---|---|
| H-11 | czy ASO działa (sam sklep czy powrót do społeczności) | pobrania z App Store Search ÷ wszystkie pobrania, App Analytics | ok. 250 [OCENA]; wyświetlenia z wyszukiwania | ≥ 50% (P-150) | 100 | 2027-01-09 | czeka na dane |
| H-12 | czy strona produktu przekonuje (zrzuty, podtytuł) | pobrania ÷ odsłony strony z App Store Search | ok. 400 odsłon [OCENA]; pobrania z wyszukiwania w tygodniu | ≥ 30% (P-150) | 100 | 2027-01-09 | czeka na dane |
| H-13 | czy metadane w języku kraju działają (kolejność 09, ASO kolejnych języków) | pobrania z wyszukiwania ÷ wszystkie w JP, NO, DE, FR | ok. 45 [OCENA]; wyświetlenia z wyszukiwania w JP | ≥ 40% (P-150) | 30 | 2027-01-09 | czeka na dane |

Pliki: `docs/wzrost/hipotezy.json` (progi), `docs/wzrost/hipotezy.mjs` (z modułu roli, przedział Wilsona, z = 1,645); `node docs/wzrost/hipotezy.mjs docs/wzrost/hipotezy.json` — kod 0 (2026-10-26). Dane zmierzone tylko w `oczko-warsztat/11-wzrost/`. Próba z opt-in i źródła ruchu nie są losowe — przedział to uproszczenie. Nazwa źródła „App Store Search” z Treningu (`docs/45`), dziś nieodczytana (strona pomocy ładuje treść skryptem) — sprawdzi właściciel przy pierwszym odczycie.

## Nazwa w sklepie (P-157: lokalne słowo marki w każdym języku; kontrole P-159)
Reguła (P-157, zmienia P-149/P-152): „<lokalny termin dziewiarski na »oczko«>: <opis z badania fraz>”, pole Name ≤ 30 znaków; to samo słowo pod ikoną (`CFBundleDisplayName` w `locales/systemowe/<język>.json`, ADR-0017) i przed dwukropkiem w sklepie. Kontrole na każdy język (odczyt 2026-10-26, rola 11 fix P-157-NAZWY):
1. **Termin** z przeczytanego źródła szczebla ≤ 3 (P-017): rejestr 06 (`oczko-warsztat/06-tresci/`, DROPS jako pojedyncze terminy — P-104, P-106, P-159 (b)), inwentarz S-* (`strona-katalog/…/B-inwentarz-jezyki-rysunki.md` §0) i runda P-159 (c): źródła Z-* w `oczko-warsztat/11-wzrost/2026-10-26-fix/zrodla/REJESTR.md`. Źródło poniżej szczebla 3 nie potwierdza — zapas.
2. **App Store:** wyszukiwarka sklepu (iTunes Search API) w storefroncie kraju i w US; kolizja = aplikacja, której nazwa zaczyna się od tego słowa, w tej samej niszy (robótki, liczenie rzędów). Aplikacje innych branż o tej samej nazwie opisane, nie blokują.
3. **Znaki towarowe USA** (USPTO, API wyszukiwarki znaków): kolizja = żywy znak słowny identyczny z terminem (bez diakrytyków, cyrylica i CJK w transliteracji) w klasie 9 albo 41 (P-159 Q3a, jak P-152).
4. **Zapas „Oczko”** przy kolizji albo braku źródła, z powodem w tabeli (P-157 (4)); „Oczko” sprawdzone: P-152, P-155.

Wynik: **21 języków z lokalnym słowem** (w tym pl), **14 z zapasem „Oczko”** (en, cs, bg, lt, lv, it, es, es-419, pt-BR, nl, tr, id, vi, ko). Nazwy aplikacji i firm z wyników — tylko w warsztacie (`e1/terminy-*-wynik.json`), tu opisowo.

| Język aplikacji | Lokalizacja App Store | Pod ikoną | Pełna nazwa w sklepie | Znaki | Słowo marki: termin i źródło | Kontrole (App Store, USPTO kl. 9/41) | Część opisowa |
|---|---|---|---|---|---|---|---|
| pl | pl | Oczko | Oczko: Licznik rzędów | 21 | oczko — zrodla-pl (książki, szczebel 3), DROPS | App Store: brak w niszy; USPTO: brak identycznego w kl. 9/41; TMview: P-155 | badanie fraz E1 |
| en | en-US, en-GB, en-AU, en-CA | Oczko | Oczko: Row Counter | 18 | zapas: „stitch” (CYC) koliduje — P-152 | — | badanie fraz E1 |
| cs | cs | Oczko | Oczko: počítadlo řad | 20 | zapas: „oko” (DROPS cs) — USPTO: 4 identyczne znaki w kl. 9/41 | — | przekład roboczy — badanie fraz: rola 10 |
| sk | sk | Očko | Očko: počítadlo radov | 21 | očko — Z-sk (instytucja rzemiosła, szczebel 3) | App Store: brak w niszy (1 aplikacja innej branży o tej nazwie); USPTO: brak identycznego w kl. 9/41; TMview: pilne (CZ/SK) | przekład roboczy — badanie fraz: rola 10 |
| hr | hr | Očica | Očica: brojač redova | 20 | očica — Z-hr (encyklopedia instytutu leksykograficznego, szczebel 3) | App Store: brak w niszy; USPTO: brak identycznego w kl. 9/41 | przekład roboczy — badanie fraz: rola 10 |
| sl | sl | Petlja | Petlja: števec vrst | 19 | petlja — Z-sl (państwowy schemat kwalifikacji rzemiosła, szczebel 3) | App Store: brak w niszy; USPTO: brak identycznego w kl. 9/41 | przekład roboczy — badanie fraz: rola 10 |
| sr | — (brak w ASC) | Петља | — (brak lokalizacji w ASC) | — | петља — Z-sr (czasopismo muzeum narodowego, szczebel 3) | App Store: brak w niszy; USPTO: brak identycznego w kl. 9/41 (PETLJA) | przekład roboczy — badanie fraz: rola 10 |
| bg | — (brak w ASC) | Oczko | — (brak lokalizacji w ASC) | — | zapas: „бримка” tylko ze źródła poniżej szczebla 3 | — | przekład roboczy — badanie fraz: rola 10 |
| uk | uk | Петля | Петля: лічильник рядів | 22 | петля — zrodla-uk (podręcznik szkolny, s. 34, szczebel 3) | App Store: brak w niszy; USPTO: brak identycznego w kl. 9/41 (PETLYA, PETLIA) | przekład roboczy — badanie fraz: rola 10 |
| ru | ru | Петля | Петля: счётчик рядов | 20 | петля — zrodla-ru (książka wydawcy, s. 6, szczebel 3) | App Store: brak w niszy (1 gra o innej nazwie); USPTO: brak identycznego w kl. 9/41 | przekład roboczy — badanie fraz: rola 10 |
| lt | — (brak w ASC) | Oczko | — (brak lokalizacji w ASC) | — | zapas: „akis” tylko ze wzoru sklepu (szczebel 4) | — | przekład roboczy — badanie fraz: rola 10 |
| lv | — (brak w ASC) | Oczko | — (brak lokalizacji w ASC) | — | zapas: brak przeczytanego źródła (hosty .lv niedostępne) | — | przekład roboczy — badanie fraz: rola 10 |
| et | — (brak w ASC) | Silmus | — (brak lokalizacji w ASC) | — | silmus — DROPS et (szczebel 3, P-159) | App Store: brak w niszy; USPTO: brak identycznego w kl. 9/41 | przekład roboczy — badanie fraz: rola 10 |
| hu | hu | Szem | Szem: sorszámláló | 17 | szem — DROPS hu (szczebel 3, P-159) | App Store: brak w niszy; USPTO: brak identycznego w kl. 9/41 | przekład roboczy — badanie fraz: rola 10 |
| ro | ro | Ochi | Ochi: numărător de rânduri | 26 | ochi (l.mn. ochiuri) — Z-ro (podręcznik ministerstwa, Mołdawia, szczebel 3) | App Store: brak w niszy (aplikacje innej branży); USPTO: brak identycznego w kl. 9/41 | przekład roboczy — badanie fraz: rola 10 |
| de | de-DE | Masche | Masche: Reihenzähler | 20 | Masche — S-JUN, DROPS de (szczebel 3) | App Store: brak w niszy; USPTO: brak identycznego w kl. 9/41 | badanie fraz E1 |
| fr | fr-FR | Maille | Maille: Compteur de rangs | 25 | maille — DROPS fr (szczebel 3, P-159) | App Store: brak w niszy; USPTO: brak identycznego w kl. 9/41 (8 identycznych w innych klasach) | badanie fraz E1 |
| it | it | Oczko | Oczko: contagiri per maglia | 27 | zapas: „maglia” (S-LG, DROPS) — App Store: aplikacje w tej samej niszy | — | przekład roboczy — badanie fraz: rola 10 |
| es | es-ES | Oczko | Oczko: contador de vueltas | 26 | zapas: „punto” (S-KAT, DROPS) — App Store: aplikacja w tej samej niszy | — | przekład roboczy — badanie fraz: rola 10 |
| es-419 | es-MX | Oczko | Oczko: contador de vueltas | 26 | zapas: „punto” (Z-es419, producent MX, szczebel 3) — kolizja jak es | — | przekład roboczy — badanie fraz: rola 10 |
| pt | pt-PT | Malha | Malha: contador de carreiras | 28 | malha — DROPS pt „malha ou ponto” (szczebel 3, P-159); wariant PT [OCENA]: słownik nie wskazuje kraju, „ponto” odpada w pt-BR | App Store: brak w niszy; USPTO: brak identycznego w kl. 9/41 | przekład roboczy — badanie fraz: rola 10 |
| pt-BR | pt-BR | Oczko | Oczko: contador de carreiras | 28 | zapas: „ponto” (S-CIR) — USPTO: identyczny znak w kl. 41 | — | przekład roboczy — badanie fraz: rola 10 |
| nl | nl-NL | Oczko | Oczko: toerenteller | 19 | zapas: „steek” (S-SCH, DROPS) — USPTO: identyczny znak w kl. 9 | — | przekład roboczy — badanie fraz: rola 10 |
| sv | sv | Maska | Maska: varvräknare | 18 | maska — S-JAR, DROPS sv (szczebel 3) | App Store: brak w niszy (aplikacje innej branży); USPTO: brak identycznego w kl. 9/41 | przekład roboczy — badanie fraz: rola 10 |
| da | da | Maske | Maske: pindetæller | 18 | maske — S-HJE, DROPS da (szczebel 3) | App Store: brak w niszy (1 aplikacja innej branży o tej nazwie); USPTO: brak identycznego w kl. 9/41 | przekład roboczy — badanie fraz: rola 10 |
| nb | no | Maske | Maske: Strikk og hekle | 22 | maske — S-SAN, DROPS nb (szczebel 3) | App Store: brak w niszy; USPTO: brak identycznego w kl. 9/41 | badanie fraz E1 |
| fi | fi | Silmukka | Silmukka: kerroslaskuri | 23 | silmukka — S-TAI, DROPS fi (szczebel 3) | App Store: brak w niszy; USPTO: brak identycznego w kl. 9/41 | przekład roboczy — badanie fraz: rola 10 |
| tr | tr | Oczko | Oczko: sıra sayacı | 18 | zapas: „ilmek” (Z-tr, podręcznik ministerstwa) — App Store: aplikacja w tej samej niszy | — | przekład roboczy — badanie fraz: rola 10 |
| el | el | Πόντος | Πόντος: μετρητής σειρών | 23 | πόντος — Z-el (strona wydawcy, szczebel 3) | App Store: brak w niszy; USPTO: brak identycznego w kl. 9/41 (PONTOS: 4 identyczne w innych klasach) | przekład roboczy — badanie fraz: rola 10 |
| id | id | Oczko | Oczko: penghitung baris rajut | 29 | zapas: „tusuk” tylko ze źródła poniżej szczebla 3 i w innym znaczeniu (rodzaj ściegu) | — | przekład roboczy — badanie fraz: rola 10 |
| ms | ms | Gelungan | Gelungan: pembilang baris kait | 30 | gelungan — Z-ms (słownik narodowego instytutu języka, szczebel 3) | App Store: brak w niszy; USPTO: brak identycznego w kl. 9/41 | przekład roboczy — badanie fraz: rola 10 |
| vi | vi | Oczko | Oczko: đếm hàng đan móc | 23 | zapas: brak przeczytanego źródła („mũi” — [OTWARTE]) | — | przekład roboczy — badanie fraz: rola 10 |
| ja | ja | 編み目 | 編み目: 編み物カウンター | 13 | 編み目 — S-NV (wydawca, szczebel 3) | App Store: brak w niszy; USPTO: brak identycznego w kl. 9/41 (AMIME) | badanie fraz E1 |
| ko | ko | Oczko | Oczko: 뜨개질 단수 카운터 | 17 | zapas: „코” (Z-ko, producent) — USPTO: transliteracja KO ma identyczne znaki w kl. 9/41; „코” to też „nos” | — | przekład roboczy — badanie fraz: rola 10 |
| zh-Hant | zh-Hant | 針目 | 針目: 編織段數計數器 | 11 | 針目 — Z-zh-Hant (baza terminów instytutu państwowego, szczebel 3) | App Store: brak w niszy; USPTO: brak identycznego w kl. 9/41 (ZHENMU) | przekład roboczy — badanie fraz: rola 10 |

Lokalizacje bez strony w App Store Connect (sr, bg, lt, lv, et) mają tylko nazwę pod ikoną. Części opisowe poza 7 lokalizacjami z badania fraz to przekład roboczy (badanie fraz i przegląd tłumacza: rola 10, P-145 D2a). Długości policzone skryptem (`oczko-warsztat/11-wzrost/2026-10-26-fix/e1/tabela-p157.py`); kontrola tabeli `oczko-warsztat/11-wzrost/2026-10-26-fix/kontrola-p157.mjs`. [OTWARTE] dla 06: vi („mũi”), lv („valdziņš”), bg, lt, id — źródło szczebla ≤ 3 przywraca lokalne słowo w kolejnej wersji, jeśli kontrole 2–3 przejdą.

**Krok właściciela przed wpisem nazw w App Store Connect — TMview (ok. 15 min):** https://www.tmdn.org/tmview/ → dla każdego hasła: „Trade mark name” = hasło (dokładne), „Nice class” = 9 i 41, status: zarejestrowane i zgłoszone; zapisz liczbę trafień w tych klasach i (przy trafieniu) właściciela i towary. Kolizja = identyczny znak w kl. 9 lub 41 → w tym języku „Oczko”.
| Nr | Hasło | Język | Uwaga |
|---|---|---|---|
| 1 | Očko | sk | **najpierw** — możliwy znak telewizji muzycznej w kl. 41 (CZ/SK) |
| 2 | Očica | hr | — |
| 3 | Petlja | sl (i sr) | — |
| 4 | Петля / Petlya | uk, ru | w TMview także urząd UA |
| 5 | Петља | sr | — |
| 6 | Silmus | et | — |
| 7 | Szem | hu | — |
| 8 | Ochi | ro | — |
| 9 | Masche | de | — |
| 10 | Maille | fr | — |
| 11 | Malha | pt | — |
| 12 | Maska | sv | — |
| 13 | Maske | da, nb | — |
| 14 | Silmukka | fi | — |
| 15 | Πόντος / Pontos | el | — |
| 16 | 編み目 / Amime | ja | urząd JP w TMview |
„Oczko” sprawdzone (P-155); ms „Gelungan” i zh-Hant „針目” — urzędy MY i TW poza zakresem listy (USPTO bez trafień) [OCENA: ryzyko niskie].

**Przekazanie P-157:**
- **09 Lokalizacja:** `CFBundleDisplayName` w `locales/systemowe/<język>.json` = kolumna „Pod ikoną” (35 języków; dane: `oczko-warsztat/11-wzrost/2026-10-26-fix/e1/tabela-p157.json`); przegląd native speakera, czy słowo marki brzmi naturalnie jako nazwa (zwłaszcza el „Πόντος” — też „punkt/morze”, ro „Ochi” — też „oczy”, sl „Petlja”).
- **10 Wydawca:** pole Name = kolumna „Pełna nazwa w sklepie” po kroku TMview; słowa marki nie powtarzać w słowach kluczowych (np. fr „mailles”, de „Maschenzähler” — do rewizji przy ASO).
- **08 Programista:** test zgodności słowa pod ikoną z częścią przed „:” w nazwie sklepu i długości ≤ 30 (jak Trening).

## Decyzje E2 (przyjęte: P-150 — E2-1a, E2-2a, E2-3a; nazwa: P-149, P-152; aneks: P-153 — E2-4a, E2-5a)
| ID | Pytanie | Opcje | Rekomendacja |
|---|---|---|---|
| E2-1 | prośba o ocenę (OP-33) | (a) chwila bez zmian + odstęp 14 dni i 1 na wersję, czysta funkcja z wektorami PO-01–PO-11 (jak Trening); (b) tylko limit systemowy (3 w 365 dni), bez własnego | (a) |
| E2-2 | progi H-11–H-13 | (a) jak Trening: 50% / 30% / 40%, ocena 2027-01-09; (b) bez progów, sam odczyt | (a) |
| E2-3 | powiadomienia | (a) brak w 1.0 i bez nowych; (b) przypomnienie o terminie projektu (F-61) jako ZM | (a) |
| E2-4 | słowo marki w cs, sk, hr | (a) „Očko” (cs, sk) i „Očica” (hr) po potwierdzeniu terminu przez 06, reszta „Oczko”; (b) „Oczko” we wszystkich 35 językach | (a) dla cs i sk; hr — (b) „Oczko” (podobieństwo brzegowe) |
| E2-5 | znaki towarowe UE | właściciel sprawdza TMview (ok. 10 min) przed wpisem nazwy w App Store Connect; albo bez sprawdzenia | sprawdzić |

## Lista startowa (E3; P-148 E1-1a: przez 8 tygodni tylko sklep)
Szkice poza publicznym repo: `oczko-warsztat/11-wzrost/2026-10-26-build/szkice/`. Każde działanie zewnętrzne osobno za zgodą właściciela, wpis w `docs/wzrost/dziennik.md` **przed** działaniem. Kampanie (`ct=`): brak — `pt` z App Store Connect dostępny dopiero po pierwszych danych.

| Krok | Kiedy | Kanał | Szkic / wejście | Kto | Zgoda (słowa, data) | Wynik |
|---|---|---|---|---|---|---|
| 1 | przed wpisem nazwy w ASC | rejestr znaków UE (TMview): 16 haseł z listy P-157, klasy 9 i 41 (ok. 15 min) | lista w sekcji „Nazwa w sklepie” | właściciel | — (odczyt, nie publikacja) | — |
| 2 | przy kroku 11 planu | App Store Connect: nazwa, podtytuł, słowa kluczowe, kategoria (35 lokalizacji) | pola 7 lokalizacji + tabela nazw (rola 10 robi resztę po zamrożeniu) | rola 10 przygotowuje, właściciel wpisuje | — (wydanie: P-087 wyjątek) | — |
| 3 | ok. 12–14.11.2026 | wydanie ręczne po akceptacji Apple (P-147) | — | właściciel | — | — |
| 4 | co tydzień, 8 tygodni | odpowiedzi na recenzje (en, pl zawsze; inne ≤ 3★) | `szkice/odpowiedzi-na-recenzje.md` (7 szablonów EN/PL) | właściciel | [czeka: zgoda na sposób pracy] | — |
| 4b | od dnia wydania, 2–4 grupy dziennie (P-1030) | grupy na Facebooku PL/EN bez zakazu promocji (zasady „ostrożnie” w sesji 2) | `docs/wzrost/szkice-facebook.md` (szkic C z kodem 3 mies. bez odnowienia, P-1031); wybór grup: `oczko-warsztat/11-wzrost/2026-11-24-fb/grupy.md` | właściciel (odczyt grup i wpis) | P-1029 „Bez pytania, ale ostrożnie”; P-1030 „2–4/dzień od razu” (2026-11-24) | — |
| 5 | 2027-01-09 | odczyt App Analytics dla H-11–H-13 (ok. 20 min), dane do warsztatu | `docs/wzrost/hipotezy.json` | właściciel → rola 11 reaudit | — | — |
| 5b | przed 2027-01-09 (DEC-16 b) | odczyt zasad autopromocji r/knitting i r/crochet w przeglądarce właściciela, tylko odczyt, bez wpisu (ok. 10 min): https://www.reddit.com/r/knitting/about/rules i https://www.reddit.com/r/crochet/about/rules, strona „Rules” i wiki, jeśli jest | właściciel wkleja zasady (adres, cytat, data) do wiersza „Reddit” tabeli „Kanały”; wykonuje rola 11 | właściciel | — (odczyt, nie publikacja) | — |
| 6 | punkt kontrolny (2027-01-09) | decyzja: społeczności (szkice próśb o zgodę administracji) albo dalej sam sklep | E1 kanały, wynik H-11 | koordynator / właściciel | — | — |
| 7 | ≥ 3 tygodnie przed 1.1 | nominacja „App Enhancements” (P-147) | `szkice/nominacja-app-enhancements-1-1.md` | właściciel | [czeka] | — |

Plan na złe przyjęcie: krytyczną recenzję zostawiamy i odpowiadamy rzeczowo (szablony 1–3, 5–6); błąd → zgłoszenie do 07/08 (szybka poprawka, ADR-0021) albo ER do 01; prośba o funkcję → ZM do 03. Utrata danych w recenzji = P0 od razu.

## Definicja ukończenia (build), punkt po punkcie
| Punkt | Wynik | Dowód |
|---|---|---|
| plan w budżecie godzin właściciela; płatne tylko jako decyzja | tak: 1 h/tydz. × 8 tyg. (recenzje 15–30 min/tydz., jeden odczyt Analytics); 0 zł; płatnych opcji brak | P-145 D1a; lista startowa |
| każdy kanał na liście startowej ma adres, dowód niszy i regułę z datą | tak: na liście tylko sklep (reguły Apple z odczytem 2026-10-26); fora poza listą, bo bez zgody administracji albo bez odczytu regulaminu | E1 „Kanały”; `oczko-warsztat/…/e1/B-kanaly.md` |
| każde twierdzenie w pozycjonowaniu i szkicach z dowodem; zero statystyk rynkowych bez źródła | tak: tabela dowodów z ID F/BR/P; szkice bez liczb rynkowych; liczby w ASO to odczyty iTunes Search z datą | „Pozycjonowanie”; szkice |
| funkcje powrotu, polecenia i opinii mają ZM w 03 i przeszły tabelę etyki | częściowo: nowych funkcji powrotu i polecenia brak (tabela etyki zgodna); **ZM dla OP-33 (P-150 E2-1a) do zapisania przez 03** | „Powrót i opinie”; przekazanie 03 |
| najwyżej 3 aktywne H z kontrolą mierzalności, progiem i próbą z ID decyzji, datą oceny; `hipotezy.mjs` kod 0 | tak: progi przyjęte w P-150 (E2-2a), `prog.decyzja` = P-150 | `node docs/wzrost/hipotezy.mjs docs/wzrost/hipotezy.json` kod 0 |
| linki kampanii tylko z `pt`; SDK analityki tylko z ADR | tak: bez linków kampanii; bez SDK (ADR-0016, `prywatnosc.md`) | „Pomiar” |
| działania zewnętrzne ze zgodą w dzienniku; nic nie opublikowano; `git diff --cached` bez danych osób i sekretów | tak: dziennik pusty, nic nie wysłano; kontrola `marki.mjs` i przegląd diffu przed każdym commitem | `docs/wzrost/dziennik.md` |

## Przekazanie (E3)
- **03 Zakres:** zapisać ZM dla OP-33 (P-150 E2-1a: odstęp ≥ 14 dni, 1 na wersję, `czyProsicOOcene`, PO-01–PO-11) i zamknąć OP-33 w BR-DAN-012 (z rolą 01); powiadomień w 1.0 brak (P-150 E2-3a).
- **05 Architekt:** pole `ostatniaProsba { wersja, dzien }` w konfiguracji, stałe `ODSTEP_PROSBY_DNI = 14`, `PROSB_NA_WERSJE = 1` (ARCH-05); PKE art. 399 — `[DO USTALENIA]` jak w module.
- **07 Jakość:** test akceptacyjny z wektorów PO-01–PO-11 (dziś `ukonczenie.test.tsx:38` woła prośbę przy każdym zamknięciu karty — zmiana wyroczni po decyzji 03).
- **08 Programista:** funkcja i wywołanie po decyzji 03; test zgodności słowa marki pod ikoną z nazwą w sklepie (jak Trening).
- **04 Studio:** brak nowych tekstów (okno systemowe); ton F-54 i celu dziennego neutralny; „knitting days” → przez 02 (P-148 E1-4a).
- **06 Treści:** terminy cs/sk/hr rozstrzygnięte w P-157 (cs „oko” koliduje → „Oczko”; sk, hr ze źródeł Z-sk, Z-hr); [OTWARTE] vi, lv, bg, lt, id — sekcja „Nazwa w sklepie”; nowych twierdzeń dziedzinowych w pozycjonowaniu brak.
- **09 Lokalizacja:** przegląd native speakera fraz ASO (ja 目数計算, あみぐるみ; nb omgang/pinne; de umlauty; fr patron/modèle) i wymowy „Oczko” w ja.
- **10 Wydawca:** pozycjonowanie (sekcja „Pozycjonowanie” z warunkami), pola ASO 7 lokalizacji, tabela nazw 35 lokalizacji, kategoria (rekomendacja badania: Lifestyle), badanie fraz dla pozostałych 28 lokalizacji po zamrożeniu funkcji; warunek OG-07 dla słów o wzorze.
- **Właściciel:** TMview przed wpisem nazwy (lista P-157, ok. 15 min); recenzje co tydzień (15–30 min); odczyt App Analytics 2027-01-09 (ok. 20 min); nominacja 1.1 ≥ 3 tygodnie przed jej datą. Po dacie oceny: `node tools/assemble.mjs 11-wzrost --tryb reaudit --baza <sha>`.

## Nazwa w sklepie — stan końcowy po TMview (P-174, 2026-10-26)
Tabela wyżej obowiązuje z poprawkami po sprawdzeniu znaków w TMview i rejestrze międzynarodowym: słowo marki „Oczko” (zamiast lokalnego) także w **sk** (P-166), **sl** i **sr** (P-167), **fr** (P-170), **da** i **nb** (P-172), **el** (P-173). Lokalne słowo zostaje w: pl, hr, uk, ru, et, hu, ro, de, pt-PT, sv, fi, ms, ja, zh-Hant.
