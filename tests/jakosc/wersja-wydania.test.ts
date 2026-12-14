/* P-300, P-306 (B), P-519: wersja pierwszego wydania publicznego to 1.0.0; KO-203: 1.0.1 (tylko nowe zrzuty w App Store Connect, kod jak build 1221);
   WY3 (KO-251): 1.0.2 (kod 1.0.2 z JQ1: „−1” i „+2”, krok, „Zrealizuj kod” itd.; docs/zakres-1-0-2.md);
   WY4 (KO-278): 1.0.3 (kod 1.0.3: cel liczby oczek U8-A, prosta kreska zakreślacza U12, pełna szerokość wzoru U13, poprawka Worda PU-057; docs/zakres-1-0-3.md);
   od WY7 (KO-289): 1.0.4 (kod 1.0.4: drugi moment prośby o ocenę na spokojnym ekranie, P-1246, P-1250…P-1257, docs/design/1-0-4.md);
   app.json i package.json(-lock) zgodne (scripts/verify-native.mjs:33).
   Numer buildu osobno: CFBundleVersion nadaje testflight.yml (ADR-0014, run_number × 10 + run_attempt + PRZESUNIECIE > 1004 z 0.1.0). */
import * as fs from 'fs';
import * as path from 'path';

const czytaj = (p: string): unknown => JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', p), 'utf8'));
const pole = (o: unknown, k: string): unknown => (typeof o === 'object' && o !== null && k in o ? (o as Record<string, unknown>)[k] : undefined);

test('KO-289: app.json expo.version = 1.0.4 (wydanie 1.0.4, WY7)', () => {
  expect(pole(pole(czytaj('app.json'), 'expo'), 'version')).toBe('1.0.4');
});

test('P-306: package.json i package-lock.json (korzeń i pakiet "") zgodne z app.json (verify-native)', () => {
  const lock = czytaj('package-lock.json');
  expect([pole(czytaj('package.json'), 'version'), pole(lock, 'version'), pole(pole(pole(lock, 'packages'), ''), 'version')]).toEqual(['1.0.4', '1.0.4', '1.0.4']);
});
