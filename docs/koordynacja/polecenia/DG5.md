# DG5 — rola 08 fix: dlaczego dodawanie zdjęcia pada na sondzie AlarmKit (PU-052, PU-288) (2026-12-22)

Zleca: koordynator (KO-321, właściciel: „B”). Wykonuje podagent koordynatora, Opus 5.6, wysiłek high. Pula P: **P-1318…P-1321**. Koordynator uruchamia workflowy; wykonawca nie.

## Fakty (sprawdzone w logach przez koordynatora)
Sonda: `claude/sonda-alarmkit-2026-12-21` = b5348ac1 (kod aplikacji = 323254d7). Baza kodu 129510c1. L2 = d6630797.
| Przebieg, część 3 iphone | job | PU-288 | PU-052 |
|---|---|---|---|
| bez sondy 129510c1 | 156302978037 | ✓ | ✓ 1m46s |
| bez sondy d6630797 | 156646102232 | ✓ | ✓ 1m26s |
| sonda 323254d7 | 156779636646 | ✗ ✗ | ✓ 1m17s |
| sonda b5348ac1, attempt 1 | z przebiegu 50843595315 | ✓ | ✗ 1m47s |
| sonda b5348ac1, attempt 3 | 157220519874 | ✓ 1m38s | ✗ 2m37s |
Objaw wspólny: `zdjecia-miniatura` niewidoczna. DG4 (P-1314) uznało PU-288 za niestabilność; po dwóch porażkach PU-052 ta teza jest niepewna — nie zakładaj jej ani odwrotnej.

## Zadanie
1. Z logów, zrzutów i logów symulatora w artefaktach ustal, na którym etapie ginie zdjęcie: wybierak systemowy, kopiowanie/przekodowanie, zapis do bazy, odświeżenie widoku, czas oczekiwania. Porównaj z zielonym przebiegiem bez sondy (te same kroki i czasy).
2. Ustal, czy sonda mogła to spowodować (moduł natywny, `ExpoModulesProvider`, słabe łączenie AlarmKit, widżet, `Info.plist`, czas startu) — przez kod i dowód, nie przez samo następstwo.
3. Sprawdź, czy wada istnieje też bez sondy: wyścig lub limit czasu w kodzie dodawania zdjęć, który sonda tylko odsłania. **Jeśli tak, dotyczy wydania 1.0.4 i użytkowników** — oceń realność (realny / brzegowy / teoretyczny) i ryzyko utraty zdjęcia.
4. Werdykt z pewnością i tym, co by go obaliło. Najmniejsza poprawka, jeśli przyczyna jest dowiedziona; bez zmian scenariuszy, limitów czasu testów i asercji. Jeśli dowodu brak — najtańszy eksperyment rozstrzygający (co uruchomić, ile trwa), bez zgadywania poprawki.

## Zakazy
Bez workflowów, ponowień, ASC, tagów, scalania, `--no-verify`, force-push, pytań do właściciela. Repo publiczne: bez danych osobowych.
