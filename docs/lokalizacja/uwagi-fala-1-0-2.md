# Uwagi drugiego przeglądu AI — fala 1.0.2 (LO1, 2026-11-28; KO-247, P-1146…P-1149)
Uwagi pewności średniej (nienaniesione) dla rodzimych recenzentów; poprawki wysokiej pewności są naniesione (zob. `jezyki.md`, kolumna „Drugi przegląd AI”). Źródło: recenzenci sonnet w świeżym kontekście (3 sesje × 11 języków). To dane do decyzji człowieka, nie polecenia.

## el

| klucz | problem | propozycja | pewność |
|---|---|---|---|
| wzor.podpowiedz_tekst | Cudzysłów “Σημείωση” (angielski) — w greckim typograficznie przyjęte są « »; do sprawdzenia, jaki cudzysłów stosują pozostałe istniejące klucze el (spójność ważniejsza) | „«Σημείωση»” zamiast „“Σημείωση”” tylko jeśli reszta pliku el używa « » | średnia |
| licznik.podpowiedz_pytanie vs licznik.plus2_podpis | „done” raz jako „έτοιμη”, raz jako „ολοκληρώθηκαν” — drobna niespójność słownictwa (nieblokujące) | ujednolicić tylko jeśli istniejące klucze el tak robią | średnia |

## es

| klucz | problem | propozycja | pewność |
|---|---|---|---|
| dane.konflikt_a11y_zrodlo (many) | Kategoria „many” w es (CLDR: wielokrotności 1 000 000) wymaga „de” przed rzeczownikiem („1 000 000 de vueltas”); w es-419 jest „de vueltas”, w es brak — niespójność i błąd gramatyczny | many: „Conservar {{count}} de vueltas {{zrodlo}}, {{godzina}}” | wysoka |
| licznik.menu_zdejmij_blokada_opis | „Vuelve al contar de nuevo” — niejednoznaczne/nienaturalne („al contar” = w chwili liczenia, brzmi jak „wraca, by liczyć”) | „Vuelve cuando cuentes de nuevo.” (31 zn.) lub „Reaparece cuando vuelvas a contar.” (33 zn.) | średnia |

## et

| klucz | problem | propozycja | pewność |
|---|---|---|---|
| dane.konflikt_a11y_zrodlo (one/other) | „Jäta” samo znaczy raczej „zostaw/porzuć”; dla „Keep” (zachowaj wersję przy konflikcie) naturalniejsze jest „Säilita” (ew. „Jäta alles”) — do oceny rodzimego recenzenta | „Säilita {{count}} rida {{zrodlo}}, {{godzina}}” | średnia |
| formularz.podpowiedz_opis | „Kuni üks kord rea kohta” brzmi kalkowo | „Maksimaalselt üks kord rea kohta.” | średnia |

## fi

| klucz | problem | propozycja | pewność |
|---|---|---|---|
| aktywnosc.stuknij_dwa | „kun valmiita” — partitiivi jest błędny przy orzeczniku po „kun [ne ovat]”; poprawny orzecznik w mianowniku l.mn. | „napauta, kun valmiit” (20 zn.) | wysoka |
| wzor.podpowiedz_tekst | Cudzysłów “Muistio” w stylu angielskim; w fińskim zwykle ”Muistio” (oba znaki jako prawy cudzysłów) — do potwierdzenia przez rodzimego recenzenta i spójności z resztą pliku fi | ”Muistio”-painike, jeśli reszta fi używa ” ” | średnia |

## fr

| klucz | problem | propozycja | pewność |
|---|---|---|---|
| dane.konflikt_a11y_zrodlo (many) | Kategoria „many” we fr (CLDR: wielokrotności 1 000 000) wymaga „de” przed rzeczownikiem („1 000 000 de rangs”) | many: „Garder {{count}} de rangs {{zrodlo}}, {{godzina}}” | wysoka |
| wzor.podpowiedz_tekst | „Explications écrites en texte” — kalka; naturalniej „sous forme de texte” (długość ok. 85 zn. zachowana w przybliżeniu) | „Explications sous forme de texte ? Collez-les dans une note : le bouton « Note » du compteur.” | średnia |

## hr

| klucz | problem | propozycja | pewność |
|---|---|---|---|
| licznik.menu_zdejmij_blokada_opis vs aktywnosc.stuknij_dwa, wzor.podpowiedz_tekst, licznik.plus2_etykieta | Niespójny rejestr: „kad ponovno brojite” (vi) obok „dodirni”, „Zalijepi”, „Dodaj” (ti). iOS hr zwykle używa formy „vi”/bezosobowych etykiet (np. „Dodirnite”) — decyzja rejestru dla hr wymaga potwierdzenia, a następnie ujednolicenia w całym pliku | przy rejestrze „vi”: „dodirnite kad su gotovi”, „Zalijepite ih u bilješku”; przy „ti”: „Vraća se kad ponovno brojiš.” | średnia |

## hu

