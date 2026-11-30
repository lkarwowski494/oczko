/* Bramka przypadków użycia przed TestFlight i App Review (KO-065; P-837 wariant (a), P-838 wyjątek 1171; sesja BX2, 2026-11-15).
 * Słowa właściciela (15.11 ok. 18:05 i 18:12 UTC): osobna bramka, której nie da się pominąć; testy nieautomatyzowalne wykonane po buildzie
 * w TestFlight albo pominięte z obowiązkowym uzasadnieniem. Trzy kontrole skryptu scripts/jakosc/bramka-przypadki-uzycia.mjs:
 *   1. zielony zestaw PU na tym SHA (każda część e2e iPhone'a success, nie skipped),
 *   2. katalog spójny z kodem (ekrany bez trasy w tabeli katalogu; każdy PU klasy B ma istniejący test),
 *   3. protokół testu fizycznego poprzedniego wysłanego buildu (klasa F; wyjątek tylko 1171).
 * Przed App Review: protokół F dokładnie tego buildu, bez wyjątków (polecenie `recenzja <build>`). */
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parse } from './jakosc-ios-pomoc';

const root = join(__dirname, '..', '..');
const MODUL = join(root, 'scripts/jakosc/bramka-przypadki-uzycia.mjs');
const LISTA = join(root, 'scripts/wydanie/test-fizyczny.mjs');
// Jest nie ładuje .mjs: funkcja w osobnym procesie (import() z CommonJS), wynik albo błąd jako JSON (wzór: tests/wydanie/potok-testflight.test.ts).
function wywolaj(modul: string, fn: string, ...args: unknown[]): unknown {
  // argumenty przez stdin: cały katalog (> 128 KB) nie mieści się w jednym argumencie procesu (E2BIG)
  const kod = `import(process.argv[2]).then((m) => { try { console.log(JSON.stringify({ w: m[process.argv[3]](...JSON.parse(require('fs').readFileSync(0, 'utf8'))) })); } catch (e) { console.log(JSON.stringify({ blad: e.message })); } });`;
  const wynik = JSON.parse(execFileSync(process.execPath, ['--input-type=commonjs', '-e', kod, 'test', modul, fn], { encoding: 'utf8', input: JSON.stringify(args), maxBuffer: 1 << 24 })) as { w?: unknown; blad?: string };
  if (wynik.blad !== undefined) throw new Error(wynik.blad);
  return wynik.w;
}
const b = (fn: string, ...a: unknown[]) => wywolaj(MODUL, fn, ...a);

describe('kontrola 1: zielony zestaw przypadków użycia na tym SHA (każda część iPhone’a success)', () => {
  const czesci = 4;
  const zadania = (nadpis: Record<string, string> = {}) => [
    // KO-071: zadanie success niesie kroki jak odpowiedź API GitHuba; krok „Scenariusze” = success znaczy, że scenariusze naprawdę biegły
    ...[1, 2, 3, 4].map((n) => ({ name: `e2e (część ${n}, iphone)`, conclusion: 'success', steps: [{ name: 'Instalacja', conclusion: 'success' }, { name: 'Scenariusze', conclusion: 'success' }] })),
    { name: 'e2e (część 1, ipad)', conclusion: 'failure' }, { name: 'eksperymenty-wzoru', conclusion: 'failure' },
  ].map((z) => ({ ...z, conclusion: nadpis[z.name] ?? z.conclusion }));
  test('wszystkie 4 części iPhone’a success → brak błędów (iPad i eksperymenty informacyjne nie liczą się)', () => {
    expect(b('ocenZestawu', zadania(), czesci)).toEqual([]);
  });
  test('KO-071 (BX3 P1-4): zadanie success bez udanego kroku „Scenariusze” (skipped, brak kroku, brak steps) → błąd', () => {
    const z = (steps?: unknown) => zadania().map((j) => (j.name === 'e2e (część 2, iphone)' ? { ...j, steps } : j));
    const oczekiwany = ['e2e (część 2, iphone): krok „Scenariusze” nie jest success — scenariusze nie biegły (KO-071)'];
    expect(b('ocenZestawu', z([{ name: 'Scenariusze', conclusion: 'skipped' }]), czesci)).toEqual(oczekiwany);
    expect(b('ocenZestawu', z([{ name: 'Instalacja', conclusion: 'success' }]), czesci)).toEqual(oczekiwany);
    expect(b('ocenZestawu', z(undefined), czesci)).toEqual(oczekiwany);
  });
  test('część pominięta (skipped) to nie zielona — dziś ocenBramke w testflight.mjs przyjmuje skipped', () => {
    expect(b('ocenZestawu', zadania({ 'e2e (część 3, iphone)': 'skipped' }), czesci)).toEqual(['e2e (część 3, iphone): skipped']);
  });
  test('brak zadania części (np. macierz zmniejszona) → błąd z nazwą', () => {
    expect(b('ocenZestawu', zadania().filter((z) => z.name !== 'e2e (część 4, iphone)'), czesci)).toEqual(['e2e (część 4, iphone): brak zadania']);
  });
  test('liczba części z e2e/czesci.json (nie stała w skrypcie)', () => {
    expect(b('ocenZestawu', zadania(), 5)).toEqual(['e2e (część 5, iphone): brak zadania']);
  });
});

