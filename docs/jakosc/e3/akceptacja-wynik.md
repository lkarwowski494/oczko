# Testy akceptacyjne: stan przed kodem
Wygenerowano: 2026-11-30T18:06:13.751Z · `node scripts/jakosc/akceptacja-raport.mjs`

Razem 6: asercja 4, zielony-przed-kodem 1, zielony-ok 1; błędy raportu: 1.

| Plik | Test | Stan | Fragment wyniku |
|---|---|---|---|
| tests/akceptacja/kontrole/zm33-zm34-swift.test.ts | ZM-33 / ZM-34 testy Swift 1.0.3 w pakiecie oczko-wzor (P-1203) › ZM-33 ZM-34 zestaw szkiców: 4 pliki (wektory z repo, U12, KR, U13) [ZIELONY-OK: kontrola wejścia — szkice istnieją przed kodem] | asercja | Error: expect(received).toEqual(expected) // deep equality |
| tests/akceptacja/kontrole/zm33-zm34-swift.test.ts | ZM-33 / ZM-34 testy Swift 1.0.3 w pakiecie oczko-wzor (P-1203) › ZM-33 PU-Z17: `ProstowanieKreski` w Sources/OczkoWzorLogika i jego testy w Tests/OczkoWzorLogikaTests (te same funkcje testów) | asercja | Error: expect(received).toEqual(expected) // deep equality |
| tests/akceptacja/kontrole/zm33-zm34-swift.test.ts | ZM-33 / ZM-34 testy Swift 1.0.3 w pakiecie oczko-wzor (P-1203) › ZM-33 PU-Z17: `PolitykaKreski` w Sources/OczkoWzorLogika i jego testy w Tests/OczkoWzorLogikaTests (te same funkcje testów) | asercja | Error: expect(received).toEqual(expected) // deep equality |
| tests/akceptacja/kontrole/zm33-zm34-swift.test.ts | ZM-33 / ZM-34 testy Swift 1.0.3 w pakiecie oczko-wzor (P-1203) › ZM-34 PU-Z18: `SkalaWzoru` w Sources/OczkoWzorLogika i jego testy w Tests/OczkoWzorLogikaTests (te same funkcje testów) | asercja | Error: expect(received).toBeGreaterThan(expected) |
| tests/akceptacja/kontrole/zm33-zm34-swift.test.ts | ZM-33 / ZM-34 testy Swift 1.0.3 w pakiecie oczko-wzor (P-1203) › ZM-33 ZM-34 wektory czytane z repo (jedno źródło): WektoryRepo.swift w Tests/OczkoWzorLogikaTests wskazuje wektory-u12.json, wektory-u13.json i wektory-1-0-3.json | zielony-przed-kodem |  |
| tests/akceptacja/kontrole/zm33-zm34-swift.test.ts | ZM-33 / ZM-34 testy Swift 1.0.3 w pakiecie oczko-wzor (P-1203) › ZM-34 PU-Z18: krotności zapamiętane z wektorów SK (> 1,01) i zgłoszone ZG są poprawnym powiększeniem w TS (`poprawnePowiekszenie`), więc zapis z widoku trafia do miejsca wzoru [ZIELONY-OK: strażnik zgodności wektorów 05 z walidacją miejsca 1.0.2] | zielony-ok |  |
