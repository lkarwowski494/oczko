# Testy akceptacyjne: stan przed kodem
Wygenerowano: 2026-12-20T15:49:01.726Z · `node scripts/jakosc/akceptacja-raport.mjs`

Razem 5: asercja 1, zielony-ok 4; błędy raportu: 0.

| Plik | Test | Stan | Fragment wyniku |
|---|---|---|---|
| tests/akceptacja/kontrole/intencja-polityka-uwierzytelniania.test.ts | PU-126 K1 (ADR-0042): Stuknij.swift ma w OczkoStuknij dokładnie jedną jawną deklarację authenticationPolicy = .alwaysAllowed | asercja | Error: expect(received).toEqual(expected) // deep equality |
| tests/akceptacja/kontrole/intencja-polityka-uwierzytelniania.test.ts | kontrola polityki na próbkach › PU-126 K1 [ZIELONY-OK: próbki kontrolera] var i let z `.alwaysAllowed` w typie: 1 | zielony-ok |  |
| tests/akceptacja/kontrole/intencja-polityka-uwierzytelniania.test.ts | kontrola polityki na próbkach › PU-126 K1 [ZIELONY-OK: próbki kontrolera] brak deklaracji, komentarz z jej tekstem i inna polityka: 0 | zielony-ok |  |
| tests/akceptacja/kontrole/intencja-polityka-uwierzytelniania.test.ts | kontrola polityki na próbkach › PU-126 K1 [ZIELONY-OK: próbki kontrolera] podwójna deklaracja i deklaracja poza typem nie dają {1, 1} | zielony-ok |  |
| tests/akceptacja/kontrole/intencja-polityka-uwierzytelniania.test.ts | kontrola polityki na próbkach › PU-126 K1 [ZIELONY-OK: próbki kontrolera] brak typu OczkoStuknij → wTypie 0 | zielony-ok |  |