describe('kontrola 2: katalog spójny z kodem', () => {
  test('na bieżącym repo bez wymogu testów B: brak błędów (to samo, co pilnuje przypadki-uzycia.test.ts, plus ekrany bez trasy)', () => {
    expect(b('kontrolaKatalogu', root, { wymagajTestowB: false })).toEqual([]);
  });
  test('P-837 (a): każdy PU klasy B „do zaprogramowania” czerwieni bramkę — błąd z ID przypadku', () => {
    const katalog = readFileSync(join(root, 'docs/jakosc/przypadki-uzycia.md'), 'utf8');
    const doZaprogramowania = [...katalog.matchAll(/^\| (PU-\d{3}) \|.*\| B \| do zaprogramowania: /gm)].map((m) => m[1]);
    const bledy = b('kontrolaKatalogu', root, { wymagajTestowB: true }) as string[];
    expect(bledy.filter((x) => /klasa B bez testu/.test(x)).map((x) => x.slice(0, 6))).toEqual(doZaprogramowania);
  });
  // FX4 (P-883): po zdjęciu tagu z 81 (PU-228 → A) w prawdziwym katalogu nie ma już PU klasy B „oczekujący”, więc zasada P-855 nie ma na czym się sprawdzić.
  // Układ testowy = kopia prawdziwego katalogu i scenariuszy (app/, src/, tests/ jako dowiązania), w której PU-228 wraca do B „oczekujący” z tagiem `oczekujacy` w scenariuszu 81.
  // Zasada i asercje bez zmian: z wymogiem testów B każdy „oczekujący” czerwieni bramkę błędem z ID; bez wymogu — brak błędów.
  test('P-855 (KO-073): B „oczekujący” (scenariusz z tagiem oczekujacy nie biegnie) NIE zalicza PU dla P-837 — błąd z ID (kontrola 2 z wymogiem testów B)', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'oczko-p855-'));
    try {
      for (const d of ['app', 'src', 'tests', 'modules']) symlinkSync(join(root, d), join(tmp, d), 'dir');
      cpSync(join(root, 'e2e/scenariusze'), join(tmp, 'e2e/scenariusze'), { recursive: true });
      mkdirSync(join(tmp, 'docs/jakosc'), { recursive: true });
      const scen81 = '81-pu-228-podglad-zdjecia-zamknij.yaml';
      const poprzedni = readFileSync(join(root, 'docs/jakosc/przypadki-uzycia.md'), 'utf8');
      const klasaA = ` | A | e2e/scenariusze/${scen81}:`;
      expect(poprzedni).toContain(klasaA); // PU-228 jest dziś klasy A (FX4); gdyby zmieniło się to w katalogu, układ trzeba dostosować świadomie
      const stare = [...poprzedni.matchAll(/^\| (PU-\d{3,}) \|.*\| B \| oczekujący: /gm)].map((m) => m[1]);
      const podsumowanie = /^Podsumowanie: A=(\d+), B=(\d+), F=(\d+), razem (\d+)\.$/m.exec(poprzedni);
      if (!podsumowanie) throw new Error('katalog bez linii „Podsumowanie”');
      const [, a, bb, f, razem] = podsumowanie.map(Number);
      const katalog = poprzedni.replace(klasaA, ` | B | oczekujący: e2e/scenariusze/${scen81}:`)
        .replace(podsumowanie[0], `Podsumowanie: A=${a - 1}, B=${bb + 1}, F=${f}, razem ${razem}.`);
      writeFileSync(join(tmp, 'docs/jakosc/przypadki-uzycia.md'), katalog);
      const sciezka81 = join(tmp, 'e2e/scenariusze', scen81);
      writeFileSync(sciezka81, readFileSync(sciezka81, 'utf8').replace('  - przypadki-uzycia\n', '  - przypadki-uzycia\n  - oczekujacy\n'));
      const oczekujace = [...stare, 'PU-228'].sort();
      expect(b('kontrolaKatalogu', tmp, { wymagajTestowB: false })).toEqual([]);
      const bledy = b('kontrolaKatalogu', tmp, { wymagajTestowB: true }) as string[];
      expect(bledy.filter((x) => /oczekujący.*nie liczy się/.test(x)).map((x) => x.slice(0, 6)).sort()).toEqual(oczekujace);
    } finally { rmSync(tmp, { recursive: true, force: true }); }
  });
  test('każdy komponent src/ekrany/*.tsx osiągalny importami z trasy app/ (poza _layout) albo w tabeli „Ekrany bez własnej trasy” z istniejącym PU', () => {
    expect(b('ekranyBezTrasy', root)).toEqual([]);
  });
});

describe('kontrola 3: protokół testu fizycznego (klasa F) poprzedniego wysłanego buildu', () => {
  const wymagane = ['PU-001', 'PU-006'];
  const ok = '| PU | Wynik |\n|---|---|\n| PU-001 | zrobione: tak |\n| PU-006 | pominięte: zegarek w serwisie |\n';
  test('poprzedni build = najwyższy N z tagów v*-b<N> (porządek liczbowy, nie tekstowy); brak tagów → null', () => {
    expect(b('poprzedniBuild', ['v1.0.0-b999', 'v1.0.0-b1171', 'v1.0.0-b1161', 'inny'])).toBe(1171);
    expect(b('poprzedniBuild', [])).toBeNull();
  });
  test('protokół kompletny: zrobione albo pominięte z uzasadnieniem → brak błędów', () => {
    expect(b('kontrolaProtokolu', { build: 1181, wymagane, tekst: ok, wyjatki: {} })).toEqual([]);
  });
  test('brak pliku protokołu → błąd ze ścieżką', () => {
    expect(b('kontrolaProtokolu', { build: 1181, wymagane, tekst: null, wyjatki: {} })).toEqual(['brak docs/jakosc/test-fizyczny/1181.md']);
  });
  test('„pominięte:” bez uzasadnienia, brak PU i zły format wyniku → błędy z ID', () => {
    const t = '| PU | Wynik |\n|---|---|\n| PU-001 | pominięte: |\n| PU-002 | tak |\n';
    expect(b('kontrolaProtokolu', { build: 1181, wymagane: ['PU-001', 'PU-002', 'PU-006'], tekst: t, wyjatki: {} })).toEqual([
      'PU-001: „pominięte:” bez uzasadnienia', 'PU-002: wynik „tak” nie jest „zrobione: …” ani „pominięte: …”', 'PU-006: brak w protokole']);
  });
  test('wyjątek P-838 zwalnia tylko build 1171; inny build bez pliku nadal czerwony', () => {
    const wyjatki = { 1171: { decyzja: 'P-838', data: '2026-11-15', powod: 'build wysłany przed powstaniem bramki' } };
    expect(b('kontrolaProtokolu', { build: 1171, wymagane, tekst: null, wyjatki })).toEqual([]);
    expect(b('kontrolaProtokolu', { build: 1181, wymagane, tekst: null, wyjatki })).toEqual(['brak docs/jakosc/test-fizyczny/1181.md']);
  });
  test('plik wyjątków ma najwyżej dwa wpisy: 1171 (P-838) i 1261 (P-1207, KO-268, tylko gałąź próby U7-B), każdy z datą i powodem (lista nie rośnie)', () => {
    const plik = JSON.parse(readFileSync(join(root, 'docs/jakosc/test-fizyczny/wyjatki.json'), 'utf8'));
    expect(b('kontrolaWyjatkow', plik)).toEqual([]);
    expect(b('kontrolaWyjatkow', { ...plik, 1181: { decyzja: 'P-899', data: '2026-11-20', powod: 'x' } })).toEqual(['wyjątek dla 1181: dozwolony tylko 1171 (P-838) i 1261 (P-1207)']);
    expect(b('kontrolaWyjatkow', { 1171: { decyzja: 'P-838', data: '2026-11-15', powod: '' } })).toEqual(['wyjątek 1171: brak powodu']);
    expect(b('kontrolaWyjatkow', { 1261: { decyzja: 'P-1207', data: '2026-11-30', powod: 'x' } })).toEqual(['wyjątek 1261: zakres musi być „protokol-niepelny”']);
    expect(b('kontrolaWyjatkow', { 1261: { decyzja: 'P-838', data: '2026-11-30', powod: 'x', zakres: 'protokol-niepelny' } })).toEqual(['wyjątek 1261: decyzja P-838 zamiast P-1207']);
  });
  test('wyjątek P-1207 (1261, protokół niepełny): kontrola 3 zielona mimo pustych wyników, ale tylko z zakresem „protokol-niepelny”; inny build i brak wyjątku bez zmian', () => {
    const wpis = { decyzja: 'P-1207', data: '2026-11-30', powod: 'build próbny U7-B', zakres: 'protokol-niepelny' };
    const pusty = '| PU | Wynik |\n|---|---|\n| PU-001 |  |\n';
    expect(b('kontrolaProtokolu', { build: 1261, wymagane: ['PU-001'], tekst: pusty, wyjatki: { 1261: wpis } })).toEqual([]);
    expect((b('kontrolaProtokolu', { build: 1261, wymagane: ['PU-001'], tekst: pusty, wyjatki: {} }) as string[]).length).toBeGreaterThan(0);
    expect((b('kontrolaProtokolu', { build: 1261, wymagane: ['PU-001'], tekst: pusty, wyjatki: { 1261: { ...wpis, zakres: 'inny' } } }) as string[]).length).toBeGreaterThan(0);
    expect((b('kontrolaProtokolu', { build: 1241, wymagane: ['PU-001'], tekst: pusty, wyjatki: { 1261: wpis } }) as string[]).length).toBeGreaterThan(0);
  });
  test('wymagane ID = klasa F katalogu', () => {
    const katalog = readFileSync(join(root, 'docs/jakosc/przypadki-uzycia.md'), 'utf8');
    expect(b('wymaganeF', katalog)).toEqual([...katalog.matchAll(/^\| (PU-\d{3}) \|.*\| F \| F: /gm)].map((m) => m[1]));
  });
});

