// Wzorzec bazy schematu 2 (1.0.2): tests/bazy/v2.db + v2.db-wal + v2.db-shm (TQ2, P-1204; ADR-0039 „Potwierdzenie”: migracja 0003 na kopii każdej wydanej wersji schematu).
// Źródło: kopia wzorca v1 (tests/bazy/v1.db z -wal/-shm, R-075) + migracja 2 z src/dane/migracje/sql.ts (ta sama treść, którą wykonuje runner aplikacji: 0002.sql)
// w jednej transakcji z user_version, jak runner. Dane 1.0.2 (wymyślone, bez danych osobowych; identyfikatory i czasy stałe): licznik „Oczka” z krokiem 2 i stuknięciem „+2”
// (dwa zdarzenia `plus` o tym samym czasie, łańcuch rodziców — ADR-0036) oraz licznik „Rzędy” z krokiem 1. Część ostatnich zapisów tylko w -wal (migawka kopii urządzenia).
// Uruchamiać tylko przed wydaniem 1.0.2 w App Store (po wydaniu wzorzec jest zamrożony; zmiana schematu = migracja 0003 i wzorzec v3.db).
// Test: tests/dane/wzorzec-v2.test.ts; migracja z kopii: tests/akceptacja/dane/zm30-migracja-0003.test.ts (TQ2, przed kodem).
// Użycie: node --experimental-strip-types --no-warnings scripts/dane/generuj-wzorzec-v2.mjs [katalog-docelowy (domyślnie tests/bazy)]
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const KORZEN = join(import.meta.dirname, '../..');
const cel = resolve(process.argv[2] ?? join(KORZEN, 'tests/bazy'));
const ZRODLO = join(KORZEN, 'tests/bazy');
const PLIKI = ['v2.db', 'v2.db-wal', 'v2.db-shm'];
const { MIGRACJE } = await import(pathToFileURL(join(KORZEN, 'src/dane/migracje/sql.ts')).href);
const MIGRACJA_2 = MIGRACJE.find((m) => m.wersja === 2);
if (!MIGRACJA_2) throw new Error('brak migracji 2 w src/dane/migracje/sql.ts');

const TERAZ = Date.UTC(2026, 10, 28, 12); // chwila „wydania” wzorca 1.0.2
const MIN = 60_000, DOBA = 86_400_000;
const id = (p, n) => `${p}-0000-4000-8000-${String(n).padStart(12, '0')}`; // jak v1: UUID-podobne, stałe
const dzienWaw = (ms) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Warsaw', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ms));
const C = (n) => id('22222222', n), L = (n) => id('33333333', n), Z = (n) => id('44444444', n), P = (n) => id('11111111', n);

