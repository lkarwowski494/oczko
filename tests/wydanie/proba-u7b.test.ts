// Próba U7-B (ADR-0038, PB2, P-1206…P-1208): numer jawny, „Co testować”, wejścia testflight.yml i kontrola flagi OCZKO_PROTOTYP_B.
// Kod Swift próby sprawdza dopiero przebieg dowodowy na macOS (bez_wysylki); tu: to, co da się uruchomić na Linuksie.
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, cpSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { YAML } from '../jakosc/maestro-runner'; // dist CommonJS (wejście „browser” pakietu yaml to ESM)

const root = join(__dirname, '../..');
const MODUL = join(root, 'scripts/wydanie/testflight.mjs');
function wywolaj(fn: string, ...args: unknown[]): unknown {
  const kod = `import(process.argv[2]).then((m) => { try { console.log(JSON.stringify({ w: m[process.argv[3]](...JSON.parse(process.argv[4])) })); } catch (e) { console.log(JSON.stringify({ blad: e.message })); } });`;
  const wynik = JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', kod, 'test', MODUL, fn, JSON.stringify(args)], { encoding: 'utf8' })) as { w?: unknown; blad?: string };
  if (wynik.blad !== undefined) throw new Error(wynik.blad);
  return wynik.w;
}
const czytaj = (p: string) => readFileSync(join(root, p), 'utf8');

describe('numer jawny buildu próbnego (ADR-0038 pkt 6)', () => {
  test('1265 > ostatni 1261 → 1265', () => { expect(wywolaj('numerJawny', { numer: '1265', ostatni: 1261 })).toBe(1265); });
  test('numer nie większy od ostatniego w ASC → błąd z liczbami', () => {
    expect(() => wywolaj('numerJawny', { numer: '1261', ostatni: 1261 })).toThrow(/1261/);
    expect(() => wywolaj('numerJawny', { numer: '1260', ostatni: 1261 })).toThrow(/nie jest większy/);
  });
  test('nie liczba, za krótka, ułamek, ujemna → błąd', () => {
    for (const n of ['', 'abc', '12', '1265.5', '-1265', '1e4', '0123']) expect(() => wywolaj('numerJawny', { numer: n, ostatni: 0 })).toThrow();
  });
  test('polecenie `numer`: z NUMER_JAWNY bierze numer jawny (bez wzoru run_number), bez niego wzór ADR-0014', () => {
    const uruchom = (env: Record<string, string>) => spawnSync(process.execPath, [MODUL, 'numer'], { env: { ...process.env, GITHUB_RUN_NUMBER: '27', GITHUB_RUN_ATTEMPT: '1', PRZESUNIECIE: '1000', ...env }, encoding: 'utf8' });
    expect(uruchom({ NUMER_JAWNY: '1265', OSTATNI: '1261' }).stdout.trim()).toBe('1265');
    expect(uruchom({ NUMER_JAWNY: '', OSTATNI: '1261' }).stdout.trim()).toBe('1271');
    expect(uruchom({ NUMER_JAWNY: '1261', OSTATNI: '1261' }).status).toBe(1);
  });
});

describe('„Co testować” próby (App Store Connect, betaBuildLocalizations)', () => {
  test('treść tworzenia: locale, whatsNew, relacja do buildu; aktualizacja: tylko whatsNew', () => {
    expect(wywolaj('trescTworzenia', { buildId: 'B1', locale: 'pl', tekst: 'T' })).toEqual({ data: { type: 'betaBuildLocalizations', attributes: { locale: 'pl', whatsNew: 'T' }, relationships: { build: { data: { type: 'builds', id: 'B1' } } } } });
    expect(wywolaj('trescAktualizacji', { id: 'L1', tekst: 'T' })).toEqual({ data: { type: 'betaBuildLocalizations', id: 'L1', attributes: { whatsNew: 'T' } } });
  });
  test('napis ostrzegawczy: pl zawiera „PRÓBA U7-B — NIE WYSYŁAĆ DO RECENZJI”, en-US „DO NOT SUBMIT FOR REVIEW”', () => {
    const o = JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', 'import(process.argv[2]).then((m) => console.log(JSON.stringify(m.OSTRZEZENIE_PROBY)))', 'test', MODUL], { encoding: 'utf8' })) as Record<string, string>;
    expect(o.pl).toContain('PRÓBA U7-B — NIE WYSYŁAĆ DO RECENZJI');
    expect(o['en-US']).toContain('DO NOT SUBMIT FOR REVIEW');
  });
});