describe('lista fizyczna: „Pomiń” z obowiązkowym uzasadnieniem, wynik w formacie protokołu', () => {
  const kroki = [{ pu: 'PU-001' }, { pu: 'PU-006' }, { pu: 'PU-009' }];
  const l = (fn: string, ...a: unknown[]) => wywolaj(LISTA, fn, ...a) as string;
  test('komplet: tekst wyniku to tabela protokołu, którą kontrola 3 przyjmuje bez przepisywania', () => {
    const t = l('protokolWyniku', kroki, { 'PU-001': { w: 'tak' }, 'PU-006': { w: 'nie', u: 'brak ikony' }, 'PU-009': { w: 'pomin', u: 'brak iPada' } }, '1181', '2026-11-16');
    expect(t).toBe('Test fizyczny Oczka · build 1181 · 2026-11-16\n| PU | Wynik |\n|---|---|\n| PU-001 | zrobione: tak |\n| PU-006 | zrobione: NIE — brak ikony |\n| PU-009 | pominięte: brak iPada |');
    expect(b('kontrolaProtokolu', { build: 1181, wymagane: ['PU-001', 'PU-006', 'PU-009'], tekst: t, wyjatki: {} })).toEqual([]);
  });
  test('„Pomiń” bez uwagi i brak odpowiedzi: pierwszy wiersz NIEPEŁNY z ID, a wiersze tabeli są czerwone dla kontroli 3', () => {
    const t = l('protokolWyniku', kroki, { 'PU-001': { w: 'tak' }, 'PU-006': { w: 'pomin', u: '  ' } }, '1181', '2026-11-16');
    expect(t.split('\n')[0]).toBe('NIEPEŁNY WYNIK — „Pomiń” bez uzasadnienia: PU-006; bez odpowiedzi: PU-009');
    expect(b('kontrolaProtokolu', { build: 1181, wymagane: ['PU-001', 'PU-006', 'PU-009'], tekst: t, wyjatki: {} })).toEqual([
      'PU-006: „pominięte:” bez uzasadnienia', 'PU-009: wynik „brak odpowiedzi” nie jest „zrobione: …” ani „pominięte: …”']);
  });
  test('strona wstawia tę samą funkcję (jedno źródło formatu) i oznacza uwagę przy „Pomiń” jako obowiązkową', () => {
    const html = readFileSync(join(root, 'docs/wydanie/test-fizyczny.html'), 'utf8');
    expect(html).toContain('function protokolWyniku(');
    expect(html).toContain('Uzasadnienie pominięcia (obowiązkowe)');
  });
});

