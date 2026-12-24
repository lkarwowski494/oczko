// WY7 (KO-289, P-1268): „What’s New” wersji 1.0.4 — plik docs/wydanie/metadane/co-nowego-1-0-4.store.json (29 lokalizacji; en-* w en.store.json) ma komplet 33 lokalizacji ASC
// (kody z nazwy.store.json), mieści się w limicie 4000 znaków (App Store Connect Help, „Platform version information”, odczyt 2026-12-14), opisuje jedną zmianę 1.0.4 — drugi moment prośby o ocenę
// (docs/design/1-0-4.md; BR-DAN-012/S4–S16) — jednym punktem i nie powtarza funkcji 1.0.3 (są w sklepie przy 1.0.3). Te same znaczniki co źródło PL: nazwy zakładek „Projekty” i „Historia”
// brzmią dokładnie jak w słownikach aplikacji (src/i18n/slowniki). Test niczego nie wysyła (żadnego połączenia z Apple). Poprzednik: co-nowego-1-0-3.test.ts (WY4/WY5).
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(__dirname, '..', '..');
const MET = 'docs/wydanie/metadane';
type Info = Record<string, Record<string, string>>;
const json = (f: string) => JSON.parse(readFileSync(join(root, f), 'utf8')) as { apple: { info: Info } };
const ANG = ['en-US', 'en-GB', 'en-AU', 'en-CA'];
const plik = json(`${MET}/co-nowego-1-0-4.store.json`).apple.info; // 29 lokalizacji bez en-*
const kody = Object.keys(json(`${MET}/nazwy.store.json`).apple.info);
const notatki: Info = { ...plik, ...Object.fromEntries(ANG.map((k) => [k, json(`${MET}/en.store.json`).apple.info[k]])) }; // en-* w en.store.json

/** Kod ASC → plik słownika aplikacji (src/i18n/slowniki/<plik>.json). */
const SLOWNIK: Record<string, string> = { 'en-US': 'en', 'en-GB': 'en', 'en-AU': 'en', 'en-CA': 'en', 'de-DE': 'de', 'fr-FR': 'fr', 'es-ES': 'es', 'es-MX': 'es-419', 'pt-PT': 'pt', 'nl-NL': 'nl', no: 'nb' };
const slownik = (k: string) => JSON.parse(readFileSync(join(root, 'src/i18n/slowniki', `${SLOWNIK[k] ?? k}.json`), 'utf8')) as Record<string, Record<string, string>>;

describe('co-nowego-1-0-4.store.json (WY7)', () => {
  test('plik ma dokładnie 29 lokalizacji bez en-* (z samym polem releaseNotes); razem z en.store.json komplet nazwy.store.json', () => {
    expect(Object.keys(plik).sort()).toEqual(kody.filter((k) => !ANG.includes(k)).sort());
    for (const k of Object.keys(plik)) expect(Object.keys(plik[k])).toEqual(['releaseNotes']);
    expect(Object.keys(notatki).sort()).toEqual([...kody].sort());
  });
  test('tekst niepusty, ≤ 4000 znaków (limit „What’s New”), bez adresów i cen; angielskie warianty identyczne; układ: nagłówek z 1.0.4 i jeden punkt', () => {
    for (const k of kody) {
      const t = notatki[k].releaseNotes;
      expect(typeof t).toBe('string');
      expect([...t].length).toBeGreaterThan(60);
      expect([...t].length).toBeLessThanOrEqual(4000);
      expect(t).not.toMatch(/https?:|www\.|[$€£]/);
      const linie = t.split('\n');
      expect(linie).toHaveLength(2);
      expect(linie[0]).toContain('1.0.4');
      expect(linie[1].startsWith('• ')).toBe(true);
      expect(t).not.toMatch(/1\.0\.[0-3]/); // funkcje 1.0.2 i 1.0.3 są w sklepie przy 1.0.3 (P-1239); ten tekst opisuje tylko 1.0.4
    }
    expect(new Set(ANG.map((k) => notatki[k].releaseNotes)).size).toBe(1);
  });
  test('te same znaczniki w każdej lokalizacji co w źródle PL: jedna wzmianka o ocenie, cyfry tylko w numerze wersji, bez zapowiedzi niewydanych funkcji (U7-B, U11) i bez zachęty do oceny w gwiazdkach', () => {
    for (const k of kody) {
      const t = notatki[k].releaseNotes;
      expect(t.replace('1.0.4', '').match(/\d/g) ?? []).toEqual([]);
      expect(t).not.toMatch(/[★⭐]|5\s*(stars|gwiazd)/i);
      expect(t).toContain('Oczk'); // nazwa aplikacji (także w odmianie: fi „Oczkon”, hu „Oczkót”)
    }
  });
  test('nazwy zakładek w tekście brzmią dokładnie jak w słowniku aplikacji danego języka („Projekty” i „Historia” — zakladki.projekty, zakladki.historia)', () => {
    for (const k of kody) {
      const s = slownik(k).zakladki;
      for (const n of ['projekty', 'historia']) expect({ k, n, ok: notatki[k].releaseNotes.includes(s[n]) }).toEqual({ k, n, ok: true });
    }
  });
  test('notatka dla App Review 1.0.4 (notatka-recenzja-1-0-4.txt) mieści się w 4000 bajtach (App Store Connect Help), opisuje zmianę 1.0.4 (2.3.1(a)) i nie obiecuje okna w TestFlight', () => {
    const n = readFileSync(join(root, MET, 'notatka-recenzja-1-0-4.txt'), 'utf8');
    expect(Buffer.byteLength(n)).toBeLessThanOrEqual(4000);
    expect(n).toContain('New in this version (1.0.4)');
    for (const f of ['SKStoreReviewController', 'requestReview', 'Projects', 'History', 'never requested while counting', 'No own rating dialog', 'The system decides']) expect(n).toContain(f);
    expect(n).not.toMatch(/New in this version \(1\.0\.3 also carries/); // wpis 1.0.3 zastąpiony
    for (const f of ['Fixes in 1.0.4', '100 and more', 'ImageIO', 'iOS asks for Face ID or passcode before they act']) expect(n).toContain(f); // WY12 (P-1327): ADR-0043 L2, ADR-0045, wynik K5 (KO-307)
    expect(n).not.toMatch(/authenticationPolicy|alwaysAllowed|without unlocking/i); // akapit WY9 nieprawdziwy: iOS prosi o Face ID przed +1 (K4, K5; KO-304, KO-307)
    expect(notatki['en-US'].releaseNotes).toContain('“Projects”');
    expect(notatki['en-US'].releaseNotes).toContain('“History”');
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
