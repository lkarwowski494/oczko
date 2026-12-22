# 0045. Przekodowanie zdjęcia: własny moduł `oczko-obrazy` (ImageIO, priorytet użytkownika) zamiast `expo-image-manipulator`
Data: 2026-12-22 · Status: **przyjęta** (IM8, KO-323: właściciel „A” — poprawka w 1.0.4; wybór techniczny: koordynator wg P-087) · Rola: 08 (fix) · Dotyczy: ADR-0007, ADR-0016 (wiersz biblioteki), P-219 (2A), `docs/programista/dg5-zdjecia.md` (gałąź `claude/dg5-zdjecia-2026-12-22`)

## Kontekst i problem
Każde zdjęcie (projekt, etykieta włóczki, „Share”) jest przed zapisem przekodowane do JPEG bez metadanych. `expo-image-manipulator` 57.0.21 wczytuje i obraca obraz w `Task(priority: .background)` (`ImageManipulatorContext.swift:27,38`). Na obciążonej maszynie CI start pracy czekał 62–88 s (DG5; priorytet jako przyczyna: pewność ok. 90%, bez próby z przełączonym priorytetem). Zamknięcie aplikacji w tym czasie = utrata nowego zdjęcia z aparatu. Nowsze wersje biblioteki mają ten sam kod, a łatka w `node_modules` nie działa, bo CI linkuje gotowy XCFramework.

## Decyzja
Moduł Expo `modules/oczko-obrazy` za niezmienionym adapterem `src/platforma/obrazy.ts` (`przekodujDoJpeg(ścieżka) → ścieżka`):
1. **Priorytet:** `AsyncFunction` na własnej kolejce szeregowej `.userInitiated`. Nie wątek główny i nie wspólna kolejka funkcji Expo (kodowanie dużego zdjęcia wstrzymywałoby inne moduły). Szeregowa = najwyżej jedno zdjęcie rozpakowane w pamięci naraz.
2. **Obraz:** ImageIO + Core Graphics, jakość 0,9, pełne wymiary (bez zmniejszania), orientacja EXIF 1–8 wypalona w pikselach, obraz główny HEIF.
3. **Kolor:** profil źródła zostaje (np. Display P3); HDR → Display P3 8 bitów; paleta i CMYK → sRGB; szarość bez obrotu zostaje szarością. Przezroczystość na białym tle.
4. **Metadane:** nowy plik powstaje z samych pikseli; druga kontrola w JS (`usunMetadaneJpeg`) bez zmian.
5. **Błędy:** `uszkodzony`, `pamiec`, `kodowanie`, `zapis` → odrzucona obietnica → ten sam alert co dotąd. Zapis atomowy na końcu; źródło jest tylko czytane. Nieudane dekodowanie przy obrocie (pusty bufor) = błąd, nie białe zdjęcie.
6. **Pamięć:** plik nie jest wczytywany do pamięci w całości; bufor szer × wys × 4 B tylko przy obrocie albo zmianie formatu pikseli (48 Mpx ≈ 195 MB); bez obrotu piksele idą wprost do kodera.
7. **Platformy:** tylko iOS (jak pozostałe moduły; aplikacja nie ma wydania na Androida). Bez modułu adapter odrzuca obietnicę.

`expo-image-manipulator` usunięty (nic innego go nie używało), a z nim SDWebImage, SDWebImageWebPCoder i libwebp.

### Konsekwencje
- Dobre: praca nie czeka w najniższej klasie systemu; rdzeń testowany na prawdziwych plikach w `swift test` (macOS), czego przy bibliotece nie było; cztery biblioteki mniej w binarce.
- Złe: kod natywny do utrzymania; mapowanie orientacji i kolorów jest po naszej stronie.
- Zapisane zdjęcia użytkowników: bez zmian — moduł nie dotyka magazynu; przy „Share” czyta plik z magazynu i tworzy nowy.
- Bez zmian: aplikacja zakończona w trakcie przekodowania nadal nie zapisze zdjęcia; okno jest krótsze, nie zerowe.

### Potwierdzenie
- `tests/adaptery/obrazy-przekodowanie.test.ts` (kontrakt adaptera, priorytet w Swift, pod = pakiet, krok CI).
- `cd modules/oczko-obrazy/Pakiet && swift test` w zadaniu `swift-test` (`jakosc-ios.yml`): 8 orientacji, HEIC, 48 Mpx, uszkodzony i ucięty plik, metadane, Display P3, przezroczystość, szarość, 16 bitów, jakość.
- Pomiar po poprawce (DG5, eksperyment B): 9 operacji w części 3 e2e, 0 opóźnień ≥ 5 s. Opóźnienie ≥ 5 s obala diagnozę priorytetu.

## Opcje: zalety i wady
### A — własny moduł na ImageIO (wybrana) · zalety: ten sam kod w aplikacji i w `swift test`, kontrola pamięci i błędów · wady: własne mapowanie orientacji.
### B — własny moduł na UIKit (`UIImage` + `jpegData`, kod jak w bibliotece) · zalety: najbliżej dotychczasowego wyniku · wady: `swift test` na macOS nie ma UIKit, więc bez testów na plikach; cały plik i bufor rysunku w pamięci.
### C — łatka biblioteki albo budowanie jej ze źródeł · zalety: mała zmiana · wady: łatka gotowego XCFrameworka jest pozorna, budowanie ze źródeł zmienia cały potok; wada wraca przy aktualizacji.
### D — bez zmian, dłuższy limit testu · zalety: brak kodu · wady: maskuje wadę widoczną dla użytkownika.
