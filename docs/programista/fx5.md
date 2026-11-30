# FX5 — raport (08 fix; KO-265; PU-057 / ZM-31; 2026-11-30)

Gałąź `claude/fx5-word-strony-2026-11-30` od 672af676. Decyzje: P-1198…P-1200 (`docs/decyzje.md`).

**Znalezisko:** PU-057 — Word z wymuszonymi podziałami stron (`strony.docx`, korpus W1) otwiera się jako „Word document · 1 page” zamiast „· 3 pages” (scen. 119 krok 136; deterministycznie w runach 46211151209 i 46230582795). **Klasa:** D. Realny.

## Czy treść ginie: NIE
Dowód: artefakt `e2e-czesc-1-iphone` (15293650625) run 46211151209, scen. 119 krok 136, oba podejścia (run i `.ponowienie`): zrzut `step-136-assertCondition-Word_document_·_3_pages.png` i hierarchia ekranu: „Word document · 1 page”, „Pattern page 1 of 1”, tekst PDF „Page one: cast on 20 stitches.\n\u0000Page two: knit 10 rows.\n\u0000Page three: bind off loosely.” Trzy akapity są na jednej stronie; przed „Page two” i „Page three” widać znak „□” (niedrukowalny). Strony scalone, nie ucięte. Zrzutu nie commitujemy (repo publiczne, artefakt w runie).

## Hipotezy
| | Hipoteza | Potwierdza | Obala | Stan |
|---|---|---|---|---|
| H1 | konwerter .docx → HTML w WKWebView oddaje wymuszony podział jako znak sterujący w tekście, a wydruk paginuje tylko wg wysokości | zrzut kroku 136 („□”, 3 akapity na 1 stronie), tekst z `\u0000` między akapitami, pliki bez podziałów = 1 strona | — | najbardziej prawdopodobna; dokładny kod znaku (U+000C?) niewykazany [DO USTALENIA] |
| H2 | `bezPustychStronNaKoncu` usuwa strony z treścią | — | przycina tylko strony bez tekstu i jednolicie białe, od końca; tekst jest na stronie 1 (`SprawdzeniePdf.swift:50-70`) | obalona |
| H3 | `UIPrintPageRenderer` gubi treść stron 2–3 | — | cała treść jest w PDF (tekst ze zrzutu) | obalona |

## Zmiana (tor Word → PDF bez zmiany, ADR-0011)
- `modules/oczko-wzor/ios/PodzialStronWord.swift` (nowy): skrypt JS (literał surowy) zamieniający każdy znak U+000C w węzłach tekstowych na pusty `div` z `break-before:page` (+ `page-break-before:always`, `height:1px`); zwraca liczbę podziałów, 0 = DOM bez zmian.
- `KonwersjaNaPdf.swift` (`KonwerterStrony`): dla pliku lokalnego (Word) `didFinish` wykonuje skrypt (`try? await web.evaluateJavaScript`) i dopiero potem `drukuj()`; adres (strona WWW) bez zmian; błąd skryptu = wydruk jak dotąd.
- `tests/adaptery/podzial-stron-word.test.ts` (nowy): ten sam tekst skryptu na DOM jsdom + kontrakt podłączenia. Tabela 07→08 przegenerowana.

## Dowody
- Czerwony przed poprawką: `docs/programista/fx5-czerwony.txt` (6 z 8 testów padło na asercjach zaślepki). Zielony po: 16/16 w pliku + kontrakt konwersji; `tests/adaptery` 166/166.
- `npm run verify` kod 0: `docs/programista/fx5-verify.txt` (783 zestawy, 8667 testów).

## Wyjątek nazwany (P-906, P-972) i ryzyka — czego NIE udowodniono
Swift i WebKit nie działają w Linuksie. Test sprawdza warstwę skryptu na jsdom, nie wydruk. Do potwierdzenia przebiegiem macOS (scen. 119 krok 136 „Word document · 3 pages”, „Page 3 of 3”) i punktem F (3 pliki korpusu):
1. widok dokumentu Office może mieć wyłączone skrypty (wtedy `evaluateJavaScript` zwraca błąd i jest „1 page” jak dotąd);
2. konwerter może używać innego znaku niż U+000C;
3. wydruk WebKit może nie uszanować `break-before` na pustym bloku.
Jeśli po przebiegu nadal „1 page”: bezpiecznik 2 z P-1185 → PU-057 na 1.1 (treść nie ginie); drugi sposób wymagałby zmiany toru (własny parser .docx → HTML), czyli ADR-0011 (rola 05).

## Nowe znaleziska
- Kwadracik („□”) przed 2. i 3. akapitem w obecnym PDF-ie Worda z podziałami — to ten sam defekt (znak sterujący), naprawiany tą zmianą.
