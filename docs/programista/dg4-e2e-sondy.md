# DG4 — dlaczego e2e sondy AlarmKit jest czerwone (08 fix, KO-317, 2026-12-21)

**Werdykt: bez zmian w kodzie.** Wina sondy wykluczona dla trzech z czterech czerwonych scenariuszy (dowód: te same wyniki na kodzie bez sondy); czwarty (PU-288, jedyny bramkowy) to niestabilność maszyny/symulatora — pewność wysoka, nie absolutna (jedno zachowanie, dwa podejścia w jednym przebiegu). Rozstrzygnie ponowny przebieg części 3 (dispatch robi koordynator).

## Różnica sonda ↔ baza
`a48b278c..323254d7` w kodzie aplikacji: moduł `oczko-sonda-alarmkit` (ładowany leniwie, `requireNativeModule` dopiero przy stuknięciu w panelu), `NSAlarmKitUsageDescription` w `app.json`, karta w `targets/widget` (tylko iOS 26+), `PanelSondy` w `app/ustawienia.tsx` — w buildzie E2E wyłączony (`E2E ? panelE2e : <PanelSondy />`). Żaden scenariusz części 3 poza językami (PU-175) nie wchodzi w Ustawienia.

## Dowody (przebiegi „Jakość · iOS”, część 3 iphone)
| Scenariusz | 129510c1 (baza, job 156302978037) | d6630797 (integracja, job 156755315532) | sonda e9e62e60 (job 156685513767) | sonda 323254d7 (job 156779636646) |
|---|---|---|---|---|
| PU-292 (oczekujący, informacyjny) | ✗ ×2 | ✗ ×2 | ✗ ×2 | ✗ ×2 |
| PU-358 (oczekujący, informacyjny) | ✗ | ✗ | ✗ | ✗ |
| PU-288 (bramkowy) | ✓ 2m12s | ✓ 1m18s | ✓ 1m48s | ✗ ×2 (3m2s, 4m16s) |
| PU-175 | ✓ | ✓ | ✗ (`nav-wstecz`, panel w E2E) | ✓ |

- **PU-292, PU-358:** czerwone identycznie (`licznik-wzor`, `licznik-plus` z „+2”) na bazie bez sondy i na integracji; tagi `oczekujacy` — nie bramkują (log kroku „Scenariusze”: „oczekujący: informacyjnie”). Nie są skutkiem sondy ani przyczyną czerwonego joba. Zrzut PU-358 pokazuje przycisk „+2 rows 1–2 done” widoczny na ekranie, więc to wcześniejsza, własna sprawa selektora (id + text), nie sondy; zostaje poza zakresem DG4 (do osobnego zlecenia).
- **PU-288 (jedyna porażka bramkowa):** kod aplikacji w przebiegu 1 sondy (e9e62e60, zielony PU-288) i w przebiegu 2 (323254d7, czerwony) różni się **jedną linią** w `app/ustawienia.tsx` (ekran, którego PU-288 nie odwiedza). Natywnie (moduł, widżet, Info.plist) oba buildy identyczne. Awarie w dwóch podejściach to dwa różne kroki, oba po stronie usług systemowych: (1) podejście 1 — miniatura zdjęcia nie pojawiła się w 20 s + 60 s (zrzut `step-038`: „recode running · photo running”, menu „Add photo” wciąż otwarte), (2) podejście 2 — miniatura i podgląd poprawne (zrzut `step-044`/`107-podglad`: „Photo 1 of 1”, „Share” widoczny), ale arkusz systemowy nie wstał w 60 s po stuknięciu (log Maestro 13:13:00 → 13:14:22). Wcześniej udokumentowane: arkusz otwierał się po ok. 22 s (P-959, scenariusz 107, komentarz w kroku).
- **Maszyna:** czasy porównywalnych scenariuszy w przebiegu 2 są od 1,0× do 1,6× dłuższe niż w przebiegu 1 sondy (NFR-PIE-001 3m54 vs 2m25; PU-175 4m29 vs 2m40; PU-057 3m23 vs 2m50), KP-10 identyczny (3m10) — umiarkowanie wolniejsza maszyna, nie dowód sam w sobie.
- **Część 4 (przebieg 1: BR-DAN-006/S1, AX5, PU-066, PU-168 ✗):** przyczyna znana i usunięta w 323254d7 (panel sondy w ekranie Ustawień w buildzie E2E); po poprawce część 4 ✓, 2 ✓, iPad ✓. Część 1 iphone „not acquired” = maszyna (CLAUDE.md, jedno ponowienie ręczne).

## Czego nie wiem
- Czy PU-288 przejdzie na 323254d7 przy ponownym przebiegu części 3 — przewidywanie, nie dowód. Jeśli czerwone także po ponowieniu na innej maszynie, hipoteza niestabilności upada i sprawę trzeba otworzyć na nowo (wtedy pierwszy podejrzany: moduł natywny ładowany w `ExpoModulesProvider` — brak dowodu, że wpływa na `PHPicker`/arkusz udostępniania).
- Dziennik symulatora (`device-simulator.log`, ~1 mln linii na scenariusz) nie zawiera wpisu o awarii usługi arkusza; nie przeszukiwałem go dalej niż po słowach kluczowych (jetsam, crash, ShareSheet, UIActivity).

## Zalecenie
Ponowić **tylko część 3 iphone** na 323254d7 (`workflow_dispatch`). PU-292/PU-358 pozostają czerwone informacyjnie jak na bazie.
