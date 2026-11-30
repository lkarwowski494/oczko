// PU-Z12 (katalog: „Oczekujące 1.0.3”). ZM-30 (U8-A, ADR-0039, P-1187): migracja 0003 `ALTER TABLE licznik ADD COLUMN cel_oczek INTEGER CHECK (cel_oczek IS NULL OR cel_oczek >= 1)`
// na kopii bazy KAŻDEJ wydanej wersji schematu (zasada wspólna 10, ARCH-09): `tests/bazy/v1.db` (1.0.0/1.0.1, v1 → 3) i `tests/bazy/v2.db` (1.0.2, v2 → 3; TQ2 P-1204),
// zawsze z -wal/-shm (R-075). Wyrocznia: dane wzorca odczytane z pliku przed otwarciem kodem aplikacji, reguły ADR-0039 i próba 05
// (`docs/architektura/eksperymenty/1-0-3/migracja-0003.mjs`, 19/19), nie kod migracji. Czerwone przed kodem: `migruj` kończy na wersji 2 (asercja),
// a brak kolumny daje znacznik `NIEZAIMPLEMENTOWANE:` (nigdy „no such column”).
import { copyFileSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { utworzPortNode } from '../../../src/dane/baza/adapter-node';
import { migruj } from '../../../src/dane/migracje/migruj';
import { zaleglosci, zastosujPartie } from '../../../src/dane/repozytoria/icloud';
import { KORZEN, czytajBaze, licznosciPliku } from '../../dane/pomocnicze/dane-wejsciowe';
import { katalogTymczasowy, licznosci, migawka } from '../../dane/pomocnicze/srodowisko';

type Port = ReturnType<typeof utworzPortNode>;
type Wiersz = { id: string; wartosc: number; krok: number; rodzaj: string; znaczenie: string; zmieniono_ms: number; glowa: string | null };
const WZORCE = [{ plik: 'v1.db', z: 1 }, { plik: 'v2.db', z: 2 }] as const;

function kopia(plik: string): string {
  const wzor = join(KORZEN, 'tests/bazy', plik);
  const cel = join(katalogTymczasowy('oczko-0003-'), 'oczko.db');
  for (const s of ['', '-wal', '-shm']) if (existsSync(wzor + s)) copyFileSync(wzor + s, cel + s);
  return cel;
}
async function zKolumnaCelu(baza: Port): Promise<void> {
  const kolumny = (await baza.all<{ name: string }>('PRAGMA table_info(licznik)')).map((k) => k.name);
  if (!kolumny.includes('cel_oczek')) throw new Error('NIEZAIMPLEMENTOWANE: ZM-30 migracja 0003 (licznik.cel_oczek, ADR-0039)');
}
async function poMigracji(plik: string): Promise<Port> {
  const baza = utworzPortNode(kopia(plik));
  await migruj(baza);
  await zKolumnaCelu(baza);
  return baza;
}
const ZAPYTANIE = 'SELECT id, wartosc, krok, rodzaj, znaczenie, zmieniono_ms, glowa FROM licznik ORDER BY id';

describe.each(WZORCE)('ZM-30 aktualizacja do 1.0.3 na kopii $plik', ({ plik, z }) => {
  test(`ZM-30 PU-Z12: migruj ${z} → 3, liczności, integrity_check, foreign_key_check bez zmian; drugi przebieg bez zmian (ARCH-09)`, async () => {
    const sciezka = kopia(plik);
    const przed = licznosciPliku(sciezka);
    const baza = utworzPortNode(sciezka);
    expect(await migruj(baza)).toEqual({ ok: true, wartosc: { z, do: 3 } });
    await zKolumnaCelu(baza);
    const po = await licznosci(baza);
    expect(Object.keys(po).sort()).toEqual(Object.keys(przed).sort());
    for (const t of Object.keys(przed)) expect({ t, n: po[t] }).toEqual({ t, n: przed[t] });
    expect(await baza.all('PRAGMA integrity_check')).toEqual([{ integrity_check: 'ok' }]);
    expect(await baza.all('PRAGMA foreign_key_check')).toEqual([]);
    expect(await baza.all('PRAGMA user_version')).toEqual([{ user_version: 3 }]);
    const m = await migawka(baza);
    expect(await migruj(baza)).toEqual({ ok: true, wartosc: { z: 3, do: 3 } });
    expect(await migawka(baza)).toBe(m);
  });

  test('ZM-30 PU-Z12: każdy licznik bez celu (NULL); wartość, krok, rodzaj, znaczenie, głowa i zmieniono_ms bez zmian (licznik z 1.0.2 wygląda jak dziś)', async () => {
    const sciezka = kopia(plik);
    // `krok` istnieje od schematu 2; dla v1 oczekiwany 1 (DEFAULT migracji 0002, P-1097)
    const przed = czytajBaze<Omit<Wiersz, 'krok'> & { krok?: number }>(sciezka, z === 1 ? ZAPYTANIE.replace('krok, ', '') : ZAPYTANIE).map((w) => ({ krok: 1, ...w }));
    expect(przed.length).toBeGreaterThan(0);
    const baza = utworzPortNode(sciezka);
    expect(await migruj(baza)).toEqual({ ok: true, wartosc: { z, do: 3 } });
    await zKolumnaCelu(baza);
    expect(await baza.all<Wiersz>(ZAPYTANIE)).toEqual(przed);
    expect(await baza.all('SELECT count(*) AS n FROM licznik WHERE cel_oczek IS NOT NULL')).toEqual([{ n: 0 }]);
  });
});

describe('ZM-30 kolumna cel_oczek po 0003 (ADR-0039 reguły 1–2)', () => {
  test('ZM-30 PU-Z12: CHECK — 64 i NULL (brak celu) przyjęte, 0 i −1 odrzucone', async () => {
    const baza = await poMigracji('v2.db');
    const [l] = await baza.all<{ id: string }>("SELECT id FROM licznik WHERE nazwa = 'Oczka 1.0.2'");
    await baza.run('UPDATE licznik SET cel_oczek = 64 WHERE id = ?', [l.id]);
    expect(await baza.all('SELECT cel_oczek FROM licznik WHERE id = ?', [l.id])).toEqual([{ cel_oczek: 64 }]);
    await expect(baza.run('UPDATE licznik SET cel_oczek = 0 WHERE id = ?', [l.id])).rejects.toThrow(/CHECK/);
    await expect(baza.run('UPDATE licznik SET cel_oczek = -1 WHERE id = ?', [l.id])).rejects.toThrow(/CHECK/);
    await baza.run('UPDATE licznik SET cel_oczek = NULL WHERE id = ?', [l.id]);
    expect(await baza.all('SELECT cel_oczek FROM licznik WHERE id = ?', [l.id])).toEqual([{ cel_oczek: null }]);
  });

  test('ZM-30 PU-Z12: bez CHECK krzyżowego z rodzajem — zmiana rodzaju licznika z celem (np. rekordem z iCloud) jest przyjęta, cel zostaje (reguła 2)', async () => {
    const baza = await poMigracji('v2.db');
    const [l] = await baza.all<{ id: string }>("SELECT id FROM licznik WHERE nazwa = 'Oczka 1.0.2'");
    await baza.run('UPDATE licznik SET cel_oczek = 64 WHERE id = ?', [l.id]);
    await baza.run("UPDATE licznik SET rodzaj = 'rzedy' WHERE id = ?", [l.id]);
    expect(await baza.all('SELECT rodzaj, cel_oczek FROM licznik WHERE id = ?', [l.id])).toEqual([{ rodzaj: 'rzedy', cel_oczek: 64 }]);
  });
});

describe('ZM-30 cel lokalny, zgodność z 1.0.2 przez iCloud (ADR-0039, ADR-0008 (4))', () => {
  test('ZM-30 PU-Z16: `cel_oczek` w icloud-tabele.json `licznik.pomin`, brak w cloudkit/schemat.ckdb', () => {
    const { tabele } = JSON.parse(readFileSync(join(KORZEN, 'docs/architektura/icloud-tabele.json'), 'utf8')) as { tabele: { tabela: string; pomin?: string[] }[] };
    const licznik = tabele.find((t) => t.tabela === 'licznik');
    expect(licznik?.pomin).toEqual(expect.arrayContaining(['krok'])); // kontrola: odczyt kontraktu działa (krok lokalny od 1.0.2)
    expect(licznik?.pomin ?? []).toContain('cel_oczek');
    expect(readFileSync(join(KORZEN, 'cloudkit/schemat.ckdb'), 'utf8')).not.toMatch(/cel_oczek/);
  });

  test('ZM-30 PU-Z16: zmiana celu nie trafia do skrzynki iCloud; zmiana nazwy trafia (kontrola)', async () => {
    const baza = await poMigracji('v2.db');
    await baza.run('UPDATE synchronizacja SET wlaczona = 1, wejscie = 0 WHERE id = 1');
    const [l] = await baza.all<{ id: string }>("SELECT id FROM licznik WHERE nazwa = 'Oczka 1.0.2'");
    await baza.run('DELETE FROM zmiana_icloud');
    const skrzynka = async () => (await baza.all<{ n: number }>("SELECT count(*) AS n FROM zmiana_icloud WHERE encja = 'licznik' AND klucz = ?", [l.id]))[0].n;
    await baza.run('UPDATE licznik SET cel_oczek = 70 WHERE id = ?', [l.id]);
    expect(await skrzynka()).toBe(0);
    await baza.run("UPDATE licznik SET nazwa = 'kontrola' WHERE id = ?", [l.id]);
    expect(await skrzynka()).toBe(1);
  });

  test('ZM-30 PU-Z16: wysyłka (`zaleglosci`) nie niesie `cel_oczek`; odbiór rekordu `Licznik` z 1.0.2 (bez pola) przez `zastosujPartie` zmienia nazwę i zostawia cel', async () => {
    const baza = await poMigracji('v2.db');
    await baza.run('UPDATE synchronizacja SET wlaczona = 1, wejscie = 0 WHERE id = 1');
    const [l] = await baza.all<{ id: string; zmieniono_ms: number }>("SELECT id, zmieniono_ms FROM licznik WHERE nazwa = 'Oczka 1.0.2'");
    await baza.run('UPDATE licznik SET cel_oczek = 70 WHERE id = ?', [l.id]);
    await baza.run('DELETE FROM zmiana_icloud');
    await baza.run("UPDATE licznik SET nazwa = 'wyslana', zmieniono_ms = ? WHERE id = ?", [l.zmieniono_ms + 1, l.id]);
    const wyslane = (await zaleglosci(baza, 100, (h) => h)).filter((x) => x.encja === 'licznik' && x.klucz === l.id);
    expect(wyslane).toHaveLength(1);
    const rekord = wyslane[0].rekord;
    expect(rekord).not.toBeNull();
    expect(Object.keys(rekord?.pola ?? {})).not.toContain('cel_oczek');
    // ten sam rekord „z iPada 1.0.2”: nowsza nazwa i czas, bez pola celu
    const z102 = { ...rekord!, pola: { ...rekord!.pola, nazwa: 'z iPada 1.0.2', zmieniono_ms: l.zmieniono_ms + 1000 } };
    const wynik = await baza.transakcja((tx) => zastosujPartie(tx, { rekordy: [z102], usuniete: [], stanSilnika: null }, l.zmieniono_ms + 2000, new Set()));
    expect(wynik.zastosowane).toBeGreaterThanOrEqual(1); // bez `bledy`: wzorzec ma celowo uszkodzony wpis poczekalni z v1 (liczony jako błąd przy każdej partii)
    expect(await baza.all('SELECT nazwa, cel_oczek FROM licznik WHERE id = ?', [l.id])).toEqual([{ nazwa: 'z iPada 1.0.2', cel_oczek: 70 }]);
  });
});

describe('ZM-30 kopia bazy 1.0.3 (VACUUM INTO jak archiwum, ARCH-10)', () => {
  test('ZM-30 PU-Z16: VACUUM INTO zawiera cel i user_version 3', async () => {
    const baza = await poMigracji('v2.db');
    const [l] = await baza.all<{ id: string }>("SELECT id FROM licznik WHERE nazwa = 'Oczka 1.0.2'");
    await baza.run('UPDATE licznik SET cel_oczek = 64 WHERE id = ?', [l.id]);
    const sciezka = join(katalogTymczasowy('oczko-0003-kopia-'), 'kopia.db');
    await baza.run('VACUUM INTO ?', [sciezka]);
    expect(czytajBaze(sciezka, `SELECT cel_oczek FROM licznik WHERE id = '${l.id}'`)).toEqual([{ cel_oczek: 64 }]);
    expect(czytajBaze(sciezka, 'PRAGMA user_version')).toEqual([{ user_version: 3 }]);
  });
});
