// Sonda AlarmKit w testflight.yml (WY10, KO-309; P-1310…P-1313; ADR-0044 §2): wysyłka do TestFlight bez tagu wydania, z protokołem F sondy
// zamiast protokołu poprzedniego tagu. Najważniejszy warunek: przy sonda != true ścieżka wydania jest taka sama jak przed WY10.
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from '../jakosc/jakosc-ios-pomoc';

const root = join(__dirname, '..', '..');
const TF = join(root, 'scripts/wydanie/testflight.mjs');
const BRAMKA = join(root, 'scripts/jakosc/bramka-przypadki-uzycia.mjs');
function wywolaj(modul: string, fn: string, ...args: unknown[]): unknown {
  const kod = `import(process.argv[2]).then((m) => { try { console.log(JSON.stringify({ w: m[process.argv[3]](...JSON.parse(require('fs').readFileSync(0, 'utf8'))) })); } catch (e) { console.log(JSON.stringify({ blad: e.message })); } });`;
  const wynik = JSON.parse(execFileSync(process.execPath, ['--input-type=commonjs', '-e', kod, 'test', modul, fn], { encoding: 'utf8', input: JSON.stringify(args), maxBuffer: 1 << 24 })) as { w?: unknown; blad?: string };
  if (wynik.blad !== undefined) throw new Error(wynik.blad);
  return wynik.w;
}
const sprawdzSonde = (a: object) => wywolaj(TF, 'sprawdzSonde', a) as string[];
const protokol = (t: string | null, o: object = {}) => wywolaj(BRAMKA, 'kontrolaProtokoluSondy', t, o) as string[];
const czytaj = (p: string) => readFileSync(join(root, p), 'utf8');

describe('strażnik wejścia `sonda` (P-1311): tylko gałąź claude/sonda-* i powód', () => {
  const powod = 'sonda AlarmKit ADR-0044';
  test.each(['claude/sonda-alarmkit-2026-12-21', 'claude/sonda-x1'])('gałąź %s z powodem przechodzi', (galaz) => {
    expect(sprawdzSonde({ galaz, powod })).toEqual([]);
  });
  test.each(['main', 'claude/youthful-pasteur-kx83sn', 'claude/wydanie-1-0-4', 'claude/wy10-sonda-2026-12-21', 'claude/sonda-', 'claude/sonda-/x', 'sonda-alarmkit', 'proto/alarmkit-sonda', '', undefined])(
    'gałąź %s jest odrzucona (sonda nie jest furtką dla buildu wydania)', (galaz) => {
      expect(sprawdzSonde({ galaz, powod }).some((b) => /claude\/sonda-\*/.test(b))).toBe(true);
    });
  test.each(['', undefined, 'x', 'n/a', '  - '])('powód „%s” jest odrzucony', (p) => {
    expect(sprawdzSonde({ galaz: 'claude/sonda-alarmkit-2026-12-21', powod: p }).some((b) => /powod/.test(b))).toBe(true);
  });
  test('polecenie `sonda` kończy się kodem 1 bez powodu i kodem 0 z powodem', () => {
    const uruchom = (galaz: string, env: Record<string, string>) => spawnSync(process.execPath, [TF, 'sonda', galaz], { env: { PATH: process.env.PATH ?? '', ...env }, encoding: 'utf8' });
    expect(uruchom('claude/sonda-alarmkit-2026-12-21', {}).status).toBe(1);
    expect(uruchom('main', { POWOD: 'sonda AlarmKit ADR-0044' }).status).toBe(1);
    const ok = uruchom('claude/sonda-alarmkit-2026-12-21', { POWOD: 'sonda AlarmKit ADR-0044' });
    expect(ok.status).toBe(0);
    expect(ok.stdout).toContain('bez tagu wydania');
  });
});

describe('protokół F sondy (ADR-0044 §2, kroki 0–4)', () => {
  const szablon = czytaj('docs/jakosc/test-fizyczny/sonda-alarmkit.md');
  const wypelnij = (t: string, n: number, wynik: string) => t.replace(new RegExp(`^\\| S-${n} \\| *\\|$`, 'm'), `| S-${n} | ${wynik} |`);
  test('szkielet z repo: struktura kroków S-0…S-4 poprawna, wyniki puste (kontrola 3 przed wysyłką zielona), komplet wyników jeszcze nie', () => {
    expect(protokol(szablon)).toEqual([]);
    expect(protokol(szablon, { wymagajWynikow: true })).toEqual(['S-0: wynik pusty', 'S-1: wynik pusty', 'S-2: wynik pusty', 'S-3: wynik pusty', 'S-4: wynik pusty']);
  });
  test('wiersze instrukcji (kolumna „Id wyniku”) nie są brane za wyniki: dokładnie pięć wierszy S-N', () => {
    expect(szablon.match(/^\| S-\d \|/gm)).toHaveLength(5);
  });
  test('brak pliku i brak wiersza kroku to błąd', () => {
    expect(protokol(null)).toEqual(['brak docs/jakosc/test-fizyczny/sonda-alarmkit.md']);
    expect(protokol(szablon.replace(/^\| S-3 \| *\|\n/m, ''))).toEqual(['S-3: brak wiersza w protokole sondy']);
    expect(protokol(`${szablon}\n| S-2 | zrobione: nie |\n`)).toEqual(['S-2: 2 wiersze w protokole sondy (jeden wynik na krok)']);
    expect(protokol(`${szablon}\n| S-7 | |\n`)).toEqual(['S-7: krok spoza S-0…S-4']);
  });
  test('komplet wyników: „zrobione: …” albo „pominięte: …” z uzasadnieniem; formy puste i znaczniki odrzucone', () => {
    let t = szablon;
    [0, 1, 2, 3, 4].forEach((n) => { t = wypelnij(t, n, 'zrobione: nie, bez Face ID'); });
    expect(protokol(t, { wymagajWynikow: true })).toEqual([]);
    expect(protokol(wypelnij(szablon, 2, 'nie'))).toEqual(['S-2: wynik „nie” nie jest „zrobione: …” ani „pominięte: …”']);
    expect(protokol(wypelnij(szablon, 2, 'pominięte: x'))).toEqual(['S-2: uzasadnienie pominięcia za krótkie (min. 8 liter lub cyfr)']);
    expect(protokol(wypelnij(szablon, 2, 'zrobione: <wynik>'))).toEqual(['S-2: wynik „zrobione: <wynik>” zawiera niewypełniony znacznik <…>']);
  });
  test('protokół sondy musi odwoływać się do ADR-0044', () => {
    expect(protokol(szablon.replaceAll('ADR-0044', 'ADR-XXXX'))).toContain('protokół sondy nie odwołuje się do ADR-0044');
  });
  test('wiersze w blokach kodu i komentarzach HTML nie liczą się jako wyniki (jak protokół wydania)', () => {
    expect(protokol(`${szablon}\n\`\`\`\n| S-0 | zrobione: nie |\n\`\`\`\n<!-- | S-1 | zrobione: nie | -->\n`)).toEqual([]);
  });
});

