// WY9 (KO-297…KO-300, P-1290): wariant B2 „What’s New” 1.0.4 — docs/wydanie/metadane/co-nowego-1-0-4-b2.wariant.json: obecny punkt (prośba o ocenę, opcja B, P-1271) + punkt o poprawce ekranu blokady (IM5, ADR-0042 A).
// Obecny tekst (co-nowego-1-0-4.store.json + en.store.json) zostaje bez zmian; wybór wariantu po wyniku K4 (PU-126, protokół 1311) należy do koordynatora. Test niczego nie wysyła (bez sieci).
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const root = join(__dirname, '..', '..');
const MET = 'docs/wydanie/metadane';
type Info = Record<string, Record<string, string>>;
const json = (f: string) => JSON.parse(readFileSync(join(root, f), 'utf8')) as { _opis: string; apple: { info: Info } };
const ANG = ['en-US', 'en-GB', 'en-AU', 'en-CA'];
const kody = Object.keys(json(`${MET}/nazwy.store.json`).apple.info);
const b2 = json(`${MET}/co-nowego-1-0-4-b2.wariant.json`);
const plik = json(`${MET}/co-nowego-1-0-4.store.json`).apple.info;
const biezace: Info = { ...plik, ...Object.fromEntries(ANG.map((k) => [k, json(`${MET}/en.store.json`).apple.info[k]])) };
const linie = (k: string) => b2.apple.info[k].releaseNotes.split('\n');

describe('wariant B2 „What’s New” 1.0.4 (WY9)', () => {
  test('komplet 33 lokalizacji ASC (kody z nazwy.store.json), tylko pole releaseNotes, ≤ 4000 znaków, bez adresów i cen', () => {
    expect(Object.keys(b2.apple.info).sort()).toEqual([...kody].sort());
    for (const k of kody) {
      expect(Object.keys(b2.apple.info[k])).toEqual(['releaseNotes']);
      const t = b2.apple.info[k].releaseNotes;
      expect([...t].length).toBeLessThanOrEqual(4000);
      expect(t).not.toMatch(/https?:|www\.|[$€£]/);
    }
  });
  test('układ: nagłówek i obecny punkt BEZ ZMIAN (dosłownie jak w obecnym pliku), potem dokładnie jeden nowy punkt', () => {
    for (const k of kody) {
      const [nag, pkt, nowy, ...reszta] = linie(k);
      const [bNag, bPkt] = biezace[k].releaseNotes.split('\n');
      expect({ k, nag, pkt }).toEqual({ k, nag: bNag, pkt: bPkt });
      expect(nowy.startsWith('• ')).toBe(true);
      expect(reszta).toEqual([]);
    }
  });
  test('nowy punkt: wspomina +1 i −1 oraz Face ID; cyfry tylko w numerze wersji i w „+1”, „−1”; bez numerów wersji 1.0.0–1.0.3 i bez gwiazdek', () => {
    for (const k of kody) {
      const t = b2.apple.info[k].releaseNotes;
      const nowy = linie(k)[2];
      expect(nowy).toContain('+1');
      expect(nowy).toContain('−1'); // U+2212, jak w aplikacji
      expect(nowy).toContain('Face ID');
      expect(t.replace('1.0.4', '').replaceAll('+1', '').replaceAll('−1', '').match(/\d/g) ?? []).toEqual([]);
      expect(t).not.toMatch(/1\.0\.[0-3]/);
      expect(t).not.toMatch(/[★⭐]/);
    }
  });
  test('angielskie warianty (en-US/GB/AU/CA) identyczne; nowy punkt w każdym języku różny od angielskiego poza zapisem „+1”/„−1”/„Face ID” (brak niezałatwionego przekładu)', () => {
    expect(new Set(ANG.map((k) => b2.apple.info[k].releaseNotes)).size).toBe(1);
    for (const k of kody.filter((x) => !ANG.includes(x))) expect({ k, rozne: linie(k)[2] !== linie('en-US')[2] }).toEqual({ k, rozne: true });
  });
  test('plik NIE jest czytany przez scripts/asc/metadane.mjs (nazwa „.wariant.json”, nie „.store.json”) i nie koliduje z obecnym tekstem', () => {
    expect(readdirSync(join(root, MET)).filter((n) => n.includes('b2'))).toEqual(['co-nowego-1-0-4-b2.wariant.json']);
    expect('co-nowego-1-0-4-b2.wariant.json'.endsWith('.store.json')).toBe(false);
    const wczytane = JSON.parse(execFileSync('node', ['--input-type=module', '-e', `import * as M from ${JSON.stringify(join(root, 'scripts/asc/metadane.mjs'))}; console.log(JSON.stringify(Object.keys(M.loadStoreFiles(${JSON.stringify(join(root, MET))}))))`], { encoding: 'utf8' })) as string[];
    expect(wczytane.filter((n) => n.includes('b2'))).toEqual([]);
  });
  test('po podmianie B2 za obecny tekst scala się z pozostałymi plikami asc-metadane: brak sprzeczności i błędów walidacji, whatsNew w każdej lokalizacji (bez sieci, bez zapisu na dysk)', () => {
    const moduł = JSON.stringify(join(root, 'scripts/asc/metadane.mjs'));
    const kat = JSON.stringify(join(root, MET));
    const kod = `import * as M from ${moduł};
      import { readFileSync } from 'node:fs';
      const b2 = JSON.parse(readFileSync(${JSON.stringify(join(root, MET, 'co-nowego-1-0-4-b2.wariant.json'))}, 'utf8')).apple.info;
      const pliki = M.loadStoreFiles(${kat});
      for (const k of Object.keys(b2)) {
        const f = k.startsWith('en-') ? 'en.store.json' : 'co-nowego-1-0-4.store.json';
        pliki[f].apple.info[k].releaseNotes = b2[k].releaseNotes;
      }
      const { merged, errs } = M.mergeStoreFiles(pliki);
      const wanted = M.buildWanted({ merged });
      console.log(JSON.stringify({ errs, bledy: M.validate({ wanted }), n: Object.keys(wanted).length, bezNotatki: Object.entries(wanted).filter(([, w]) => !w.version.whatsNew).map(([k]) => k), trzyLinie: Object.values(wanted).every((w) => w.version.whatsNew.split('\\n').length === 3) }));`;
    const w = JSON.parse(execFileSync('node', ['--input-type=module', '-e', kod], { encoding: 'utf8' }));
    expect(w.errs).toEqual([]);
    expect(w.bledy).toEqual([]);
    expect(w.n).toBe(kody.length);
    expect(w.bezNotatki).toEqual([]);
    expect(w.trzyLinie).toBe(true);
  });
  test('_opis zastrzega: wybór po K4, niesprawdzone twierdzenie, obecny plik bez zmian', () => {
    for (const f of ['po K4', 'Face ID/kod', 'NIE są zmieniane', 'koordynator']) expect(b2._opis).toContain(f);
  });
});
