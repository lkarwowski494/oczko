// WY4 (KO-278, P-1235): „What’s New” wersji 1.0.3 — plik docs/wydanie/metadane/co-nowego-1-0-3.store.json (28 lokalizacji + pl; en-* w en.store.json) ma komplet 33 lokalizacji ASC
// (kody z nazwy.store.json), mieści się w limicie 4000 znaków (App Store Connect Help, „Platform version information”, odczyt 2026-11-28), opisuje te same trzy zmiany 1.0.3,
// sześć zmian 1.0.2 (WY5, P-1239: 1.0.2 nie idzie do recenzji, użytkownik 1.0.1 dostaje je w 1.0.3) i jedną linię poprawek co źródło PL (te same znaczniki „1.0.3”, „48 / 64”, „−1”, „+2”, „+1”, „•••”),
// a nazwy elementów interfejsu w tekście brzmią dokładnie jak w słownikach aplikacji (src/i18n/slowniki).
// Test niczego nie wysyła (żadnego połączenia z Apple). Poprzednik: co-nowego-1-0-2.test.ts (WY3, KO-251).
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(__dirname, '..', '..');
const MET = 'docs/wydanie/metadane';
type Info = Record<string, Record<string, string>>;
const json = (f: string) => JSON.parse(readFileSync(join(root, f), 'utf8')) as { apple: { info: Info } };
const ANG = ['en-US', 'en-GB', 'en-AU', 'en-CA'];
const plik = json(`${MET}/co-nowego-1-0-3.store.json`).apple.info; // 29 lokalizacji bez en-*
const kody = Object.keys(json(`${MET}/nazwy.store.json`).apple.info);
const notatki: Info = { ...plik, ...Object.fromEntries(ANG.map((k) => [k, json(`${MET}/en.store.json`).apple.info[k]])) }; // en-* w en.store.json

/** Kod ASC → plik słownika aplikacji (src/i18n/slowniki/<plik>.json). */
const SLOWNIK: Record<string, string> = { 'en-US': 'en', 'en-GB': 'en', 'en-AU': 'en', 'en-CA': 'en', 'de-DE': 'de', 'fr-FR': 'fr', 'es-ES': 'es', 'es-MX': 'es-419', 'pt-PT': 'pt', 'nl-NL': 'nl', no: 'nb' };
const slownik = (k: string) => JSON.parse(readFileSync(join(root, 'src/i18n/slowniki', `${SLOWNIK[k] ?? k}.json`), 'utf8')) as Record<string, Record<string, string>>;
/** Napisy interfejsu, które notatka cytuje (klucz słownika → musi wystąpić w tekście dosłownie). */
const NAPISY: [string, string][] = [['licznik', 'menu_ustawienia'], ['formularz', 'cel_oczek'], ['licznik', 'cel_oczek_zgodnosc'], ['wzor', 'zakreslacz'], ['wzor', 'pioro'],
  ['formularz', 'podpowiedz_plus'], ['oferty', 'zrealizuj_kod'], ['formularz', 'znaczenie_w_trakcie'], ['licznik', 'menu_zdejmij_blokada']]; // druga linia: napisy 1.0.2 (WY5)

