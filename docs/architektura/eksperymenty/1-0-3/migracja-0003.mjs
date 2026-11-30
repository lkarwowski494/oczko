// AR2 (rola 05 fix, KO-265, ZM-30, U8-A): próba migracji 0003 (licznik.cel_oczek, lokalna) na kopii tests/bazy/v1.db po 0002 (= schemat 1.0.2).
// Użycie (z korzenia repo): node docs/architektura/eksperymenty/1-0-3/migracja-0003.mjs → kod 0 = wszystkie sprawdzenia zgodne.
// Nie jest kodem aplikacji: migrację 0003 pisze 08 (src/dane/migracje/0003.sql), test na kopii — 07 (ARCH-09).
import { DatabaseSync } from 'node:sqlite';
import { copyFileSync, existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const SQL_0002 = readFileSync('src/dane/migracje/0002.sql', 'utf8');
export const SQL_0003 = 'ALTER TABLE licznik ADD COLUMN cel_oczek INTEGER CHECK (cel_oczek IS NULL OR cel_oczek >= 1);';
const MUTANT_KRZYZOWY = "ALTER TABLE licznik ADD COLUMN cel_oczek INTEGER CHECK (cel_oczek IS NULL OR (cel_oczek >= 1 AND rodzaj = 'oczka'));";

const wyniki = [];
const ok = (nazwa, warunek, szczegol = '') => { wyniki.push({ nazwa, ok: !!warunek }); console.log(`${warunek ? 'OK  ' : 'BŁĄD'} ${nazwa}${szczegol ? ' — ' + szczegol : ''}`); };

function kopia() {
  const kat = mkdtempSync(join(tmpdir(), 'ar2-'));
  for (const s of ['', '-wal', '-shm']) if (existsSync('tests/bazy/v1.db' + s)) copyFileSync('tests/bazy/v1.db' + s, join(kat, 'v1.db' + s));
  const db = new DatabaseSync(join(kat, 'v1.db'), { enableForeignKeyConstraints: false });
  db.exec('PRAGMA foreign_keys = ON');
  return { db, kat };
}
const tabele = (db) => db.prepare("SELECT name FROM sqlite_schema WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name").all().map((r) => r.name);
const licznosci = (db) => Object.fromEntries(tabele(db).map((t) => [t, db.prepare(`SELECT count(*) AS n FROM "${t}"`).get().n]));
const wersja = (db) => db.prepare('PRAGMA user_version').get().user_version;
const migracja = (db, sql, v) => { db.exec('BEGIN IMMEDIATE'); try { db.exec(sql); db.exec(`PRAGMA user_version = ${v}`); db.exec('COMMIT'); } catch (e) { db.exec('ROLLBACK'); throw e; } };

// 1. Baza 1.0.2 = v1 + 0002
const { db, kat } = kopia();
ok('v1.db w wersji 1', wersja(db) === 1);
migracja(db, SQL_0002, 2);
const przed = licznosci(db);
const licznikiPrzed = db.prepare('SELECT id, wartosc, krok, rodzaj, znaczenie, zmieniono_ms FROM licznik ORDER BY id').all();
ok('baza 1.0.2: user_version 2', wersja(db) === 2, `${licznikiPrzed.length} liczników`);

// 2. Migracja 0003
migracja(db, SQL_0003, 3);
const po = licznosci(db);
ok('0003: user_version 3', wersja(db) === 3);
ok('0003: liczności wszystkich tabel bez zmian', JSON.stringify(przed) === JSON.stringify(po), `${Object.keys(po).length} tabel`);
ok('0003: integrity_check = ok', db.prepare('PRAGMA integrity_check').get().integrity_check === 'ok');
ok('0003: foreign_key_check pusty', db.prepare('PRAGMA foreign_key_check').all().length === 0);
const licznikiPo = db.prepare('SELECT id, wartosc, krok, rodzaj, znaczenie, zmieniono_ms, cel_oczek FROM licznik ORDER BY id').all();
ok('0003: każdy licznik ma cel_oczek NULL', licznikiPo.every((l) => l.cel_oczek === null));
ok('0003: wartosc, krok, rodzaj, znaczenie, zmieniono_ms bez zmian', JSON.stringify(licznikiPrzed) === JSON.stringify(licznikiPo.map(({ cel_oczek, ...r }) => r)));

// 3. CHECK
const id = licznikiPo.find((l) => l.rodzaj === 'oczka')?.id ?? licznikiPo[0].id;
const proba = (v) => { try { db.prepare('UPDATE licznik SET cel_oczek = ? WHERE id = ?').run(v, id); return true; } catch { return false; } };
ok('CHECK: 64 przyjęte', proba(64));
ok('CHECK: 0 odrzucone', !proba(0));
ok('CHECK: -1 odrzucone', !proba(-1));
ok('CHECK: NULL (brak celu) przyjęte', proba(null));
proba(64);

// 4. Wyzwalacz iCloud: zmiana celu nie trafia do skrzynki (kolumna lokalna), zmiana nazwy trafia (kontrola)
db.exec('UPDATE synchronizacja SET wlaczona = 1, wejscie = 0 WHERE id = 1');
const skrzynka = () => db.prepare("SELECT count(*) AS n FROM zmiana_icloud WHERE encja = 'licznik' AND klucz = ?").get(id).n;
db.exec("DELETE FROM zmiana_icloud");
db.prepare('UPDATE licznik SET cel_oczek = 70 WHERE id = ?').run(id);
ok('iCloud: zmiana cel_oczek nie trafia do zmiana_icloud', skrzynka() === 0);
db.prepare("UPDATE licznik SET nazwa = nazwa || '' WHERE id = ?").run(id);
db.prepare("UPDATE licznik SET nazwa = 'kontrola' WHERE id = ?").run(id);
ok('iCloud (kontrola): zmiana nazwy trafia do zmiana_icloud', skrzynka() === 1);

// 5. Odbiór rekordu Licznik z urządzenia 1.0.2 (bez cel_oczek; kształt UPSERT jak zastosujRekord w src/dane/repozytoria/icloud.ts)
const l = db.prepare('SELECT * FROM licznik WHERE id = ?').get(id);
const rekord102 = { id: l.id, czesc_id: l.czesc_id, nazwa: 'z iPada 1.0.2', rodzaj: 'rzedy', znaczenie: l.znaczenie, dlugosc_powtorzenia: null, zablokowany: 0, kolejnosc: l.kolejnosc, zmieniono_ms: l.zmieniono_ms + 1000, usunieto_ms: null };
const nazwy = Object.keys(rekord102);
db.prepare(`INSERT INTO licznik (${nazwy.join(', ')}) VALUES (${nazwy.map(() => '?').join(', ')}) ON CONFLICT (id) DO UPDATE SET ${nazwy.filter((k) => k !== 'id').map((k) => `${k} = excluded.${k}`).join(', ')}`).run(...Object.values(rekord102));
const lPo = db.prepare('SELECT nazwa, rodzaj, cel_oczek FROM licznik WHERE id = ?').get(id);
ok('iCloud: rekord z 1.0.2 (zmiana nazwy i rodzaju) zostawia cel_oczek', lPo.cel_oczek === 70 && lPo.nazwa === 'z iPada 1.0.2' && lPo.rodzaj === 'rzedy', JSON.stringify(lPo));

// 6. Kopia (VACUUM INTO jak archiwum .oczko) zawiera cel
const sciezkaKopii = join(kat, 'kopia.db');
db.prepare('VACUUM INTO ?').run(sciezkaKopii);
const kopiaDb = new DatabaseSync(sciezkaKopii, { readOnly: true });
ok('kopia VACUUM INTO: cel_oczek = 70 i user_version 3', kopiaDb.prepare('SELECT cel_oczek FROM licznik WHERE id = ?').get(id).cel_oczek === 70 && wersja(kopiaDb) === 3);
kopiaDb.close();
db.close();

// 7. Mutant: CHECK krzyżowy z rodzajem — rekord 1.0.2 zmieniający rodzaj przy ustawionym celu łamie CHECK (rekord odrzucony = błąd synchronizacji)
{
  const { db: m } = kopia();
  migracja(m, SQL_0002, 2);
  migracja(m, MUTANT_KRZYZOWY, 3);
  const mid = m.prepare("SELECT id FROM licznik WHERE rodzaj = 'oczka'").get()?.id;
  let odrzucony = false;
  if (mid) { m.prepare('UPDATE licznik SET cel_oczek = 64 WHERE id = ?').run(mid); try { m.prepare("UPDATE licznik SET rodzaj = 'rzedy' WHERE id = ?").run(mid); } catch { odrzucony = true; } }
  ok('mutant (CHECK krzyżowy z rodzajem) zabity: zmiana rodzaju z iCloud odrzucona', !mid || odrzucony, mid ? '' : 'brak licznika oczek w v1.db');
  m.close();
}

// 8. Przerwana migracja: ROLLBACK zostawia wersję 2 i brak kolumny
{
  const { db: r } = kopia();
  migracja(r, SQL_0002, 2);
  let blad = false;
  try { migracja(r, SQL_0003 + '\nSELECT * FROM tabela_ktorej_nie_ma;', 3); } catch { blad = true; }
  const kolumny = r.prepare('PRAGMA table_info(licznik)').all().map((c) => c.name);
  ok('przerwana 0003: ROLLBACK, wersja 2, bez kolumny', blad && wersja(r) === 2 && !kolumny.includes('cel_oczek'));
  r.close();
}

// 9. Ponowne uruchomienie: migracja 3 na bazie w wersji 3 nie jest wykonywana (runner filtruje wersja > z); ADD COLUMN drugi raz = błąd
{
  const { db: p } = kopia();
  migracja(p, SQL_0002, 2); migracja(p, SQL_0003, 3);
  let drugi = false; try { p.exec(SQL_0003); } catch { drugi = true; }
  ok('ADD COLUMN drugi raz zgłasza błąd (runner nie może go powtórzyć: filtr wersji)', drugi);
  p.close();
}

const zle = wyniki.filter((w) => !w.ok).length;
console.log(zle ? `${zle} błędów z ${wyniki.length}` : `OK: ${wyniki.length} sprawdzeń; SQLite ${new DatabaseSync(':memory:').prepare('SELECT sqlite_version() AS v').get().v}`);
process.exit(zle ? 1 : 0);
