// AR5 (2026-12-14, P-1254): zapytanie „najpóźniejsze N dni z robótką z całej historii” (`dniZRobotkaOgolem`, moduly.md „Prośba o ocenę”).
// 1) Równoważność z definicją dnia z robótką (kalendarz: kalendarz.ts `dniZRobotka`; wymagania-dni.md, P-195 Q3b) na losowych bazach: zmiany +1/−1 liczników rzędów
//    bez cofniętych, albo zakończona sesja ≥ SESJA_DNIA_MIN_MS; wpisania, zerowania, liczniki oczek i krótkie sesje nie liczą się.
// 2) Pomiar (ARCH-19): pełne count/max kontra wersja ograniczona; plan zapytania. Liczby z Linuksa, nie budżet urządzenia.
// Użycie: node --no-warnings docs/architektura/eksperymenty/1-0-4/dni-zrobotka-ogolem.mjs [zdarzenia=150000] [dni=1000]   (kod 1 przy niezgodności)
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { performance } from 'node:perf_hooks';

const K = join(import.meta.dirname, '../../../..');
const SCHEMAT = readFileSync(join(K, 'docs/architektura/schemat.sql'), 'utf8');
const SESJA_MIN = Number(/SESJA_DNIA_MIN_MS = ([\d_]+);/.exec(readFileSync(join(K, 'src/konfiguracja.ts'), 'utf8'))[1].replaceAll('_', ''));
const dzienZ = (i) => new Date(Date.UTC(2024, 0, 1 + i)).toISOString().slice(0, 10);

/** Kontrakt: najpóźniejsze `najwyzej` różnych dni, malejąco. */
const SQL = `SELECT dzien FROM (
  SELECT dzien FROM (SELECT z.dzien AS dzien FROM zdarzenie z JOIN licznik l ON l.id = z.licznik_id
    WHERE l.rodzaj = 'rzedy' AND z.rodzaj IN ('plus', 'minus')
      AND z.id NOT IN (SELECT j.value FROM zdarzenie c, json_each(c.cofa) j WHERE c.rodzaj = 'cofniecie')
    GROUP BY z.dzien ORDER BY z.dzien DESC LIMIT ?1)
  UNION
  SELECT dzien FROM (SELECT s.dzien AS dzien FROM sesja s
    WHERE s.stan = 'zakonczona' AND s.koniec_ms - s.start_ms - s.przerwy_ms >= ?2
    GROUP BY s.dzien ORDER BY s.dzien DESC LIMIT ?1))
  ORDER BY dzien DESC LIMIT ?1`;

function nowaBaza() {
  const db = new DatabaseSync(':memory:');
  db.exec('PRAGMA foreign_keys = ON');
  db.exec(SCHEMAT);
  db.exec("INSERT INTO projekt(id,nazwa,utworzono_ms,zmieniono_ms,ostatnia_praca_ms) VALUES ('p','P',0,0,0)");
  db.exec("INSERT INTO czesc(id,projekt_id,nazwa,kolejnosc,zmieniono_ms) VALUES ('c','p','C',0,0)");
  for (let k = 0; k < 20; k++) db.exec(`INSERT INTO licznik(id,czesc_id,rodzaj,kolejnosc,zmieniono_ms) VALUES ('l${k}','c','${k % 5 === 4 ? 'oczka' : 'rzedy'}',${k},0)`);
  return db;
}
const wstawZ = (db) => db.prepare('INSERT INTO zdarzenie(id,licznik_id,rodzaj,wartosc,wartosc_po,cofa,zrodlo,urzadzenie,czas_ms,strefa,dzien) VALUES (?,?,?,?,?,?,?,?,?,?,?)');
const ZR = ['aplikacja', 'zegarek', 'ekran_blokady', 'synchronizacja', 'import'];