describe('testflight.yml: wejścia próby U7-B nie osłabiają bramek', () => {
  const tekst = czytaj('.github/workflows/testflight.yml');
  const wf = YAML.parse(tekst) as { on: { workflow_dispatch: { inputs: Record<string, { type?: string; default?: unknown }> } }; jobs: Record<string, { if?: string; needs?: unknown; steps?: { name?: string; if?: string; run?: string; env?: Record<string, string> }[] }> };
  test('wejścia proba_u7b (boolean, domyślnie false) i numer_jawny (domyślnie pusty)', () => {
    const w = wf.on.workflow_dispatch.inputs;
    expect(w.proba_u7b).toMatchObject({ type: 'boolean', default: false });
    expect(w.numer_jawny.default).toBe('');
  });
  test('tag (tag v*-b<N> zatruwałby kontrolę 3) pomija próbę; bramki build/bramka/bramka-przypadki bez if', () => {
    expect(wf.jobs.tag.if).toMatch(/proba_u7b != true/);
    for (const z of ['build', 'bramka', 'bramka-przypadki']) expect(wf.jobs[z].if).toBeUndefined();
  });
  test('próba wymaga gałęzi claude/proba-u7b-2026-11-30 i numeru jawnego; wersja 1.0.3 i flaga tylko pod warunkiem proba_u7b', () => {
    const krok = wf.jobs.build.steps?.find((s) => /Wejścia próby U7-B/.test(s.name ?? ''));
    expect(krok?.run).toContain('refs/heads/claude/proba-u7b-2026-11-30');
    expect(krok?.run).toMatch(/numer_jawny/);
    const archiwum = wf.jobs.build.steps?.find((s) => /^Archiwum/.test(s.name ?? ''));
    expect(archiwum?.run).toMatch(/if \[ "\$PROBA" = "true" \]; then\n\s+FLAGA_PROBY='SWIFT_ACTIVE_COMPILATION_CONDITIONS=\$\(inherited\) OCZKO_PROTOTYP_B'\n\s+EXTRA=\("\$FLAGA_PROBY" MARKETING_VERSION=1\.0\.3\)/);
  });
  test('numer jawny trafia do obu kroków liczących numer (nadanie i porównanie z ASC)', () => {
    const z = (wf.jobs.build.steps ?? []).filter((s) => s.env?.NUMER_JAWNY !== undefined && /testflight\.mjs numer/.test(s.run ?? ''));
    expect(z).toHaveLength(2);
  });
  test('zwykły build (proba_u7b=false) z gałęzi próby jest zabroniony — wyjątek P-1207 nie obchodzi bramki (przegląd ścieżki wrażliwej)', () => {
    const krok = wf.jobs.build.steps?.find((s) => /Wejścia próby U7-B/.test(s.name ?? ''));
    expect(krok?.run).toMatch(/else[\s\S]*\[ "\$GITHUB_REF" != "refs\/heads\/claude\/proba-u7b-2026-11-30" \]/);
  });
  test('kontrola flagi w archiwum czyta strings z pliku, nie przez `grep -q` w potoku (SIGPIPE przy pipefail)', () => {
    const archiwum = wf.jobs.build.steps?.find((s) => /^Archiwum/.test(s.name ?? ''));
    expect(archiwum?.run).not.toMatch(/strings[^\n]*\|\s*grep -q/);
    expect(archiwum?.run).toContain('widzet-strings.txt');
  });
  test('„Co testować”: częściowy zapis (nie wszystkie języki) kończy krok błędem', () => {
    expect(czytaj('scripts/wydanie/testflight.mjs')).toMatch(/ustawione < Object\.keys\(OSTRZEZENIE_PROBY\)\.length\) \{ console\.log\(`::error::/);
  });
  test('„Co testować” po VALID tylko przy wysyłce próby', () => {
    const k = wf.jobs.build.steps?.find((s) => /Co testować/.test(s.name ?? ''));
    expect(k?.if).toMatch(/bez_wysylki != true/);
    expect(k?.if).toMatch(/proba_u7b == true/);
    expect(k?.run).toContain('testflight.mjs co-testowac');
  });
});

describe('kontrola flagi OCZKO_PROTOTYP_B (kontrola-flagi.mjs)', () => {
  const KONTROLA = join(root, 'docs/architektura/eksperymenty/1-0-2/prototyp-b/kontrola-flagi.mjs');
  const uruchom = (kat: string) => spawnSync(process.execPath, [KONTROLA, kat], { encoding: 'utf8' });
  test('repozytorium: kod 0', () => { const r = uruchom(root); expect({ kod: r.status, out: r.stdout }).toEqual({ kod: 0, out: expect.stringContaining('OK:') }); });
  test.each([
    ['flaga w jakosc-ios.yml', '.github/workflows/jakosc-ios.yml', 'env:\n  X: OCZKO_PROTOTYP_B\n', /poza testflight\.yml/],
    ['flaga w app.json', 'app.json', '{"a":"OCZKO_PROTOTYP_B"}', /app\.json: flaga niedozwolona/],
    ['odwołanie do próby poza #if', 'targets/widget/Inny.swift', 'let x = ProbaU7B.progStaleSekundy\n', /OCZKO_PROTOTYP_B/],
    ['isStale poza #if', 'targets/widget/Inny2.swift', '// #if OCZKO_PROTOTYP_B\nlet y = kontekst.isStale\n', /odwołanie do próby \(lub isStale\) poza #if/],
    ['niezgodny próg', 'modules/oczko-dziennik-plus/ios/PrototypB.swift', '#if OCZKO_PROTOTYP_B\npublic static let progStaleSekundy: Double = 99\n#endif\n', /progStaleSekundy/],
  ])('%s → kod 1', (_n, plik, tresc, wzor) => {
    const tmp = mkdtempSync(join(tmpdir(), 'flaga-'));
    try {
      for (const k of ['targets', 'modules', '.github']) cpSync(join(root, k), join(tmp, k), { recursive: true });
      cpSync(join(root, 'app.json'), join(tmp, 'app.json'));
      mkdirSync(join(tmp, plik, '..'), { recursive: true });
      writeFileSync(join(tmp, plik), tresc);
      const r = uruchom(tmp);
      expect(r.status).toBe(1);
      expect(r.stdout).toMatch(wzor);
    } finally { rmSync(tmp, { recursive: true, force: true }); }
  });
});
