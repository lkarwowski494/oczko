// K-L1 (ADR-0043 L2, KO-307, IM6): liczba na Live Activity nie ucina się od 100 rzędów. Widok `Liczba` w `EkranBlokady` oraz w compact trailing
// i minimal Dynamic Island ma `.lineLimit(1)` i `.minimumScaleFactor(0.5)` (zmniejszanie zamiast wielokropka). Smart Stack (`fixedSize`) bez zmian.
// Zasięg: tekst pliku Swift, nie wygląd na urządzeniu (to K-L2 i K-L3).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const PLIK = join(__dirname, '../../targets/widget/Aktywnosc.swift');
const LIMIT = /\.lineLimit\(1\)/;
const SKALA = /\.minimumScaleFactor\(0\.5\)/;

/** Kod bez komentarzy `//` i `/* … */`; łańcuchy znaków w tym pliku nie zawierają `//`. */
export function bezKomentarzy(kod: string): string {
  return kod.replace(/\/\*[\s\S]*?\*\//g, '').replace(/([^:])\/\/.*$/gm, '$1').replace(/^[ \t]*\/\/.*$/gm, '');
}
/** Wyrażenia `Liczba(stan: …)` z łańcuchem modyfikatorów (ciąg dalszy w kolejnych wierszach zaczynających się od `.`). */
export function wyrazeniaLiczby(fragment: string): string[] {
  const wiersze = fragment.split('\n');
  const wynik: string[] = [];
  for (let i = 0; i < wiersze.length; i++) {
    if (!/\bLiczba\(stan:/.test(wiersze[i])) continue;
    let tekst = wiersze[i];
    while (i + 1 < wiersze.length && /^\s*\./.test(wiersze[i + 1])) tekst += '\n' + wiersze[++i];
    wynik.push(tekst);
  }
  return wynik;
}
export function fragmenty(kod: string): { ekranBlokady: string; compactTrailing: string; minimal: string; smartStack: string } {
  const czysty = bezKomentarzy(kod);
  const strukt = (nazwa: string) => {
    const m = new RegExp(`^struct ${nazwa}: View \\{$`, 'm').exec(czysty);
    if (!m) return '';
    const reszta = czysty.slice(m.index + m[0].length);
    const koniec = reszta.search(/^\}/m);
    return koniec < 0 ? '' : reszta.slice(0, koniec);
  };
  const blok = (etykieta: string) => new RegExp(`${etykieta}:\\s*\\{([^}]*)\\}`).exec(czysty)?.[1] ?? '';
  const smart = wyrazeniaLiczby(czysty).filter((w) => /\.fixedSize\(\)/.test(w)).join('\n');
  return { ekranBlokady: strukt('EkranBlokady'), compactTrailing: blok('compactTrailing'), minimal: blok('minimal'), smartStack: smart };
}

const frag = fragmenty(readFileSync(PLIK, 'utf8'));

describe('K-L1 (ADR-0043 L2): Liczba w jednej linii ze zmniejszaniem', () => {
  test.each([
    ['EkranBlokady', frag.ekranBlokady],
    ['compact trailing wyspy', frag.compactTrailing],
    ['minimal wyspy', frag.minimal],
  ])('K-L1 %s: dokładnie jedna `Liczba` z .lineLimit(1) i .minimumScaleFactor(0.5)', (_nazwa, fragment) => {
    const wyr = wyrazeniaLiczby(fragment);
    expect(wyr).toHaveLength(1);
    expect([LIMIT.test(wyr[0]), SKALA.test(wyr[0])]).toEqual([true, true]);
  });
  test('K-L1 [ZIELONY-OK: bez zmian] Smart Stack: `Liczba` z fixedSize bez minimumScaleFactor (zmiana poza zakresem IM6)', () => {
    const wyr = wyrazeniaLiczby(frag.smartStack);
    expect(wyr).toHaveLength(1);
    expect(SKALA.test(wyr[0])).toBe(false);
  });
});

describe('kontrola kontroli na próbkach [ZIELONY-OK: próbki kontrolera]', () => {
  test('modyfikatory w komentarzu albo w innym widoku nie liczą się', () => {
    const kod = 'struct EkranBlokady: View {\n  // Liczba(stan: s).lineLimit(1).minimumScaleFactor(0.5)\n  Liczba(stan: s).font(.title)\n  Text("x").lineLimit(1).minimumScaleFactor(0.5)\n}\n';
    const wyr = wyrazeniaLiczby(fragmenty(kod).ekranBlokady);
    expect(wyr).toHaveLength(1);
    expect([LIMIT.test(wyr[0]), SKALA.test(wyr[0])]).toEqual([false, false]);
  });
  test('łańcuch w kolejnych wierszach jest czytany w całości', () => {
    const kod = 'struct EkranBlokady: View {\n  Liczba(stan: s)\n    .lineLimit(1)\n    .minimumScaleFactor(0.5)\n}\n';
    const wyr = wyrazeniaLiczby(fragmenty(kod).ekranBlokady);
    expect([LIMIT.test(wyr[0]), SKALA.test(wyr[0])]).toEqual([true, true]);
  });
});