describe('bramka z SONDA=true: kontrola 3 = protokół sondy (na żywym repo, POMIN pomija tylko kontrolę 1)', () => {
  const uruchom = (env: Record<string, string>) => spawnSync(process.execPath, [BRAMKA, 'bramka'], { cwd: root, env: { PATH: process.env.PATH ?? '', ...env }, encoding: 'utf8', maxBuffer: 1 << 24 });
  test('SONDA=true: nagłówek kontroli 3 mówi o protokole sondy, nie o buildzie poprzedniego tagu', () => {
    const w = uruchom({ POMIN: 'true', SONDA: 'true' });
    expect(w.stdout).toMatch(/Kontrola 3 \(SONDA\): protokół F sondy/);
    expect(w.stdout).not.toMatch(/Kontrola 3: protokół testu fizycznego buildu/);
    expect(w.stdout).not.toMatch(/Kontrola 3 \(SONDA\)[^\n]*\n::error::/); // protokół sondy z repo jest poprawny
  });
  test('bez SONDA zachowanie bez zmian: kontrola 3 czyta protokół poprzedniego tagu (albo błąd o braku tagów w checkout bez tagów)', () => {
    const w = uruchom({ POMIN: 'true' });
    expect(w.stdout).toMatch(/Kontrola 3: protokół testu fizycznego buildu/);
    expect(w.stdout).not.toMatch(/SONDA/);
  });
  test('SONDA=false jak brak SONDA (wejście niezaznaczone daje napis „false”)', () => {
    const w = uruchom({ POMIN: 'true', SONDA: 'false' });
    expect(w.stdout).toMatch(/Kontrola 3: protokół testu fizycznego buildu/);
  });
});

describe('testflight.yml: sonda nie zmienia ścieżki wydania (P-1310)', () => {
  const tekst = czytaj('.github/workflows/testflight.yml');
  const wf = parse(tekst) as unknown as { jobs: Record<string, { if?: string; needs?: unknown; steps?: { name?: string; if?: string; env?: Record<string, string>; run?: string }[] }> };
  test('`inputs.sonda` występuje dokładnie w trzech miejscach: if strażnika, SONDA kontroli 3, if zadania tag', () => {
    expect(tekst.match(/inputs\.sonda/g)).toHaveLength(3);
    const straznik = (wf.jobs.bramka.steps ?? []).filter((s) => s.if !== undefined);
    expect(straznik.map((s) => s.if)).toEqual(['${{ inputs.sonda == true }}']);
    expect(straznik[0].run).toBe('node scripts/wydanie/testflight.mjs sonda "$GITHUB_REF_NAME"');
    expect(wf.jobs.tag.if).toBe('${{ inputs.bez_wysylki != true && inputs.sonda != true }}');
  });
  test('zadanie build (podpis, wysyłka, sekrety) nie wspomina o sondzie i nie ma warunku na poziomie zadania', () => {
    const blok = tekst.slice(tekst.indexOf('\n  build:'), tekst.indexOf('\n  tag:'));
    expect(blok).not.toMatch(/sonda/i);
    expect(wf.jobs.build.if).toBeUndefined();
    expect(wf.jobs.build.needs).toEqual(['bramka', 'bramka-przypadki']);
  });
  test('zadanie bramka-przypadki dostaje tylko SONDA jako nowe env; krok skryptu bez zmian', () => {
    const krok = (wf.jobs['bramka-przypadki'].steps ?? []).find((s) => /bramka-przypadki-uzycia/.test(s.run ?? ''));
    expect(Object.keys(krok?.env ?? {}).sort()).toEqual(['GH_TOKEN', 'POMIN', 'PRZEBIEG', 'SONDA']);
    expect(krok?.env?.SONDA).toBe('${{ inputs.sonda }}');
    expect(krok?.run?.trim()).toBe('node scripts/jakosc/bramka-przypadki-uzycia.mjs bramka');
  });
  test('wejście `sonda`: boolean, domyślnie false; workflow dalej tylko ręczny', () => {
    const w = JSON.parse(JSON.stringify(wf)) as unknown;
    expect(w).toBeDefined();
    expect(tekst).toMatch(/\n {6}sonda:\n {8}description: [^\n]+\n {8}type: boolean\n {8}default: false\n/);
    expect(tekst).toMatch(/^on:\n {2}workflow_dispatch:\n/m);
  });
});