| klucz | problem | propozycja | pewność |
|---|---|---|---|
| dane.konflikt_z_aplikacji | „app” potoczne; iOS po węgiersku używa „alkalmazás” | „az alkalmazásból” (do oceny rodzimego recenzenta; „az appból” też jest zrozumiałe) | średnia |

## id

| klucz | problem | propozycja | pewność |
|---|---|---|---|
| formularz.podpowiedz_prog | „Setelah selama ini” brzmi nieco sztucznie jako etykieta | „Setelah sekian lama tanpa +1” (do oceny rodzimego recenzenta) | średnia |

## it

| klucz | problem | propozycja | pewność |
|---|---|---|---|
| licznik.zdjeto_z_blokady_a11y | „Rimossa” zakłada rodzaj żeński (scheda); podmiot nie jest nazwany, „contagiri” jest rodzaju męskiego | rozważyć „Rimosso dalla Schermata di blocco” albo formę bezosobową | średnia |
| formularz.rodzaj_oczka_opis | mieszanie rzeczownika i bezokolicznika („una catenella o avviare le maglie”) — wiernie ze źródła, ale w włoskim brzmi nierówno | „Ad esempio una catenella o l’avvio delle maglie.” (odchodzi od formy słownikowej „avviare le maglie”) | średnia |

## ko

| klucz | problem | propozycja | pewność |
|---|---|---|---|
| dane.konflikt_a11y_zrodlo | „{{zrodlo}}, {{godzina}}의 {{count}}단 유지”: przecinek i „의” po godzinie dają niejednoznaczny związek (źródło + godzina) → rzędy; po doklejeniu samych rzeczowników („잠금 화면”, „Apple Watch”, „앱”) brzmi poprawnie, ale „z” z angielskiego źródła jest tylko domyślne | rozważyć „{{zrodlo}}의 {{count}}단 유지, {{godzina}}” (do oceny rodzimego recenzenta; obecna wersja jest akceptowalna) | średnia |

## lt

| klucz | problem | propozycja | pewność |
|---|---|---|---|
| formularz.podpowiedz_opis | „Daugiausia kartą per eilę” — brak „vieną”; „daugiausia” + „kartą” w bierniku nie brzmi poprawnie („At most once”) | „Daugiausia vieną kartą per eilę.” — „Daugiausia vieną kartą per eilę.” (alternatywa: „Ne dažniau nei kartą per eilę.”) | wysoka |
| formularz.podpowiedz_plus | „Užuomina, jei pamiršiu +1” — rzeczownik jako nazwa przełącznika, nieco nienaturalnie (brzmi jak podpowiedź, nie opcja) | np. „Pasiūlyti, jei pamiršiu +1” lub „Paraginti, jei pamiršiu +1” (do oceny rodzimego recenzenta; unikać „priminti” — NIE „przypomnienie”) | średnia |

## ms

| klucz | problem | propozycja | pewność |
|---|---|---|---|
| formularz.podpowiedz_prog | „Selepas tanpa +1 selama ini” — szyk niezgrabny („po bez +1 przez tyle”) | „Selepas sekian lama tanpa +1” (do oceny rodzimego recenzenta) | średnia |
| formularz.podpowiedz_plus | „Tegur” może brzmieć jak upomnienie (zwracanie uwagi), a nie delikatna podpowiedź („nudge”); „ingatkan” odpada (NIE „przypomnienie”) | np. „Beri petunjuk jika saya terlupa +1” | średnia |

## nb

| klucz | problem | propozycja | pewność |
|---|---|---|---|
| formularz.podpowiedz_plus | „Minn meg på om jeg glemmer +1” = „przypomnij mi” — kontekst wprost zakazuje „przypomnienie” (ma to być delikatna podpowiedź, „nudge”); dodatkowo „minn meg på om” jest mniej naturalne niż „hvis” | „Gi meg et hint hvis jeg glemmer +1” (34 znaki, lekko ponad ok. 30; krócej: „Hint meg hvis jeg glemmer +1” brzmi gorzej) | wysoka |
| licznik.menu_ustawienia, formularz.podpowiedz_opis, wzor.podpowiedz_tekst | „teller” bez przedrostka nie jest formą ze słownika (omgangsteller / radteller / pinneteller); skrót jest zrozumiały, ale warto potwierdzić, że zgadza się z istniejącymi przekładami | sprawdzić zgodność z istniejącym użyciem „teller” w nb; w razie potrzeby „Radteller-innstillinger” itd. | średnia |
| formularz.rodzaj_oczka_opis | „det å legge opp” brzmi ciężko po „en luftmaske” | „For eksempel en luftmaske eller å legge opp.” | średnia |

## nl