describe('bramki nie da się wyłączyć (testflight.yml)', () => {
  const tekst = readFileSync(join(root, '.github/workflows/testflight.yml'), 'utf8');
  const w = parse(tekst) as unknown as { jobs: Record<string, Record<string, unknown> & { steps?: { run?: string; if?: string; env?: Record<string, string> }[] }> };
  const zadanie = w.jobs['bramka-przypadki'];
  const blok = (() => { const i = tekst.indexOf('\n  bramka-przypadki:'); const j = tekst.indexOf('\n  build:', i); return tekst.slice(i, j); })();
  test('zadanie istnieje na Linuksie, po bramce E2E, bez continue-on-error i bez if — na zadaniu i na krokach', () => {
    expect(zadanie).toBeDefined();
    expect(zadanie['runs-on']).toBe('ubuntu-latest');
    expect(zadanie.needs).toBe('bramka');
    expect(zadanie['continue-on-error']).toBeUndefined();
    expect(zadanie.if).toBeUndefined();
    expect((zadanie?.steps ?? []).filter((s) => s.if !== undefined)).toEqual([]);
    expect(blok).not.toMatch(/continue-on-error|\bif:/);
  });
  test('build wymaga obu bramek; tag (wysyłka) idzie po build', () => {
    expect(w.jobs.build.needs).toEqual(['bramka', 'bramka-przypadki']);
    expect(w.jobs.tag.needs).toBe('build');
  });
  test('skrypt biegnie poleceniem „bramka” z tagami wydań; bez_wysylki nie występuje, pomin_bramke_e2e tylko jako POMIN dla kontroli 1', () => {
    const kroki = (zadanie?.steps ?? []).map((s) => s.run ?? '').join('\n');
    expect(kroki).toMatch(/node scripts\/jakosc\/bramka-przypadki-uzycia\.mjs bramka\b/);
    expect(blok).toMatch(/fetch-depth: 0/);
    expect(blok).not.toMatch(/bez_wysylki/);
    expect(blok.match(/pomin_bramke_e2e/g)).toHaveLength(1);
    expect(blok).toMatch(/POMIN: \$\{\{ inputs\.pomin_bramke_e2e \}\}/);
  });
  // BX25 (P-974): do BX24 test biegł na żywym repo i przechodził dzięki czerwonej kontroli 3 (brak protokołu 1201), nie dzięki B bez testu —
  // od BX24 kontrola 2 jest zielona. Układ testowy jak w FX4 (P-883): kopia skryptu i katalogu (app/, src/, tests/, modules/ jako dowiązania),
  // repo git z tagiem v1.0.0-b1171 (wyjątek P-838 z wyjatki.json → kontrola 3 zielona bez protokołu), więc wynik zależy tylko od kontroli 2.
  // Para dowodowa: ten sam układ z testem dla PU-003 → kod 0; z PU-003 jako B bez testu → dokładnie kod 1 i błąd kontroli 2 z ID.
  test('POMIN=true pomija tylko kontrolę 1: kontrole 2 i 3 biegną i bramka jest czerwona przy B bez testu (P-837)', () => {
    // FX7 (P-988): realpath, bo na macOS tmpdir() to /var → /private/var, a strażnik skryptu porównuje argv[1] z import.meta.url po realpath
    const tmp = realpathSync(mkdtempSync(join(tmpdir(), 'oczko-bx25-')));
    try {
      for (const d of ['app', 'src', 'tests', 'modules']) symlinkSync(join(root, d), join(tmp, d), 'dir');
      cpSync(join(root, 'e2e/scenariusze'), join(tmp, 'e2e/scenariusze'), { recursive: true });
      mkdirSync(join(tmp, 'scripts/jakosc'), { recursive: true });
      cpSync(MODUL, join(tmp, 'scripts/jakosc/bramka-przypadki-uzycia.mjs'));
      mkdirSync(join(tmp, 'docs/jakosc/test-fizyczny'), { recursive: true });
      cpSync(join(root, 'docs/jakosc/test-fizyczny/wyjatki.json'), join(tmp, 'docs/jakosc/test-fizyczny/wyjatki.json'));
      const katalogRepo = readFileSync(join(root, 'docs/jakosc/przypadki-uzycia.md'), 'utf8');
      const wiersz = katalogRepo.split('\n').find((l) => l.startsWith('| PU-003 |'));
      expect(wiersz).toMatch(/\| B \| z testem: /); // PU-003 jest dziś klasy B z testem; gdyby zmieniło się to w katalogu, układ trzeba dostosować świadomie
      const bezTestu = wiersz!.replace(/\| B \| z testem: [^|]*\|/, '| B | do zaprogramowania: jednostkowy — migracja 1.0.0 w transakcji, test jeszcze nie istnieje |');
      expect(bezTestu).not.toBe(wiersz);
      const git = (...a: string[]) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...a], { cwd: tmp, stdio: 'ignore' });
      writeFileSync(join(tmp, 'docs/jakosc/przypadki-uzycia.md'), katalogRepo);
      git('init', '-q'); git('add', 'docs'); git('commit', '-q', '-m', 'fikstura'); git('tag', 'v1.0.0-b1171');
      const uruchom = (katalog: string) => {
        writeFileSync(join(tmp, 'docs/jakosc/przypadki-uzycia.md'), katalog);
        const r = spawnSync(process.execPath, [join(tmp, 'scripts/jakosc/bramka-przypadki-uzycia.mjs'), 'bramka'], { cwd: tmp, encoding: 'utf8', env: { ...process.env, POMIN: 'true', GH_TOKEN: '', PRZEBIEG: '' } });
        return { out: r.stdout + r.stderr, kod: r.status };
      };
      const zTestem = uruchom(katalogRepo);
      expect(zTestem.out).toMatch(/Kontrola 1: pominięta/);
      expect(zTestem.out).toMatch(/Kontrola 2: .*zielona/);
      expect(zTestem.out).toMatch(/Kontrola 3: .*zielona/);
      expect(zTestem.kod).toBe(0);
      const bez = uruchom(katalogRepo.replace(wiersz!, bezTestu));
      expect(bez.out).toMatch(/Kontrola 1: pominięta/);
      expect(bez.out).toMatch(/Kontrola 2: .*CZERWONA \(1\)/);
      expect(bez.out).toMatch(/Kontrola 2: .*PU-003: klasa B bez testu/);
      expect(bez.out).toMatch(/Kontrola 3: .*zielona/);
      expect(bez.kod).toBe(1);
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });
});

describe('przed App Review: protokół F dokładnie tego buildu (polecenie `recenzja`)', () => {
  test('wyjątek P-838 nie działa przy recenzji: 1171 bez protokołu → kod 1', () => {
    const r = spawnSync(process.execPath, [MODUL, 'recenzja', '1171'], { cwd: root, encoding: 'utf8' });
    expect({ kod: r.status, out: r.stdout + r.stderr }).toEqual({ kod: 1, out: expect.stringContaining('brak docs/jakosc/test-fizyczny/1171.md') });
  });
  test('lista do 1.0 wymaga polecenia przed „Submit for Review” (F1/F3)', () => {
    expect(readFileSync(join(root, 'docs/wydanie/lista-1-0.md'), 'utf8')).toMatch(/node scripts\/jakosc\/bramka-przypadki-uzycia\.mjs recenzja <build>/);
  });
});

// Recenzja niezależna kodu bramki (BX3, docs/jakosc/bx-recenzja.md, „Kod bramki”): P1-1…P1-5. Testy napisane przed poprawkami (czerwień: docs/jakosc/bx3-dowod-czerwony.txt).
describe('BX3 P1: bramka nie przyjmuje treści pozornej', () => {
  const tabela = (...w: string[]) => `| PU | Wynik |\n|---|---|\n${w.join('\n')}\n`;
  const kp = (tekst: string, wymagane = ['PU-001']) => b('kontrolaProtokolu', { build: 1181, wymagane, tekst, wyjatki: {} }) as string[];
  test.each([
    ['placeholder z szablonu', '| PU-001 | zrobione: <wynik> |'],
    ['pominięcie jednym znakiem', '| PU-001 | pominięte: x |'],
    ['pominięcie „n/a”', '| PU-001 | pominięte: n/a |'],
    ['pominięcie myślnikiem', '| PU-001 | pominięte: - |'],
    ['znak zerowej szerokości zamiast uzasadnienia', '| PU-001 | pominięte: \u200b |'],
  ])('P1-1: %s → czerwone', (_n, wiersz) => {
    expect(kp(tabela(wiersz)).length).toBeGreaterThan(0);
  });
  test('P1-1: wiersze w bloku kodu i w komentarzu HTML nie liczą się jako wyniki', () => {
    expect(kp('```\n| PU-001 | zrobione: tak |\n```\n')).toEqual(['PU-001: brak w protokole']);
    expect(kp('<!--\n| PU-001 | zrobione: tak |\n-->\n')).toEqual(['PU-001: brak w protokole']);
  });
  test('P1-1: ten sam PU dwa razy (ostatni wiersz wygrywał) → czerwone', () => {
    expect(kp(tabela('| PU-001 | pominięte: |', '| PU-001 | zrobione: tak |')).length).toBeGreaterThan(0);
  });
  test('P1-2: pusty zbiór klasy F (błąd parsowania katalogu) → czerwone, nie „0 PU klasy F” zielone', () => {
    expect(kp(tabela(), []).length).toBeGreaterThan(0);
  });
  test('P1-3: liczba części z e2e/czesci.json musi być całkowita ≥ 1; inaczej kontrola 1 czerwona', () => {
    for (const czesci of [0, null, undefined, 'x', 2.5]) expect((b('ocenZestawu', [], czesci) as string[]).length).toBeGreaterThan(0);
  });
});

