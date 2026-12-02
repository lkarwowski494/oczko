// U12 (ZM-33, ADR-0040 r. 5, 7; P-1214, P-1215 — przegląd ścieżki wrażliwej IM2, P1): podmiana płótna odcinkiem z danych (`naprawPlotna` dla strony z `czekaNaPodmiane`)
// nie może nadpisać płótna, które ma kreskę nowszą niż dane — zakończoną, ale jeszcze niezatwierdzoną w `canvasViewDrawingDidChange` (koniec narzędzia przychodzi przed
// zatwierdzeniem, rysik pisze szybko po sobie). To ten sam mechanizm co P0 przeglądu AO (P-748, `takieSame` w `odswiezPlotna`). Przy innej liczbie kresek podmiana czeka:
// zatwierdzenie nowej kreski daje „dane + 1” → `prostujIDopisz` z `poprzednie` (r. 4, 7) i nowe zaplanowanie. Rozjazd ZA1 (płótno > dane + 1) naprawia płótno jak dziś.
// Test statyczny (Swift nie kompiluje się w Linuksie, jak widok-wzoru-odswiezenie-plotna.test.ts); zachowanie: docs/programista/im2-atrapa (scenariusz „kreska B”).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const swift = readFileSync(join(__dirname, '../../modules/oczko-wzor/ios/WidokWzoru.swift'), 'utf8');

/** Ciało funkcji Swift (od nagłówka do zamykającej klamry na wcięciu 2 spacji). Brak funkcji = pusty napis. */
function cialo(naglowek: RegExp): string {
  const m = naglowek.exec(swift);
  if (!m) return '';
  const od = m.index + m[0].length;
  const koniec = swift.indexOf('\n  }\n', od);
  return koniec < 0 ? '' : swift.slice(od, koniec);
}

describe('U12 (P-1215): podmiana płótna odcinkiem nie nadpisuje kreski nowszej niż dane', () => {
  const napraw = cialo(/private func naprawPlotna\(_ s: Int, proba: Int[^)]*\) \{/);
  const zmiana = cialo(/func canvasViewDrawingDidChange\(_ c: PKCanvasView\) \{/);
  const koniec = cialo(/func canvasViewDidEndUsingTool\(_ c: PKCanvasView\) \{/);

  test('naprawPlotna w trybie podmiany U12 przypisuje płótnu dane tylko przy tej samej liczbie kresek (strażnik przed przypisaniem)', () => {
    const straz = napraw.search(/tylkoRownaLiczba && k\.plotno\.drawing\.strokes\.count != r\.strokes\.count/);
    const przypisanie = napraw.search(/k\.plotno\.drawing = r\b/);
    expect([straz >= 0, przypisanie >= 0]).toEqual([true, true]);
    expect(straz).toBeLessThan(przypisanie);
  });
  test('gałąź „prostujIDopisz” i koniec narzędzia wołają podmianę ze strażnikiem; rozjazd ZA1 bez niego (płótno > dane + 1 jest naprawiane jak dziś)', () => {
    const prostuj = zmiana.slice(zmiana.indexOf('case (.prostujIDopisz'));
    expect(prostuj.slice(0, prostuj.indexOf('default:'))).toMatch(/naprawPlotna\(s, proba: 0, tylkoRownaLiczba: true\)/);
    expect(koniec).toMatch(/if czekaNaPodmiane\.contains\(c\.tag\) \{ naprawPlotna\(c\.tag, proba: 0, tylkoRownaLiczba: true\) \}/);
    const rozjazd = zmiana.slice(zmiana.indexOf('case (.rozjazd'), zmiana.indexOf('case (.prostujIDopisz'));
    expect(rozjazd).toMatch(/naprawPlotna\(s, proba: 0\)/);
  });
  test('ponowienie w trakcie pociągnięcia zachowuje tryb strażnika', () => {
    expect(napraw).toMatch(/self\.naprawPlotna\(s, proba: proba \+ 1, tylkoRownaLiczba: tylkoRownaLiczba\)/);
  });
});

// IM3 (08 fix, KO-275; PU-292): liczniki panelu E2E „diag” (`DiagnostykaKresek`) liczą, ale nie zmieniają decyzji: echo wraca przed wpisem historii,
// strażnik P-1215 wraca przed przypisaniem, koniec narzędzia zgłasza liczniki po zapisie FX4. Zachowanie: docs/programista/im3-atrapa (W1–W5).
describe('IM3 (KO-275): diagnostyka kresek dla panelu E2E bez wpływu na dane', () => {
  const napraw = cialo(/private func naprawPlotna\(_ s: Int, proba: Int[^)]*\) \{/);
  const zmiana = cialo(/func canvasViewDrawingDidChange\(_ c: PKCanvasView\) \{/);
  const poczatek = cialo(/func canvasViewDidBeginUsingTool\(_ c: PKCanvasView\) \{/);
  const koniec = cialo(/func canvasViewDidEndUsingTool\(_ c: PKCanvasView\) \{/);
  test('delegat liczy echo przypisania i każdą akcję PolitykaKreski; echo U12 wraca przed historią', () => {
    expect(zmiana).toMatch(/takieSame\(poprzedni, c\.drawing\) \{ diag\.zdarzenie\(nil\); return \}/);
    const licz = zmiana.search(/diag\.zdarzenie\(akcja\)/), echo = zmiana.search(/if akcja == \.echo \{ zglosZakreslenia\(\); return \}/), hist = zmiana.search(/historia\[s, default: \[\]\]\.append/);
    expect([licz >= 0, echo > licz, hist > echo]).toEqual([true, true, true]);
  });
  test('podmiana: pominięta (płótno ≠ dane) i wykonana są liczone z liczbą kresek płótna przed przypisaniem', () => {
    expect(napraw).toMatch(/wykonana: false\); self\.zglosZakreslenia\(\); return \}/);
    const przed = napraw.search(/let plotno = k\.plotno\.drawing\.strokes\.count/), przypisanie = napraw.search(/k\.plotno\.drawing = r\b/), licz = napraw.search(/self\.diag\.podmiana\(plotno: plotno, dane: r\.strokes\.count, wykonana: true\)/);
    expect([przed >= 0, przypisanie > przed, licz > przypisanie]).toEqual([true, true, true]);
  });
  test('początek i koniec narzędzia: liczniki; zgłoszenie tylko na końcu (nie w trakcie pociągnięcia)', () => {
    expect(poczatek).toMatch(/diag\.poczatekNarzedzia\(\)/);
    expect(poczatek).not.toMatch(/zglosZakreslenia/);
    expect(koniec).toMatch(/diag\.koniecNarzedzia\(\); zglosZakreslenia\(\)/);
  });
});