const tmp = mkdtempSync(join(tmpdir(), 'oczko-wzorzec-v2-'));
const plik = join(tmp, 'v2.db');
for (const [z, d] of [['v1.db', 'v2.db'], ['v1.db-wal', 'v2.db-wal'], ['v1.db-shm', 'v2.db-shm']]) if (existsSync(join(ZRODLO, z))) copyFileSync(join(ZRODLO, z), join(tmp, d));
const db = new DatabaseSync(plik);
const w = (sql, ...p) => db.prepare(sql).run(...p);
try {
  if (db.prepare('PRAGMA user_version').get().user_version !== 1) throw new Error('wzorzec v1 nie ma user_version 1');
  db.exec('PRAGMA journal_mode = WAL');
  db.exec('PRAGMA foreign_keys = ON');
  // --- migracja 2 jak runner (src/dane/migracje/migruj.ts): BEGIN, treść migracji, user_version w tej samej transakcji, COMMIT
  db.exec('BEGIN IMMEDIATE');
  db.exec(MIGRACJA_2.sql);
  db.exec('PRAGMA user_version = 2');
  db.exec('COMMIT');

  const licznik = (n, c, o) => w(
    'INSERT INTO licznik (id, czesc_id, nazwa, rodzaj, znaczenie, dlugosc_powtorzenia, zablokowany, wartosc, glowa, konflikt, kolejnosc, krok, zmieniono_ms) VALUES (?, ?, ?, ?, ?, NULL, 0, ?, ?, 0, ?, ?, ?)',
    L(n), C(c), o.nazwa, o.rodzaj, o.znaczenie, o.wartosc, o.glowa, o.kolejnosc, o.krok, TERAZ - DOBA);
  const zdarzenie = (n, l, rodzaj, po, o = {}) => w(
    'INSERT INTO zdarzenie (id, licznik_id, rodzaj, wartosc, wartosc_po, rodzice, cofa, zrodlo, urzadzenie, urzadzenie_rodzaj, czas_ms, strefa, dzien) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    Z(n), L(l), rodzaj, o.wartosc ?? null, po, JSON.stringify(o.rodzice ?? []), '[]', o.zrodlo ?? 'aplikacja', 'urz-a', 'iphone', o.t, 'Europe/Warsaw', dzienWaw(o.t));

  // --- część A: dane 1.0.2 (w pliku głównym po checkpoincie)
  db.exec('BEGIN IMMEDIATE');
  const t1 = TERAZ - 2 * 60 * MIN;
  // licznik 10: „Oczka”, krok 2 (ZM-24); wpisanie 44, potem jedno stuknięcie „+2” = dwa `plus` w tej samej ms, łańcuch rodziców
  licznik(10, 1, { nazwa: 'Oczka 1.0.2', rodzaj: 'oczka', znaczenie: 'skonczone', wartosc: 46, glowa: Z(102), kolejnosc: 3, krok: 2 });
  zdarzenie(100, 10, 'wpisanie', 44, { wartosc: 44, t: t1 });
  zdarzenie(101, 10, 'plus', 45, { rodzice: [Z(100)], t: t1 + MIN });
  zdarzenie(102, 10, 'plus', 46, { rodzice: [Z(101)], t: t1 + MIN });
  // licznik 11: „Rzędy”, krok 1, w trakcie (ZM-21: nowy licznik 1.0.2 startuje w „Rząd, nad którym pracuję”)
  licznik(11, 1, { nazwa: 'Rzędy 1.0.2', rodzaj: 'rzedy', znaczenie: 'w_trakcie', wartosc: 1, glowa: Z(110), kolejnosc: 4, krok: 1 });
  zdarzenie(110, 11, 'plus', 1, { t: t1 + 2 * MIN });
  db.exec('COMMIT');
  db.exec('PRAGMA wal_checkpoint(TRUNCATE)');

  // --- część B: ostatnie zapisy tylko w -wal (R-075): drugie „+2” na liczniku oczek z ekranu blokady
  db.exec('PRAGMA wal_autocheckpoint = 0');
  db.exec('BEGIN IMMEDIATE');
  zdarzenie(103, 10, 'plus', 47, { rodzice: [Z(102)], t: TERAZ - MIN, zrodlo: 'ekran_blokady' });
  zdarzenie(104, 10, 'plus', 48, { rodzice: [Z(103)], t: TERAZ - MIN, zrodlo: 'ekran_blokady' });
  w('UPDATE licznik SET wartosc = 48, glowa = ? WHERE id = ?', Z(104), L(10));
  w('UPDATE projekt SET ostatnia_praca_ms = ? WHERE id = ?', TERAZ - MIN, P(1));
  db.exec('COMMIT');

  const kontrola = db.prepare('PRAGMA integrity_check').all();
  const fk = db.prepare('PRAGMA foreign_key_check').all();
  if (kontrola.length !== 1 || kontrola[0].integrity_check !== 'ok' || fk.length !== 0) throw new Error(`wzorzec niespójny: ${JSON.stringify({ kontrola, fk })}`);
  if (!existsSync(plik + '-wal')) throw new Error('brak -wal po części B');

  // --- kopia trzech plików przy otwartym połączeniu (jak migawka kopii urządzenia)
  mkdirSync(cel, { recursive: true });
  for (const n of PLIKI) rmSync(join(cel, n), { force: true });
  for (const n of PLIKI) copyFileSync(join(tmp, n), join(cel, n));
} finally {
  db.close();
  rmSync(tmp, { recursive: true, force: true });
}
console.log(`[generuj-wzorzec-v2] ${PLIKI.map((n) => join(cel, n)).join(', ')}`);