describe('BX3 P1-5: testy workflow chronią także zadanie build i krok skryptu', () => {
  const tekst = readFileSync(join(root, '.github/workflows/testflight.yml'), 'utf8');
  const w = parse(tekst) as unknown as { jobs: Record<string, Record<string, unknown> & { steps?: { run?: string; if?: string; 'continue-on-error'?: unknown }[] }> };
  test('build i bramka nie mają if ani continue-on-error (obejście przez always() albo failure() zostawiłoby testy zielone)', () => {
    for (const z of ['build', 'bramka', 'bramka-przypadki']) {
      expect(w.jobs[z].if).toBeUndefined();
      expect(w.jobs[z]['continue-on-error']).toBeUndefined();
    }
    expect((w.jobs.build.steps ?? []).filter((s) => s['continue-on-error'] !== undefined && /xcodebuild|upload|testflight|altool/i.test(s.run ?? ''))).toEqual([]);
  });
  test('krok skryptu to dokładnie „node scripts/jakosc/bramka-przypadki-uzycia.mjs bramka” (bez „|| true”, „; true”, przekierowań)', () => {
    const kroki = (w.jobs['bramka-przypadki'].steps ?? []).filter((s) => /bramka-przypadki-uzycia/.test(s.run ?? ''));
    expect(kroki.map((s) => (s.run ?? '').trim())).toEqual(['node scripts/jakosc/bramka-przypadki-uzycia.mjs bramka']);
  });
});


// BX4 (recenzja niezależna rundy 2 kodu bramki, c4de9604): „z testem:” i klasa A nie mogą być spełnione plikiem, który nie sprawdza PU,
// ani odnośnikiem spoza E2E. Fikstury w katalogu tymczasowym: kopia drzew kodu + wiersz katalogu z podmienioną klasą i Pokryciem.
describe('BX4 P1 (recenzja runda 2): „z testem:”, klasa A i „oczekujący” nie są spełnialne pozorem', () => {
  const fs = jest.requireActual<typeof import('node:fs')>('node:fs');
  const os = jest.requireActual<typeof import('node:os')>('node:os');
  function fikstura(wiersz: { id: string; klasa: 'A' | 'B'; pokrycie: string }, pliki: Record<string, string>) {
    const tmp = fs.mkdtempSync(join(os.tmpdir(), 'bramka-bx4-'));
    for (const d of ['app', 'src/ekrany', 'src/przypadki-uzycia', 'e2e/scenariusze']) fs.cpSync(join(root, d), join(tmp, d), { recursive: true });
    fs.mkdirSync(join(tmp, 'docs/jakosc'), { recursive: true });
    const katalog = fs.readFileSync(join(root, 'docs/jakosc/przypadki-uzycia.md'), 'utf8').split('\n').map((l) => {
      if (!l.startsWith(`| ${wiersz.id} |`)) return l;
      const k = l.split('|');
      k[7] = ` ${wiersz.klasa} `; k[8] = ` ${wiersz.pokrycie} `;
      return k.join('|');
    }).join('\n');
    fs.writeFileSync(join(tmp, 'docs/jakosc/przypadki-uzycia.md'), katalog);
    for (const [p, tresc] of Object.entries(pliki)) { fs.mkdirSync(join(tmp, p, '..'), { recursive: true }); fs.writeFileSync(join(tmp, p), tresc); }
    return (b('kontrolaKatalogu', tmp, { wymagajTestowB: true }) as string[]).filter((e) => e.startsWith(`${wiersz.id}:`));
  }
  const bTest = (plik: string, tresc: string) => fikstura({ id: 'PU-003', klasa: 'B', pokrycie: `z testem: ${plik}:2` }, { [plik]: tresc });
  const DOBRY = "// PU-003\ntest('PU-003: migracja zachowuje liczności', () => { expect(1).toBe(1); });\n";

  test('kontrola: prawdziwy test z PU w tytule i asercją → brak błędów PU-003', () => {
    expect(bTest('tests/zz/dobry.test.ts', DOBRY)).toEqual([]);
  });
  test.each([
    ['describe.skip', "// PU-003\ndescribe.skip('PU-003', () => { test('x', () => { expect(1).toBe(1); }); });\n"],
    ['it.todo', "// PU-003\nit.todo('PU-003 migracja');\n"],
    ['PU tylko w komentarzu, test o czymś innym (plik wymienia PU-003 bez sensu)', "// inne\ntest('coś innego', () => { expect(1).toBe(1); });\n" + '\n'.repeat(60) + '// PU-003\n'],
    ['PU-003 tylko jako podciąg PU-0030', "// PU-0030\ntest('x', () => { expect(1).toBe(1); });\n"],
  ])('P1 K2-1: „z testem:” odrzuca plik, który nie sprawdza PU — %s', (_n, tresc) => {
    expect(bTest('tests/zz/zly.test.ts', tresc).length).toBeGreaterThan(0);
  });
  test.each([
    ['plik w tests/akceptacja/ (poza npm test)', 'tests/akceptacja/zz.test.ts'],
    ['plik .mjs (poza testMatch jest)', 'tests/zz/skrypt.test.mjs'],
    ['plik bez .test. w nazwie', 'tests/zz/pomocnik.ts'],
  ])('P1 K2-1: „z testem:” odrzuca %s', (_n, plik) => {
    expect(bTest(plik, DOBRY).length).toBeGreaterThan(0);
  });

  test('P1 K3-1: klasa A z odnośnikiem tylko do tests/ (bez scenariusza E2E) → błąd; A to „przechodzi przez interfejs na urządzeniu”', () => {
    const bledy = fikstura({ id: 'PU-017', klasa: 'A', pokrycie: 'tests/zz/a.test.ts:2' }, { 'tests/zz/a.test.ts': DOBRY.replace('PU-003', 'PU-017').replace('PU-003', 'PU-017') });
    expect(bledy.some((e) => /klasa A wymaga scenariusza E2E/.test(e))).toBe(true);
  });

  test('P2 K2-2 (część tania): B „oczekujący” wskazujący linię, która nie jest asercją (np. nagłówek YAML) → błąd', () => {
    const bledy = fikstura({ id: 'PU-198', klasa: 'B', pokrycie: 'oczekujący: e2e/scenariusze/71-pu-198-historia-dzien-projekt-wstecz.yaml:7' }, {});
    expect(bledy.some((e) => /nie jest asercją/.test(e))).toBe(true);
  });

  // BX6 K3-2 (recenzja BX4): klasa A była związana z dowolną asercją dowolnego zielonego scenariusza; teraz co najmniej jeden scenariusz E2E z Pokrycia niesie tag `PU-NNN` tego PU.
  const SCEN_005 = 'e2e/scenariusze/02-br-lic-001-s1-pierwsze-uruchomienie.yaml';
  const bezTagu = (id: string) => fs.readFileSync(join(root, SCEN_005), 'utf8').replace(new RegExp(`\\n  - ${id}\\n`), '\n');
  const zTagiem = (id: string) => bezTagu('PU-005').replace(/(\ntags:\n(?:[ \t]+- .*\n)*)/, `$1  - ${id}\n`);
  // linia asercji liczona z treści fikstury (wstawiony tag przesuwa linie o 1)
  const pokrycieA = (tresc: string) => `${SCEN_005}:${tresc.split('\n').findIndex((l, n) => n > 6 && /^- assertVisible/.test(l)) + 1}`;
  test('BX6 K3-2: klasa A, scenariusz z Pokrycia bez tagu PU-NNN → błąd „bez tagu PU-005”', () => {
    const t = bezTagu('PU-005');
    const bledy = fikstura({ id: 'PU-005', klasa: 'A', pokrycie: pokrycieA(t) }, { [SCEN_005]: t });
    expect(bledy.some((e) => /bez tagu PU-005/.test(e))).toBe(true);
  });
  test('BX6 K3-2: ten sam scenariusz z tagiem PU-005 → brak błędów tego PU', () => {
    const t = zTagiem('PU-005');
    expect(fikstura({ id: 'PU-005', klasa: 'A', pokrycie: pokrycieA(t) }, { [SCEN_005]: t })).toEqual([]);
  });
  test('BX6 K3-2: tag cudzego PU (PU-0050 jako podciąg) nie zalicza PU-005', () => {
    const t = zTagiem('PU-0050');
    const bledy = fikstura({ id: 'PU-005', klasa: 'A', pokrycie: pokrycieA(t) }, { [SCEN_005]: t });
    expect(bledy.some((e) => /bez tagu PU-005/.test(e))).toBe(true);
  });
});