| klucz | problem | propozycja | pewność |
|---|---|---|---|
| formularz.podpowiedz_plus | „Waarschuw me bij vergeten +1” — „waarschuw” jest mocniejsze niż delikatna podpowiedź, a „bij vergeten +1” brzmi telegraficznie | „Geef een seintje als ik +1 vergeet” (do oceny rodzimego recenzenta) | średnia |
| formularz.rodzaj_oczka_opis | „een losse of opzetten” miesza rzeczownik z bezokolicznikiem | „Bijvoorbeeld een losse of het opzetten.” | średnia |
| licznik.menu_ustawienia, wzor.podpowiedz_tekst, formularz.podpowiedz_opis | „teller” bez przedrostka nie jest formą ze słownika (toerenteller / rijenteller); skrót zrozumiały, warto potwierdzić zgodność z istniejącymi przekładami | sprawdzić spójność z już używanym „teller” | średnia |

## pt-BR

| klucz | problem | propozycja | pewność |
|---|---|---|---|
| formularz.rodzaj_oczka_opis | „uma correntinha ou montar os pontos” miesza rzeczownik z bezokolicznikiem (wierne źródłu, ale w pt-BR brzmi nierówno) | „Por exemplo, correntinha ou montar os pontos.” (oba bezokolicznikowo/bezprzedimkowo) lub „…uma correntinha ou a montagem dos pontos.” (odchodzi od formy słownikowej) | średnia |

## pt

| klucz | problem | propozycja | pewność |
|---|---|---|---|
| formularz.rodzaj_oczka_opis | „uma corrente ou montar malhas” — rzeczownik obok bezokolicznika (brak równoległości) | „Por exemplo, uma corrente ou a montagem de malhas.” | średnia |

## sk

| klucz | problem | propozycja | pewność |
|---|---|---|---|
| formularz.podpowiedz_plus | „zabudnúť +1” bez predložky; v slovenčine „zabudnúť na niečo” | „Napovedať, ak zabudnem na +1” | vysoká |
| formularz.podpowiedz_plus | „Napovedať” (= napovedať odpoveď) môže znieť nezvyčajne pre jemné upozornenie | „Upozorniť, ak zabudnem na +1” | stredná |
| formularz.podpowiedz_opis | „tlačidlo +1 vynikne” — „vyniknúť” znamená vynikať, menej prirodzené pre vizuálne zvýraznenie | „tlačidlo +1 sa zvýrazní” | stredná |
| aktywnosc.stuknij_dwa, formularz.krok_opis | iOS po slovensky používa „ťuknúť/ťuknutie” pre tap; „stlačiť” je však konzistentné s existujúcimi kľúčmi (aktywnosc.podpis_plus) | ponechať, ak je konzistencia zámerná | stredná |

## sl

| klucz | problem | propozycja | pewność |
|---|---|---|---|
| licznik.plus2_podpis | Przycisk „+2” zawsze dotyczy dwóch rzędów (np. 43–44), a w słoweńskim obowiązuje liczba podwójna; tu mnoga „vrste … končane”, niespójnie z licznik.plus2_etykieta, aktywnosc.plus2 i aktywnosc.teraz_dwa (dual) | „vrsti {{od}}–{{do}} končani” | wysoka |
| licznik.plus2_oczka | Jak wyżej: zawsze dwa oczka (np. 43–44) → dual | „zanki {{od}}–{{do}}” | wysoka |

## tr

| klucz | problem | propozycja | pewność |
|---|---|---|---|
| dane.konflikt_a11y_zrodlo (one, other) | Fragment {{zrodlo}} (Kilit Ekranı’ndan / Apple Watch’tan / uygulamadan) jest w ablatiwie i wstawiony jako osobny człon po przecinku: „Şunu tut: 48 sıra, Kilit Ekranı’ndan, 14:00” — nienaturalne, ablatyw wisi bez orzeczenia. Z „gelen” szyk jest poprawny dla wszystkich trzech fragmentów | „{{zrodlo}} gelen {{count}} sırayı tut, {{godzina}}” (→ „Kilit Ekranı’ndan gelen 48 sırayı tut, 14:00”) | wysoka |
| dane.konflikt_a11y_zrodlo | „tut” jako „Keep” — rozważyć „sakla”/„koru” zgodnie z innymi przyciskami konfliktu w aplikacji | zachować spójność z istniejącymi kluczami konfliktu | średnia |
| formularz.podpowiedz_prog | „Bu süre +1 olmazsa” — poprawne, ale nieco skrótowe; naturalniejsze „Bu süre boyunca +1 yoksa” | „Bu süre boyunca +1 yoksa” | średnia |

## zh-Hant

| klucz | problem | propozycja | pewność |
|---|---|---|---|
| formularz.podpowiedz_prog | „多久沒 +1 之後” brzmi nieco niezgrabnie jako etykieta listy z wartościami typu „10 分鐘” | „沒 +1 超過” (wartość z listy następuje po etykiecie) lub „超過此時間沒 +1 時” | średnia |
| licznik.podpowiedz_etykieta | „新增一段” vs „加 2 段” w licznik.plus2_etykieta — niespójny czasownik (nie błąd) | zostawić albo ujednolicić do „新增” | średnia |
