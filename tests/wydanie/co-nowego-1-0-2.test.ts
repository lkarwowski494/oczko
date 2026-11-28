// WY3 (KO-251, P-1154): „What’s New” wersji 1.0.2 — plik docs/wydanie/metadane/co-nowego-1-0-2.store.json (28 lokalizacji + pl; en-* w en.store.json) ma komplet 33 lokalizacji ASC
// (kody z nazwy.store.json), mieści się w limicie 4000 znaków (App Store Connect Help, „Platform version information”, odczyt 2026-11-28), opisuje te same sześć zmian
// co źródło PL (te same znaczniki „−1”, „+2”, „+1”, „•••”, „1.0.2”), a nazwy elementów interfejsu w tekście brzmią dokładnie jak w słownikach aplikacji (src/i18n/slowniki).
// Test niczego nie wysyła (żadnego połączenia z Apple). Poprzednik: co-nowego-1-0-1.test.ts (WY1, KO-203).
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(__dirname, '..', '..');
const MET = 'docs/wydanie/metadane';
type Info = Record<string, Record<string, string>>;
const json = (f: string) => JSON.parse(readFileSync(join(root, f), 'utf8')) as { apple: { info: Info } };
const ANG = ['en-US', 'en-GB', 'en-AU', 'en-CA'];
const plik = json(`${MET}/co-nowego-1-0-2.store.json`).apple.info; // 29 lokalizacji bez en-*
const kody = Object.keys(json(`${MET}/nazwy.store.json`).apple.info);
const notatki: Info = { ...plik, ...Object.fromEntries(ANG.map((k) => [k, json(`${MET}/en.store.json`).apple.info[k]])) }; // en-* w en.store.json

/** Kod ASC → plik słownika aplikacji (src/i18n/slowniki/<plik>.json). */
const SLOWNIK: Record<string, string> = { 'en-US': 'en', 'en-GB': 'en', 'en-AU': 'en', 'en-CA': 'en', 'de-DE': 'de', 'fr-FR': 'fr', 'es-ES': 'es', 'es-MX': 'es-419', 'pt-PT': 'pt', 'nl-NL': 'nl', no: 'nb' };
const slownik = (k: string) => JSON.parse(readFileSync(join(root, 'src/i18n/slowniki', `${SLOWNIK[k] ?? k}.json`), 'utf8')) as Record<string, Record<string, string>>;
/** Napisy interfejsu, które notatka cytuje (klucz słownika → musi wystąpić w tekście dosłownie). */
const NAPISY: [string, string][] = [['licznik', 'menu_ustawienia'], ['formularz', 'podpowiedz_plus'], ['oferty', 'zrealizuj_kod'], ['formularz', 'znaczenie_w_trakcie'], ['licznik', 'menu_zdejmij_blokada']];

describe('co-nowego-1-0-2.store.json (WY3)', () => {
  test('plik ma dokładnie 29 lokalizacji bez en-* (z samym polem releaseNotes); razem z en.store.json komplet nazwy.store.json', () => {
    expect(Object.keys(plik).sort()).toEqual(kody.filter((k) => !ANG.includes(k)).sort());
    for (const k of Object.keys(plik)) expect(Object.keys(plik[k])).toEqual(['releaseNotes']);
    expect(Object.keys(notatki).sort()).toEqual([...kody].sort());
  });
  test('tekst niepusty, ≤ 4000 znaków (limit „What’s New”), bez adresów i cen; angielskie warianty identyczne; układ: nagłówek, 6 punktów, linia poprawek', () => {
    for (const k of kody) {
      const t = notatki[k].releaseNotes;
      expect(typeof t).toBe('string');
      expect([...t].length).toBeGreaterThan(200);
      expect([...t].length).toBeLessThanOrEqual(4000);
      expect(t).not.toMatch(/https?:|www\.|[$€£]/);
      const linie = t.split('\n');
      expect(linie).toHaveLength(8);
      expect(linie.slice(1, 7).every((l) => l.startsWith('• '))).toBe(true);
      expect(linie[0]).toContain('1.0.2');
    }
    expect(new Set(ANG.map((k) => notatki[k].releaseNotes)).size).toBe(1);
  });
  test('te same znaczniki funkcji w każdej lokalizacji co w źródle PL: „−1”, „+2”, „+1”, „•••”, Dynamic Island, Oczko Pro; cyfry tylko w tych znacznikach', () => {
    const znaczniki = (t: string) => ({
      minus1: (t.match(/−1/g) ?? []).length, plus2: (t.match(/\+2/g) ?? []).length, plus1: (t.match(/\+1/g) ?? []).length, kropki: (t.match(/•••/g) ?? []).length,
      wyspa: t.includes('Dynamic Island'), pro: t.includes('Oczko Pro'),
      cyfry: t.replace(/1\.0\.2|−1|\+2|\+1/g, '').match(/\d/g) ?? [],
    });
    const wz = znaczniki(notatki.pl.releaseNotes);
    expect(wz).toMatchObject({ minus1: 1, plus2: 1, kropki: 1, wyspa: true, pro: true });
    expect(wz.cyfry).toEqual([]);
    for (const k of kody) {
      const z = znaczniki(notatki[k].releaseNotes);
      expect({ k, ...z }).toEqual({ k, ...wz });
    }
  });
  test('napisy interfejsu w tekście brzmią dokładnie jak w słowniku aplikacji danego języka (counter_settings, podpowiedź +1, kod oferty, rząd w trakcie, zdjęcie z ekranu blokady)', () => {
    for (const k of kody) {
      const s = slownik(k);
      for (const [g, n] of NAPISY) expect({ k, n, ok: notatki[k].releaseNotes.includes(s[g][n]) }).toEqual({ k, n, ok: true });
    }
  });
  test('notatka dla App Review 1.0.2 (notatka-recenzja-1-0-2.txt) mieści się w 4000 bajtach (App Store Connect Help) i opisuje te same zmiany co „What’s New”', () => {
    const n = readFileSync(join(root, MET, 'notatka-recenzja-1-0-2.txt'), 'utf8');
    expect(Buffer.byteLength(n)).toBeLessThanOrEqual(4000);
    expect(n).toContain('New in this version (1.0.2)');
    for (const f of ['“−1”'.replace(/[“”]/g, '"'), '"+2"', 'Nudge me if I forget +1', 'Redeem code', 'Remove from Lock Screen', 'The row I’m on']) expect(n).toContain(f);
  });
  test('scala się z pozostałymi plikami skryptu asc-metadane: brak sprzeczności, walidacja bez błędów, whatsNew w każdej lokalizacji (bez sieci)', () => {
    const moduł = JSON.stringify(join(root, 'scripts/asc/metadane.mjs'));
    const kat = JSON.stringify(join(root, MET));
    const kod = `import * as M from ${moduł};
      const { merged, errs } = M.mergeStoreFiles(M.loadStoreFiles(${kat}));
      const wanted = M.buildWanted({ merged });
      const bledy = M.validate({ wanted });
      console.log(JSON.stringify({ errs, bledy, n: Object.keys(wanted).length, bezNotatki: Object.entries(wanted).filter(([, w]) => !w.version.whatsNew).map(([k]) => k) }));`;
    const w = JSON.parse(execFileSync('node', ['--input-type=module', '-e', kod], { encoding: 'utf8' }));
    expect(w.errs).toEqual([]);
    expect(w.bledy).toEqual([]);
    expect(w.n).toBe(kody.length);
    expect(w.bezNotatki).toEqual([]);
  });
});