// BX4: poprawki P2/P3 recenzji (BX3 P2-12, P2-14; runda 2 K1-1, K1-2) — czerwone przed kodem, patrz docs/jakosc/bx4-dowod-czerwony.txt.
describe('BX4 P2/P3: numeracja PU powyżej 999, stronicowanie zadań przebiegu, SHA zadań', () => {
  const wiersz = (id: string) => `| ${id} | Chcę coś zrobić. | Krok pierwszy i drugi. | Wynik jest widoczny. | — | licznik | F | F: TestFlight — instalacja z TestFlight na urządzeniu właściciela. |`;
  test('P2-12: PU-1000 jest widoczny dla parsera katalogu (id nie tylko trzycyfrowe)', () => {
    const k = b('czytajKatalog', ['## Licznik', '', '| PU | Cel użytkownika | Kroki | Oczekiwany wynik | Instrukcja | Ekrany | Klasa | Pokrycie |', wiersz('PU-999'), wiersz('PU-1000')].join('\n')) as { pu: { id: string }[] };
    expect(k.pu.map((p) => p.id)).toEqual(['PU-999', 'PU-1000']);
  });
  test('K1-2 (P2-14): przebieg ma więcej zadań, niż zwróciły strony API (total_count > zebrane) → błąd, nie cicha niepełna lista', () => {
    expect(b('kompletnoscZadan', 120, 100)).toEqual([expect.stringMatching(/120.*100/)]);
    expect(b('kompletnoscZadan', 15, 15)).toEqual([]);
  });
  test('K1-1: zadanie z innego SHA niż budowany → błąd; zgodny SHA albo brak SHA do porównania → bez błędu', () => {
    const j = (sha: string) => [{ name: 'e2e (część 1, iphone)', conclusion: 'success', head_sha: sha, steps: [{ name: 'Scenariusze', conclusion: 'success' }] }];
    expect(b('ocenZestawu', j('aaa'), 1, 'bbb')).toEqual([expect.stringMatching(/SHA/)]);
    expect(b('ocenZestawu', j('bbb'), 1, 'bbb')).toEqual([]);
    expect(b('ocenZestawu', j('aaa'), 1)).toEqual([]);
  });
});