describe('co-nowego-1-0-3.store.json (WY4)', () => {
  test('plik ma dokładnie 29 lokalizacji bez en-* (z samym polem releaseNotes); razem z en.store.json komplet nazwy.store.json', () => {
    expect(Object.keys(plik).sort()).toEqual(kody.filter((k) => !ANG.includes(k)).sort());
    for (const k of Object.keys(plik)) expect(Object.keys(plik[k])).toEqual(['releaseNotes']);
    expect(Object.keys(notatki).sort()).toEqual([...kody].sort());
  });
  test('tekst niepusty, ≤ 4000 znaków (limit „What’s New”), bez adresów i cen; angielskie warianty identyczne; układ: nagłówek, 3 punkty 1.0.3, 6 punktów 1.0.2, linia poprawek', () => {
    for (const k of kody) {
      const t = notatki[k].releaseNotes;
      expect(typeof t).toBe('string');
      expect([...t].length).toBeGreaterThan(200);
      expect([...t].length).toBeLessThanOrEqual(4000);
      expect(t).not.toMatch(/https?:|www\.|[$€£]/);
      const linie = t.split('\n');
      expect(linie).toHaveLength(11);
      expect(linie.slice(1, 10).every((l) => l.startsWith('• '))).toBe(true);
      expect(linie[10].startsWith('• ')).toBe(false);
      expect(linie[0]).toContain('1.0.3');
    }
    expect(new Set(ANG.map((k) => notatki[k].releaseNotes)).size).toBe(1);
  });
  test('te same znaczniki funkcji w każdej lokalizacji co w źródle PL: „48 / 64”, „−1”, „+2”, „+1”, „•••”, Dynamic Island, Oczko Pro; cyfry tylko w tych znacznikach; bez zapowiedzi U7-B (karta po czasie) i U11', () => {
    const znaczniki = (t: string) => ({
      cel: (t.match(/48 \/ 64/g) ?? []).length, minus1: (t.match(/−1/g) ?? []).length, plus2: (t.match(/\+2/g) ?? []).length, plus1: (t.match(/\+1/g) ?? []).length,
      kropki: (t.match(/•••/g) ?? []).length, wyspa: t.includes('Dynamic Island'), pro: t.includes('Oczko Pro'),
      cyfry: t.replace(/1\.0\.3|48 \/ 64|−1|\+2|\+1/g, '').match(/\d/g) ?? [],
    });
    const wz = znaczniki(notatki.pl.releaseNotes);
    expect(wz).toMatchObject({ cel: 1, minus1: 1, plus2: 1, kropki: 2, wyspa: true, pro: true });
    expect(wz.cyfry).toEqual([]);
    for (const k of kody) {
      const z = znaczniki(notatki[k].releaseNotes);
      expect({ k, ...z }).toEqual({ k, ...wz });
      expect(notatki[k].releaseNotes).not.toContain('1.0.2'); // 1.0.2 nie jest osobnym wydaniem w sklepie (P-1239)
    }
  });
  test('napisy interfejsu w tekście brzmią dokładnie jak w słowniku aplikacji danego języka (Ustawienia licznika, Ile oczek ma być, Zgadza się, Zakreślacz, Pióro, Podpowiedz gdy zapomnę +1, Zrealizuj kod, Rząd nad którym pracuję, Zdejmij z ekranu blokady)', () => {
    for (const k of kody) {
      const s = slownik(k);
      for (const [g, n] of NAPISY) expect({ k, n, ok: notatki[k].releaseNotes.includes(s[g][n]) }).toEqual({ k, n, ok: true });
    }
  });
  test('notatka dla App Review 1.0.3 (notatka-recenzja-1-0-3.txt) mieści się w 4000 bajtach (App Store Connect Help) i opisuje te same zmiany co „What’s New”', () => {
    const n = readFileSync(join(root, MET, 'notatka-recenzja-1-0-3.txt'), 'utf8');
    expect(Buffer.byteLength(n)).toBeLessThanOrEqual(4000);
    expect(n).toContain('New in this version (1.0.3 also carries 1.0.2');
    for (const f of ['"Target stitch count"', '"48 / 64"', '"Count matches"', '"Highlighter"', 'Word patterns no longer end with an empty last page']) expect(n).toContain(f);
    for (const f of ['"Step" "+2"', 'Nudge me if I forget +1', 'Redeem code', 'Remove from Lock Screen', 'The row I’m on']) expect(n).toContain(f); // zmiany 1.0.2 (WY5, P-1239)
    const en = notatki['en-US'].releaseNotes;
    for (const f of ['“Target stitch count”', '“48 / 64”', 'The Highlighter draws straight', '“−1” on the Lock Screen', 'Step “+2”', '“Redeem code”', '“Remove from Lock Screen”']) expect(en).toContain(f);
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