// 1) równoważność na losowych bazach (deterministyczny generator)
let ziarno = 12345; const los = () => ((ziarno = (ziarno * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
let niezgodnosci = 0;
for (let proba = 0; proba < 200; proba++) {
  const db = nowaBaza(), ins = wstawZ(db), zdarzenia = [];
  const n = Math.floor(los() * 60), dni = 1 + Math.floor(los() * 12);
  db.exec('BEGIN');
  for (let i = 0; i < n; i++) {
    const r = los(), rodzaj = r < 0.55 ? 'plus' : r < 0.7 ? 'minus' : r < 0.8 ? 'wpisanie' : r < 0.85 ? 'zerowanie' : 'cofniecie';
    const lic = `l${Math.floor(los() * 20)}`, dzien = dzienZ(Math.floor(los() * dni));
    const cofa = rodzaj === 'cofniecie' && zdarzenia.length ? JSON.stringify([zdarzenia[Math.floor(los() * zdarzenia.length)].id]) : '[]';
    const wart = ['wpisanie', 'cofniecie', 'rozstrzygniecie'].includes(rodzaj) ? 0 : null;
    ins.run(`z${i}`, lic, rodzaj, wart, 1, cofa, ZR[Math.floor(los() * 5)], 'u', 1_700_000_000_000 + i, 'Europe/Warsaw', dzien);
    zdarzenia.push({ id: `z${i}`, rodzaj, lic, dzien, cofa: JSON.parse(cofa) });
  }
  const sesje = []; let otwarta = false; // indeks `sesja_jedna_otwarta`: najwyżej jedna sesja `trwa`
  for (let s = 0; s < Math.floor(los() * 6); s++) {
    const dlugosc = [30_000, 59_999, 60_000, 3_600_000][Math.floor(los() * 4)], stan = !otwarta && los() < 0.2 ? 'trwa' : 'zakonczona', dzien = dzienZ(Math.floor(los() * dni));
    db.exec(stan === 'zakonczona'
      ? `INSERT INTO sesja(id,projekt_id,stan,start_ms,koniec_ms,strefa,dzien) VALUES ('s${s}${proba}','p','zakonczona',1000,${1000 + dlugosc},'Europe/Warsaw','${dzien}')`
      : `INSERT INTO sesja(id,projekt_id,stan,start_ms,strefa,dzien) VALUES ('s${s}${proba}','p','trwa',1000,'Europe/Warsaw','${dzien}')`);
    if (stan === 'trwa') otwarta = true;
    sesje.push({ stan, dlugosc, dzien });
  }
  db.exec('COMMIT');
  // referencja w JS wprost z definicji
  const cofniete = new Set(zdarzenia.filter((z) => z.rodzaj === 'cofniecie').flatMap((z) => z.cofa));
  const lic = (id) => (Number(id.slice(1)) % 5 === 4 ? 'oczka' : 'rzedy');
  const wzorzec = new Set([
    ...zdarzenia.filter((z) => (z.rodzaj === 'plus' || z.rodzaj === 'minus') && lic(z.lic) === 'rzedy' && !cofniete.has(z.id)).map((z) => z.dzien),
    ...sesje.filter((s) => s.stan === 'zakonczona' && s.dlugosc >= SESJA_MIN).map((s) => s.dzien),
  ]);
  const posortowane = [...wzorzec].sort().reverse();
  for (const najwyzej of [1, 3, 5]) {
    const got = db.prepare(SQL).all(najwyzej, SESJA_MIN).map((r) => r.dzien), oczek = posortowane.slice(0, najwyzej);
    if (JSON.stringify(got) !== JSON.stringify(oczek)) { niezgodnosci++; console.log(`NIEZGODNE próba ${proba}, najwyżej ${najwyzej}: ${JSON.stringify(got)} ≠ ${JSON.stringify(oczek)}`); }
  }
}
console.log(`równoważność: 200 losowych baz × 3 wartości „najwyżej” — niezgodności: ${niezgodnosci}`);

// 2) pomiar
const N = Number(process.argv[2] ?? 150_000), DNI = Number(process.argv[3] ?? 1000);
const db = nowaBaza(), ins = wstawZ(db);
console.log(`sqlite ${db.prepare('select sqlite_version() v').get().v}, node ${process.version}, zdarzeń ${N}, dni ${DNI}`);
db.exec('BEGIN');
for (let i = 0; i < N; i++) {
  const cof = i % 100 === 99;
  ins.run(`z${i}`, `l${i % 20}`, cof ? 'cofniecie' : i % 7 === 0 ? 'minus' : 'plus', cof ? 0 : null, 1, cof ? JSON.stringify([`z${i - 1}`, `z${i - 2}`]) : '[]', ZR[i % 5], 'u', 1_700_000_000_000 + i * 1000, 'Europe/Warsaw', dzienZ(Math.floor((i / N) * DNI)));
}
for (let s = 0; s < 800; s++) db.exec(`INSERT INTO sesja(id,projekt_id,stan,start_ms,koniec_ms,strefa,dzien) VALUES ('s${s}','p','zakonczona',${s * 1e6},${s * 1e6 + 3_600_000},'Europe/Warsaw','${dzienZ(Math.floor((s * DNI) / 800))}')`);
db.exec('COMMIT');
const pct = (a, p) => a.slice().sort((x, y) => x - y)[Math.min(a.length - 1, Math.ceil(a.length * p) - 1)];
const PELNE = `SELECT count(*) AS n, max(dzien) AS ostatni FROM (
  SELECT z.dzien AS dzien FROM zdarzenie z JOIN licznik l ON l.id = z.licznik_id WHERE l.rodzaj = 'rzedy' AND z.rodzaj IN ('plus','minus')
    AND z.id NOT IN (SELECT j.value FROM zdarzenie c, json_each(c.cofa) j WHERE c.rodzaj = 'cofniecie')
  UNION SELECT s.dzien FROM sesja s WHERE s.stan = 'zakonczona' AND s.koniec_ms - s.start_ms - s.przerwy_ms >= ?2)`;
for (const [nazwa, sql, par] of [['pełne count + max po historii', PELNE, [3, SESJA_MIN]], ['ograniczone (GROUP BY … LIMIT, najwyżej 3)', SQL, [3, SESJA_MIN]]]) {
  const st = db.prepare(sql); st.all(...par);
  const t = []; for (let i = 0; i < 30; i++) { const a = performance.now(); st.all(...par); t.push(performance.now() - a); }
  console.log(`${nazwa}: p50 ${pct(t, 0.5).toFixed(1)} ms, p95 ${pct(t, 0.95).toFixed(1)} ms; wynik ${JSON.stringify(st.all(...par))}`);
  for (const r of db.prepare(`EXPLAIN QUERY PLAN ${sql}`).all(...par)) console.log(`  plan: ${r.detail}`);
}
process.exit(niezgodnosci ? 1 : 0);