// BX-012 (KO-078; recenzja K3-2 FX): `tagiScenariusza` zasila kontrole `oczekujacy`, `ipad` i K3-2. Zwracał [] przy komentarzu w bloku `tags:`, przy CRLF, przy
// zapisie `tags: [a, b]` i przy liście bez wcięcia — scenariusz `oczekujacy` przechodził wtedy jako klasa A. Czerwone przed poprawką; tylko zaostrzenie (ostatni test).
describe('BX-012: tagiScenariusza — odporność na komentarz, CRLF, zapis w linii i listę bez wcięcia', () => {
  const tagi = (t: string) => b('tagiScenariusza', t) as string[];
  const plik = (tagiBlok: string, po = '- launchApp\n') => `appId: x\n${tagiBlok}\n---\n${po}`;
  test('podstawa: lista z wcięciem, komentarz po tagu i cudzysłowy jak dotąd', () => {
    expect(tagi(plik('tags:\n  - oczekujacy\n  - "PU-005" # uwaga\n  - \'ipad\''))).toEqual(['oczekujacy', 'PU-005', 'ipad']);
  });
  test('komentarz w bloku `tags:` (przed tagiem i między tagami) nie ucina listy', () => {
    expect(tagi(plik('tags:\n  # w przygotowaniu\n  - oczekujacy\n  # - PU-005\n  - ipad'))).toEqual(['oczekujacy', 'ipad']);
  });
  test('CRLF: te same tagi co przy LF', () => {
    expect(tagi(plik('tags:\n  - oczekujacy\n  - PU-005').replace(/\n/g, '\r\n'))).toEqual(['oczekujacy', 'PU-005']);
  });
  test('zapis w linii `tags: [a, "b"]` (także z komentarzem na końcu)', () => {
    expect(tagi(plik('tags: [oczekujacy, "PU-005", ipad] # uwaga'))).toEqual(['oczekujacy', 'PU-005', 'ipad']);
  });
  test('lista bez wcięcia pod `tags:` i pusta linia w bloku', () => {
    expect(tagi(plik('tags:\n- oczekujacy\n\n- PU-005'))).toEqual(['oczekujacy', 'PU-005']);
  });
  test('tag w komentarzu albo po `---` nie jest tagiem; kolejny klucz kończy blok', () => {
    expect(tagi(plik('tags:\n  - ipad\nenv:\n  - PU-005', 'tags:\n  - PU-006\n'))).toEqual(['ipad']);
    expect(tagi('# tags:\n#   - PU-005\nappId: x\n---\n- launchApp\n')).toEqual([]);
  });
  test('tylko zaostrzenie: dla każdego scenariusza z repo nowy wynik zawiera wszystko, co zwracała poprzednia wersja parsera', () => {
    const stary = (t: string) => { const blok = /^tags:\n((?:[ \t]+- .*\n?)*)/m.exec(t.split(/^---\s*$/m)[0]!); return blok ? blok[1]!.split('\n').map((l) => l.replace(/^[ \t]+- /, '').replace(/\s+#.*$/, '').trim().replace(/^["']|["']$/g, '')).filter(Boolean) : []; };
    const dir = join(root, 'e2e/scenariusze');
    const pliki = (readdirSync(dir) as string[]).filter((f) => f.endsWith('.yaml'));
    expect(pliki.length).toBeGreaterThan(80);
    for (const f of pliki) {
      const t = readFileSync(join(dir, f), 'utf8');
      const nowe = tagi(t); // jedno wywołanie na plik (osobny proces Node)
      expect({ f, brakuje: stary(t).filter((x) => !nowe.includes(x)) }).toEqual({ f, brakuje: [] });
    }
  }, 120000);
});

// BX-013 (KO-079; recenzja niezależna FX, KO-078 „tylko zaostrzenie” złamane): zapis w linii `tags: [..]` czytał zachłannie komentarz (`\[(.*)\]`)
// i dzielił po przecinkach także w cudzysłowie — tag z komentarza albo z środka napisu zaliczał PU w K3-2, a poprzedni parser dawał [].
describe('BX-013: tagiScenariusza — lista w linii kończy się na pierwszym `]` poza cudzysłowem, tag w komentarzu nie zalicza', () => {
  const tagi = (t: string) => b('tagiScenariusza', t) as string[];
  const plik = (tagiBlok: string) => `appId: x\n${tagiBlok}\n---\n- launchApp\n`;
  test('komentarz po liście z własnymi nawiasami: `tags: [smoke] # dawniej [x, PU-005]` → tylko smoke', () => {
    expect(tagi(plik('tags: [smoke] # dawniej [x, PU-005]'))).toEqual(['smoke']);
  });
  test('przecinek w cudzysłowie nie dzieli elementu: `tags: ["a, PU-005"]` jest jednym tagiem, nie zalicza PU-005', () => {
    expect(tagi(plik('tags: ["a, PU-005"]'))).toEqual(['a, PU-005']);
    expect(tagi(plik('tags: [\'a, PU-005\', ipad]'))).toEqual(['a, PU-005', 'ipad']);
  });
  test('`]` i `#` w cudzysłowie nie kończą listy ani nie zaczynają komentarza', () => {
    expect(tagi(plik('tags: ["a]b", "c # d", PU-005]'))).toEqual(['a]b', 'c # d', 'PU-005']);
  });
  test('niedomknięta lista albo coś innego niż komentarz po `]` nie daje tagów', () => {
    expect(tagi(plik('tags: [smoke, PU-005'))).toEqual([]);
    expect(tagi(plik('tags: [smoke] PU-005'))).toEqual([]);
  });
});

// CI-02 (P-906, KO-094; słowa właściciela 16.11.2026 ok. 07:00 UTC „Zgodnie z rekomendacja” = Pytanie 2 wariant A): „z testem:” przyjmuje też test Swift
// pakietu modules/oczko-reguly (Tests/**/*.swift:linia), bo pakiet biegnie na ścieżce buildu (`swift test` w zadaniu build testflight.yml; jak Trening
// testflight.yml w. 99). Warunki: plik w modules/oczko-reguly/Tests/ (bez `..` i dowiązań poza pakiet), klasa XCTestCase, bez XCTSkip i `#if false`,
// w promieniu 40 linii od wskazanej linii `func test…()` uruchamiany przez XCTest i PU-NNN jako cały wyraz. Żadnego innego rozluźnienia.
describe('CI-02 (P-906): „z testem:” przyjmuje test Swift pakietu modules/oczko-reguly, nic poza tym', () => {
  const fs = jest.requireActual<typeof import('node:fs')>('node:fs');
  const os = jest.requireActual<typeof import('node:os')>('node:os');
  function fikstura(pokrycie: string, pliki: Record<string, string>, klasa: 'A' | 'B' = 'B', poPlikach?: (tmp: string) => void) {
    const tmp = fs.mkdtempSync(join(os.tmpdir(), 'bramka-ci02-'));
    for (const d of ['app', 'src/ekrany', 'src/przypadki-uzycia', 'e2e/scenariusze', 'modules/oczko-reguly']) fs.cpSync(join(root, d), join(tmp, d), { recursive: true });
    fs.mkdirSync(join(tmp, 'docs/jakosc'), { recursive: true });
    const katalog = fs.readFileSync(join(root, 'docs/jakosc/przypadki-uzycia.md'), 'utf8').split('\n').map((l) => {
      if (!l.startsWith('| PU-333 |')) return l;
      const k = l.split('|');
      k[7] = ` ${klasa} `; k[8] = ` ${pokrycie} `;
      return k.join('|');
    }).join('\n');
    fs.writeFileSync(join(tmp, 'docs/jakosc/przypadki-uzycia.md'), katalog);
    for (const [p, tresc] of Object.entries(pliki)) { fs.mkdirSync(join(tmp, p, '..'), { recursive: true }); fs.writeFileSync(join(tmp, p), tresc); }
    poPlikach?.(tmp);
    const wynik = (b('kontrolaKatalogu', tmp, { wymagajTestowB: true }) as string[]).filter((e) => e.startsWith('PU-333:'));
    fs.rmSync(tmp, { recursive: true, force: true });
    return wynik;
  }
  const PLIK = 'modules/oczko-reguly/Tests/OczkoRegulyTests/ZzCi02Tests.swift';
  // linia 5 = `func test…`; PU-333 w komentarzu nad funkcją (linia 4)
  const swift = (cialo = '    XCTAssertEqual(1 + 1, 2)', przed = '', nazwa = 'func testPU333Zz() throws') =>
    `import XCTest\n\nfinal class ZzCi02Tests: XCTestCase {\n  /// PU-333: błąd zapisu — stan bez zmian\n  ${nazwa} {\n${cialo}\n  }\n${przed}}\n`;
  const zTestem = (plik: string, linia: number) => `z testem: ${plik}:${linia}`;

  test('przyjmuje poprawny odnośnik do testu Swift pakietu (func test… z PU-333 w promieniu 40 linii, bez XCTSkip)', () => {
    expect(fikstura(zTestem(PLIK, 5), { [PLIK]: swift() })).toEqual([]);
  });
  test('odnośnik z prawdziwego katalogu: PU-333 → ZegarekSkrzynkaTests (P-906) przechodzi kontrolę 2 bez błędów tego PU', () => {
    const wiersz = readFileSync(join(root, 'docs/jakosc/przypadki-uzycia.md'), 'utf8').split('\n').find((l) => l.startsWith('| PU-333 |')) ?? '';
    const pokrycie = wiersz.split('|')[8].trim();
    expect(pokrycie).toMatch(/^z testem: modules\/oczko-reguly\/Tests\/OczkoRegulyTests\/ZegarekSkrzynkaTests\.swift:\d+/);
    expect(fikstura(pokrycie, {})).toEqual([]);
  });
  test.each([
    ['XCTSkip w pliku', swift('    throw XCTSkip("później")')],
    ['XCTSkipIf w pliku', swift('    try XCTSkipIf(true)')],
    ['test wyłączony z kompilacji (#if false, numery linii bez zmian)', `${swift().replace('import XCTest\n\n', 'import XCTest\n#if false\n')}#endif\n`],
    ['klasa nie dziedziczy po XCTestCase', swift().replace(': XCTestCase', '')],
    ['brak PU-333 w promieniu 40 linii (wzmianka 60 linii dalej)', swift('    XCTAssertEqual(1 + 1, 2)', `${'\n'.repeat(60)}  // PU-333\n`).replace('/// PU-333: błąd', '/// błąd')],
    ['PU-333 tylko jako podciąg PU-3330', swift().replace('PU-333:', 'PU-3330:')],
    ['brak func test… w promieniu 40 linii (funkcja pomocnicza)', swift(undefined, undefined, 'func pomocnikPU333() throws')],
    ['func test… z argumentem (XCTest go nie uruchamia)', swift(undefined, undefined, 'func testPU333(_ x: Int) throws')],
    ['private func test… (XCTest go nie widzi)', swift(undefined, undefined, 'private func testPU333Zz() throws')],
  ])('odrzuca: %s', (_n, tresc) => {
    expect(fikstura(zTestem(PLIK, 5), { [PLIK]: tresc }).length).toBeGreaterThan(0);
  });
  test.each([
    ['źródło pakietu (Sources/, nie Tests/)', 'modules/oczko-reguly/Sources/OczkoDziennik/ZzCi02Tests.swift'],
    ['inny pakiet (eksperymenty W1–W3, tylko informacyjne)', 'modules/oczko-wzor/TestyOknaMaszyn/Testy/ZzCi02Tests.swift'],
    ['cel aplikacji zegarka', 'targets/watch/ZzCi02Tests.swift'],
    ['ścieżka z „..” wychodząca z Tests/', 'modules/oczko-reguly/Tests/../Sources/OczkoDziennik/ZzCi02Tests.swift'],
  ])('odrzuca plik spoza katalogu testów pakietu: %s', (_n, plik) => {
    const naDysku = plik.replace('Tests/../', '');
    expect(fikstura(zTestem(plik, 5), { [naDysku]: swift() }).length).toBeGreaterThan(0);
  });
  test('poprawny odnośnik pakietu nie „przemyca” drugiego odnośnika Swift spoza pakietu (każdy odnośnik sprawdzany osobno)', () => {
    const obcy = 'modules/oczko-reguly/Sources/OczkoDziennik/ZzCi02Tests.swift';
    const bledy = fikstura(`z testem: ${PLIK}:5; ${obcy}:5`, { [PLIK]: swift(), [obcy]: swift() });
    expect(bledy.some((e) => e.includes(obcy) && /nie jest plikiem testów pakietu|dowiązaniem/.test(e))).toBe(true);
  });
  test('odrzuca plik w Tests/ będący dowiązaniem do źródła poza Tests/ (realpath)', () => {
    const cel = 'modules/oczko-reguly/Sources/OczkoDziennik/ZzCi02Tests.swift';
    const bledy = fikstura(zTestem(PLIK, 5), { [cel]: swift() }, 'B', (tmp) => fs.symlinkSync(join(tmp, cel), join(tmp, PLIK)));
    expect(bledy.some((e) => /dowiązaniem/.test(e))).toBe(true);
  });
  test('odrzuca nieistniejącą linię i nieistniejący plik', () => {
    expect(fikstura(zTestem(PLIK, 999), { [PLIK]: swift() }).some((e) => /nie istnieje/.test(e))).toBe(true);
    expect(fikstura(zTestem('modules/oczko-reguly/Tests/OczkoRegulyTests/BrakTakiego.swift', 5), {}).some((e) => /nie istnieje/.test(e))).toBe(true);
  });
  test('sam odnośnik Swift spoza pakietu nie zalicza „z testem:” (wymagany test w tests/ albo w pakiecie)', () => {
    expect(fikstura(zTestem('targets/watch/ZzCi02Tests.swift', 5), { 'targets/watch/ZzCi02Tests.swift': swift() }).some((e) => /wymaga co najmniej jednego odnośnika/.test(e))).toBe(true);
  });
  test('warunek P-906: zadanie build w testflight.yml (needs bramka-przypadki) uruchamia `swift test` pakietu przed archiwizacją', () => {
    const wf = parse(readFileSync(join(root, '.github/workflows/testflight.yml'), 'utf8')) as { jobs: Record<string, { needs?: string[]; steps: { name?: string; run?: string; if?: string; 'continue-on-error'?: unknown }[] }> };
    const build = wf.jobs.build;
    expect(build.needs).toContain('bramka-przypadki');
    const kroki = build.steps;
    const swiftTest = kroki.findIndex((k) => /^\s*cd modules\/oczko-reguly && swift test\s*$/.test(k.run ?? ''));
    const archiwum = kroki.findIndex((k) => /xcodebuild[\s\S]*archive/.test(k.run ?? ''));
    expect(swiftTest).toBeGreaterThanOrEqual(0);
    expect(kroki[swiftTest].if).toBeUndefined();
    expect(kroki[swiftTest]['continue-on-error']).toBeUndefined();
    expect(archiwum).toBeGreaterThan(swiftTest);
  });
});
