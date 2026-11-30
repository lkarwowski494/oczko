/**
 * @jest-environment jsdom
 */
// FX5 (KO-265, PU-057, ZM-31): Word z wymuszonymi podziałami stron otwierał się jako „1 page” zamiast „3 pages”.
// Dowód (run 46211151209, scen. 119 krok 136): systemowa konwersja .docx → HTML w WKWebView oddaje wymuszony podział (`w:br w:type="page"`)
// jako znak sterujący w tekście (U+000C), a `UIPrintPageRenderer` paginuje tylko wg wysokości — trzy akapity lądują na jednej stronie, a przed
// 2. i 3. widać niedrukowalny znak („□”). Treść nie ginie. Poprawka: przed wydrukiem skrypt zamienia znak na element z `break-before:page`.
// Tu sprawdzamy warstwę testowalną w Linuksie: skrypt z `PodzialStronWord.swift` (ten sam tekst, który trafia do WKWebView) na DOM jsdom.
// Czy WebKit druku uszanuje `break-before` w widoku dokumentu Office, potwierdza tylko przebieg macOS (scen. 119) — wyjątek nazwany P-906/P-972.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { rodzajPliku } from '../../src/domena/rodzaj-pliku';

const KORZEN = join(__dirname, '../..');
const czytaj = (p: string): string => readFileSync(join(KORZEN, p), 'utf8');
const swift = czytaj('modules/oczko-wzor/ios/PodzialStronWord.swift');
const konwersja = czytaj('modules/oczko-wzor/ios/KonwersjaNaPdf.swift');

/** Treść surowego literału Swift `#"""` … `"""#` (backslashe bez zmian — tak widzi go JavaScriptCore). */
function skrypt(): string {
  const m = swift.match(/#"""\n([\s\S]*?)\n\s*"""#/);
  if (!m || m[1] === undefined) throw new Error('brak literału #""" w PodzialStronWord.swift');
  return m[1];
}
function uruchom(html: string): { wynik: unknown; body: HTMLElement } {
  document.body.innerHTML = html;
  const wynik: unknown = (0, eval)(skrypt());
  return { wynik, body: document.body };
}
const FF = String.fromCharCode(12);
const podzialy = (b: HTMLElement): HTMLElement[] => Array.from(b.querySelectorAll<HTMLElement>('[data-oczko-podzial]'));

describe('PU-057: podział strony z konwersji Word → wymuszony podział przy wydruku', () => {
  test('trzy akapity rozdzielone dwoma znakami podziału → dwa elementy break-before:page, znak znika, tekst w kolejności', () => {
    const { wynik, body } = uruchom(`<div>Page one: cast on 20 stitches.\n${FF}Page two: knit 10 rows.\n${FF}Page three: bind off loosely.</div>`);
    expect(wynik).toBe(2);
    const p = podzialy(body);
    expect(p).toHaveLength(2);
    for (const e of p) expect(e.style.getPropertyValue('break-before')).toBe('page');
    expect(body.textContent).not.toContain(FF);
    expect(body.textContent).toBe('Page one: cast on 20 stitches.\nPage two: knit 10 rows.\nPage three: bind off loosely.');
    // Strona 1 = tekst przed pierwszym podziałem, strona 3 = tekst po drugim.
    expect(p[0]?.previousSibling?.textContent).toBe('Page one: cast on 20 stitches.\n');
    expect(p[1]?.nextSibling?.textContent).toBe('Page three: bind off loosely.');
  });
  test('plik bez podziałów (tekst, tabela, obraz z korpusu): DOM bez zmian, wynik 0', () => {
    const html = '<div>Cast on 20 stitches.</div><table><tr><td>Row 1</td><td>knit</td></tr></table><img alt="x">';
    document.body.innerHTML = html;
    const przed = document.body.innerHTML; // po normalizacji parsera (np. tbody)
    const { wynik, body } = uruchom(html);
    expect(wynik).toBe(0);
    expect(body.innerHTML).toBe(przed);
  });
  test('podział w komórce tabeli i w zagnieżdżonym elemencie też działa; każdy znak = jeden podział', () => {
    const { wynik, body } = uruchom(`<table><tr><td>A${FF}B</td></tr></table><p><b>C${FF}${FF}D</b></p>`);
    expect(wynik).toBe(3);
    expect(podzialy(body)).toHaveLength(3);
    expect(body.textContent).toBe('ABCD');
  });
  test('znak na końcu dokumentu daje podział (pustą ostatnią stronę przytnie bezPustychStronNaKoncu), bez znaku w tekście', () => {
    const { wynik, body } = uruchom(`<div>Last${FF}</div>`);
    expect(wynik).toBe(1);
    expect(body.textContent).toBe('Last');
  });
  test('skrypt nie zmienia treści stylem: element podziału jest pusty i niewidoczny (bez tekstu)', () => {
    const { body } = uruchom(`<div>A${FF}B</div>`);
    for (const e of podzialy(body)) expect(e.textContent).toBe('');
  });
});

describe('PU-057: które pliki idą tą drogą', () => {
  test('pliki korpusu W1 (.docx) to rodzaj „word” — jedyne źródło konwersji z plikiem lokalnym i skryptem podziałów', () => {
    for (const n of ['tekst.docx', 'tabela.docx', 'obraz.docx', 'strony.docx']) expect(rodzajPliku(n, '')).toBe('word');
  });
});

describe('PU-057: podłączenie w KonwerterStrony (kontrakt statyczny; Swift nie kompiluje się w Linuksie)', () => {
  const didFinish = konwersja.slice(konwersja.indexOf('func webView(_ w: WKWebView, didFinish'), konwersja.indexOf('func webView(_ w: WKWebView, didFail n'));
  test('didFinish: dla pliku lokalnego (Word) skrypt jest wykonany przed drukuj()', () => {
    expect(didFinish).toMatch(/PodzialStronWord\.skrypt/);
    expect(didFinish).toMatch(/evaluateJavaScript\(/);
    // Pierwszy drukuj() to gałąź adresu (bez skryptu); gałąź pliku drukuje dopiero po skrypcie.
    expect(didFinish.indexOf('evaluateJavaScript(')).toBeLessThan(didFinish.lastIndexOf('drukuj()'));
    expect(didFinish.indexOf('guard lokalny else')).toBeLessThan(didFinish.indexOf('evaluateJavaScript('));
  });
  test('strona WWW (adres) nie dostaje skryptu: warunek na pliku lokalnym', () => {
    expect(didFinish).toMatch(/lokalny/);
  });
  test('błąd skryptu nie przerywa konwersji (powrót do wydruku bez podziałów, jak dotąd)', () => {
    expect(didFinish).toMatch(/try\?\s+await\s+web\.evaluateJavaScript/);
  });
});
