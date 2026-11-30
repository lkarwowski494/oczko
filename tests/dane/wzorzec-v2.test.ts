// Wzorzec bazy schematu 2 = 1.0.2 (`tests/bazy/v2.db` + `-wal` + `-shm`; TQ2, P-1204; ADR-0039 „Potwierdzenie”). Strażnik wzorca (zielony od razu):
// powtarzalny (skrypt w repo), schemat = migracje 1 i 2 runnera aplikacji, dane 1.0.2 (licznik „Oczka” z krokiem 2 i „+2”, licznik „Rzędy”), ostatnie zapisy tylko w `-wal`.
// Migrację 0003 z kopii sprawdza tests/akceptacja/dane/zm30-migracja-0003.test.ts (przed kodem, DS-02). Wzorca nie otwieramy w miejscu: zawsze kopia trzech plików.
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { utworzPortNode } from '../../src/dane/baza/adapter-node';
import { instrukcjeSql } from '../../src/dane/baza/parametry';
import { MIGRACJE } from '../../src/dane/migracje/sql';
import { KORZEN } from './pomocnicze/dane-wejsciowe';
import { katalogTymczasowy } from './pomocnicze/srodowisko';

const WZORZEC = join(KORZEN, 'tests/bazy');
const GENERATOR = join(KORZEN, 'scripts/dane/generuj-wzorzec-v2.mjs');

function kopia(katalog: string, plik = 'v2.db', bezWal = false): string {
  const cel = join(katalogTymczasowy('oczko-v2-'), plik);
  for (const s of bezWal ? [''] : ['', '-wal', '-shm']) if (existsSync(join(katalog, plik + s))) copyFileSync(join(katalog, plik + s), cel + s);
  return cel;
}
function zapytaj<T = Record<string, unknown>>(sciezka: string, sql: string): T[] {
  const db = new DatabaseSync(sciezka, { readOnly: true });
  try { return db.prepare(sql).all() as T[]; } finally { db.close(); }
}
const tabele = (s: string) => zapytaj<{ name: string }>(s, "SELECT name FROM sqlite_schema WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name").map((r) => r.name);
const schemat = (s: string) => JSON.stringify(zapytaj(s, "SELECT type, name, tbl_name, sql FROM sqlite_schema WHERE name NOT LIKE 'sqlite_%' ORDER BY type, name"));
const zrzut = (s: string) => JSON.stringify({
  schemat: schemat(s), wersja: zapytaj(s, 'PRAGMA user_version'),
  dane: tabele(s).map((t) => [t, zapytaj(s, `SELECT * FROM ${t}`).map((r) => JSON.stringify(r, (_k, v: unknown) => (v instanceof Uint8Array ? Buffer.from(v).toString('hex') : v))).sort()]),
});
type L = { nazwa: string; rodzaj: string; krok: number; wartosc: number; znaczenie: string };
const LICZNIKI_102 = "SELECT nazwa, rodzaj, krok, wartosc, znaczenie FROM licznik WHERE nazwa IN ('Oczka 1.0.2', 'Rzędy 1.0.2') ORDER BY nazwa";

describe('wzorzec tests/bazy/v2.db (schemat 1.0.2; TQ2 P-1204, ADR-0039)', () => {
  const wzorzec = kopia(WZORZEC);

  test('ZM-30 powtarzalny: generator daje tę samą treść (schemat, wersja, wiersze) co plik w repo', () => {
    const k = katalogTymczasowy('oczko-v2-gen-');
    execFileSync(process.execPath, ['--experimental-strip-types', '--no-warnings', GENERATOR, k], { stdio: 'pipe' });
    expect(zrzut(kopia(k))).toBe(zrzut(wzorzec));
  });

  test('ZM-30 schemat = migracje 1 i 2 runnera aplikacji (user_version 2, kolumna krok)', async () => {
    const k = join(katalogTymczasowy('oczko-v2-runner-'), 'oczko.db');
    const baza = utworzPortNode(k);
    for (const w of [1, 2]) {
      const m = MIGRACJE.find((x) => x.wersja === w);
      if (!m) throw new Error(`brak migracji ${w}`);
      for (const s of instrukcjeSql(m.sql)) await baza.run(s);
    }
    await baza.run('PRAGMA user_version = 2');
    baza.zamknij();
    expect(schemat(wzorzec)).toBe(schemat(k));
    expect(zapytaj(wzorzec, 'PRAGMA user_version')).toEqual([{ user_version: 2 }]);
  });

  test('ZM-30 dane 1.0.2: licznik „Oczka” z krokiem 2 po dwóch „+2” (48) i licznik „Rzędy” z krokiem 1; wiersze v1 zostają', () => {
    expect(zapytaj<L>(wzorzec, LICZNIKI_102)).toEqual([
      { nazwa: 'Oczka 1.0.2', rodzaj: 'oczka', krok: 2, wartosc: 48, znaczenie: 'skonczone' },
      { nazwa: 'Rzędy 1.0.2', rodzaj: 'rzedy', krok: 1, wartosc: 1, znaczenie: 'w_trakcie' },
    ]);
    // „+2” = dwa `plus` w tej samej ms, drugi z rodzicem pierwszego (ADR-0036)
    const plus = zapytaj<{ czas_ms: number; rodzice: string; id: string }>(wzorzec, "SELECT z.id, z.czas_ms, z.rodzice FROM zdarzenie z JOIN licznik l ON l.id = z.licznik_id WHERE l.nazwa = 'Oczka 1.0.2' AND z.rodzaj = 'plus' ORDER BY z.wartosc_po");
    expect(plus).toHaveLength(4);
    expect(plus[1].czas_ms).toBe(plus[0].czas_ms);
    expect(JSON.parse(plus[1].rodzice)).toEqual([plus[0].id]);
    const v1 = kopia(WZORZEC, 'v1.db');
    for (const t of tabele(v1)) if (!['licznik', 'zdarzenie', 'zmiana_icloud', 'synchronizacja', 'projekt'].includes(t)) expect({ t, n: zapytaj(wzorzec, `SELECT count(*) AS n FROM ${t}`) }).toEqual({ t, n: zapytaj(v1, `SELECT count(*) AS n FROM ${t}`) });
    expect(zapytaj(wzorzec, 'SELECT count(*) AS n FROM licznik')).toEqual([{ n: (zapytaj<{ n: number }>(v1, 'SELECT count(*) AS n FROM licznik')[0].n) + 2 }]);
  });

  test('ZM-30 ostatnie „+2” leży tylko w -wal (migawka urządzenia, R-075): bez -wal licznik oczek ma 46', () => {
    expect(statSync(join(WZORZEC, 'v2.db-wal')).size).toBeGreaterThan(0);
    expect(zapytaj<{ wartosc: number }>(kopia(WZORZEC, 'v2.db', true), "SELECT wartosc FROM licznik WHERE nazwa = 'Oczka 1.0.2'")).toEqual([{ wartosc: 46 }]);
    expect(zapytaj<{ wartosc: number }>(wzorzec, "SELECT wartosc FROM licznik WHERE nazwa = 'Oczka 1.0.2'")).toEqual([{ wartosc: 48 }]);
  });

  test('ZM-30 spójność: integrity_check ok, foreign_key_check pusty', () => {
    expect(zapytaj(wzorzec, 'PRAGMA integrity_check')).toEqual([{ integrity_check: 'ok' }]);
    expect(zapytaj(wzorzec, 'PRAGMA foreign_key_check')).toEqual([]);
  });
});
