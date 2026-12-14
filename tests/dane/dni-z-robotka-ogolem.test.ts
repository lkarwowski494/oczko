// PU-374 (katalog przypadków użycia; okno systemowe i VoiceOver: PU-373, F).
// Test oczekujący (DS-02): źródło liczby i ostatniego dnia z robótką dla drugiego momentu prośby o ocenę (1.0.4; P-1254, P-1256; BR-DAN-012/S5–S9).
// Rola 07 (JK7, KO-287, 2026-12-14); rola 08 przenosi go do tests/dane/ w commicie, który go zazielenia (dopisuje `dniZRobotkaOgolem` do src/dane/repozytoria/kalendarz.ts).
// Kontrakt: docs/architektura/moduly.md „Drugi moment”, `dniZRobotkaOgolem(baza, najwyzej)` → { liczba, ostatni }; SQL wzorcowy i pomiar: docs/architektura/eksperymenty/1-0-4/dni-zrobotka-ogolem.mjs.
// Wyrocznia: definicja dnia z robótką (docs/brd/wymagania-dni.md „Dzień z robótką”, P-195 Q3b; RD-15) i ręcznie wyliczone wyniki scenariuszy poniżej; nie kod ani SQL funkcji.
// Poziom: prawdziwy SQLite (node:sqlite przez utworzPortNode + migracje aplikacji), nie atrapa (P-1254; strategia.md §3).
// Czerwień z właściwego powodu: dopóki eksportu nie ma, każdy przypadek pada na znaczniku NIEZAIMPLEMENTOWANE (nie na imporcie ani typie).
import { SESJA_DNIA_MIN_MS } from '../../src/konfiguracja';
import type { PortBazy } from '../../src/domena/porty';
import { niezaimplementowane } from '../../src/domena/zaslepka';
import { operacjaZapisu, OK } from '../../src/przypadki-uzycia/zapis';
import { czesc, licznik, projekt, zdarzenie, type Instr } from './pomocnicze/dane-wejsciowe';
import { MIN, T0, przygotuj, wykonaj } from './pomocnicze/srodowisko';

type DniOgolem = { liczba: number; ostatni: string | null };
type Funkcja = (baza: PortBazy, najwyzej: number) => Promise<DniOgolem>;
const modul = jest.requireActual('../../src/dane/repozytoria/kalendarz') as { dniZRobotkaOgolem?: Funkcja };
const dniZRobotkaOgolem: Funkcja = modul.dniZRobotkaOgolem ?? (async () => niezaimplementowane('P-1254 dniZRobotkaOgolem'));

/** Chwila UTC dla południa czasu lokalnego Europe/Warsaw w grudniu 2026 (CET, UTC+1). */
const poludnie = (dzien: number) => Date.UTC(2026, 11, dzien, 11);
const dzienTekst = (d: number) => `2026-12-${String(d).padStart(2, '0')}`;
const szkielet = (): Instr[] => [projekt('p', 'Sweter', T0), czesc('c', 'p', 'Część', 1)];
const sesja = (id: string, start: number, trwanieMs: number, dzien: string, o: { stan?: string; przerwyMs?: number } = {}): Instr => {
  const stan = o.stan ?? 'zakonczona';
  return stan === 'zakonczona'
    ? ["INSERT INTO sesja (id, projekt_id, stan, start_ms, koniec_ms, przerwy_ms, strefa, dzien) VALUES (?, 'p', 'zakonczona', ?, ?, ?, 'Europe/Warsaw', ?)", [id, start, start + trwanieMs, o.przerwyMs ?? 0, dzien]]
    : ["INSERT INTO sesja (id, projekt_id, stan, start_ms, przerwy_ms, strefa, dzien) VALUES (?, 'p', 'trwa', ?, ?, 'Europe/Warsaw', ?)", [id, start, o.przerwyMs ?? 0, dzien]];
};
/** Licznik rzędów z jednym „+1” w danym dniu grudnia (id licznika i zdarzenia z numeru dnia). */
const plusDnia = (d: number, o: { rodzaj?: string; zrodlo?: string } = {}): Instr[] => {
  const l = licznik(`l${d}${o.rodzaj ?? ''}`, 'c', 0, { rodzaj: o.rodzaj ?? 'rzedy' });
  return [...l, zdarzenie(`z${d}${o.rodzaj ?? ''}`, `l${d}${o.rodzaj ?? ''}`, 'plus', 1, [], poludnie(d), { zrodlo: o.zrodlo })];
};

async function baza(instr: Instr[] = []) {
  const s = await przygotuj();
  await wykonaj(s.baza, [...szkielet(), ...instr]);
  return s;
}

// PU-374: scenariusze drugiego momentu prośby o ocenę (katalog przypadków użycia).
describe('BR-DAN-012/S5 P-1254 dniZRobotkaOgolem: liczba dni z robótką i ostatni dzień z całej historii', () => {
  test('BR-DAN-012/S8 P-1254: pusta historia (dziś bez robótki: `ostatni` null) → { liczba: 0, ostatni: null }', async () => {
    const s = await baza();
    expect(await dniZRobotkaOgolem(s.baza, 3)).toEqual({ liczba: 0, ostatni: null });
  });

  test('BR-DAN-012/S5 P-1254: 5 różnych dni z „+1” (1–5.12), najwyżej 3 → liczba 3 (obcięta), ostatni 5.12; najwyżej 10 → liczba 5', async () => {
    const s = await baza([1, 2, 3, 4, 5].flatMap((d) => plusDnia(d)));
    expect(await dniZRobotkaOgolem(s.baza, 3)).toEqual({ liczba: 3, ostatni: '2026-12-05' });
    expect(await dniZRobotkaOgolem(s.baza, 10)).toEqual({ liczba: 5, ostatni: '2026-12-05' });
  });

  test('BR-DAN-012/S7 P-1254: dwa dni z robótką → liczba 2 (granica N − 1 progu PROG_DNI_PROSBY = 3)', async () => {
    const s = await baza([7, 9].flatMap((d) => plusDnia(d)));
    expect(await dniZRobotkaOgolem(s.baza, 3)).toEqual({ liczba: 2, ostatni: '2026-12-09' });
  });

  test('BR-DAN-012/S5 P-1254: wiele zdarzeń i sesja w tym samym dniu liczą się jako jeden dzień', async () => {
    const s = await baza([
      ...licznik('l1', 'c', 5, { t: poludnie(4) }), // pięć „+1” co minutę 4.12
      sesja('s1', poludnie(4), 30 * MIN, dzienTekst(4)),
      ...plusDnia(6),
    ]);
    expect(await dniZRobotkaOgolem(s.baza, 3)).toEqual({ liczba: 2, ostatni: '2026-12-06' });
  });
});

describe('BR-DAN-012/S6 P-1254 dniZRobotkaOgolem: dwa źródła dni (zdarzenia i sesje) liczone razem', () => {
  test('BR-DAN-012/S6 P-1254: „+1” w dniach 1–3.12 i sesje w dniach 5–7.12, najwyżej 3 → liczba 3 (najpóźniejsze z obu źródeł razem), ostatni 7.12', async () => {
    const s = await baza([
      ...[1, 2, 3].flatMap((d) => plusDnia(d)),
      ...[5, 6, 7].map((d) => sesja(`s${d}`, poludnie(d), 5 * MIN, dzienTekst(d))),
    ]);
    expect(await dniZRobotkaOgolem(s.baza, 3)).toEqual({ liczba: 3, ostatni: '2026-12-07' });
    expect(await dniZRobotkaOgolem(s.baza, 4)).toEqual({ liczba: 4, ostatni: '2026-12-07' }); // 7, 6, 5 z sesji i 3 ze zdarzeń
  });
});

describe('BR-DAN-012/S6 P-1254 dniZRobotkaOgolem: ta sama definicja dnia z robótką co kalendarz Historii (BR-DNI-001, RD-15)', () => {
  test('BR-DAN-012/S6 P-1254: wpisanie i zerowanie nie są pracą (dzień tylko z nimi nie liczy się)', async () => {
    const s = await baza([
      ...licznik('l1', 'c', 0),
      zdarzenie('w1', 'l1', 'wpisanie', 57, [], poludnie(3), { wartosc: 57 }),
      zdarzenie('r1', 'l1', 'zerowanie', 0, ['w1'], poludnie(4)), // zerowanie: wartosc NULL (CHECK schematu)
      ...plusDnia(5),
    ]);
    expect(await dniZRobotkaOgolem(s.baza, 10)).toEqual({ liczba: 1, ostatni: '2026-12-05' });
  });

  test('BR-DAN-012/S6 P-1254: licznik oczek nie liczy się, licznik rzędów tak', async () => {
    const s = await baza([...plusDnia(3, { rodzaj: 'oczka' }), ...plusDnia(4)]);
    expect(await dniZRobotkaOgolem(s.baza, 10)).toEqual({ liczba: 1, ostatni: '2026-12-04' });
  });

  test('BR-DAN-012/S6 P-1254: zmiana cofnięta nie liczy się; cofnięcie wykonane w innym (późniejszym) dniu odbiera dzień zmiany', async () => {
    const s = await baza([
      ...licznik('l1', 'c', 0),
      zdarzenie('a', 'l1', 'plus', 1, [], poludnie(2)),
      zdarzenie('u', 'l1', 'cofniecie', 0, ['a'], poludnie(3), { cofa: ['a'], wartosc: 0 }), // cofa „+1” z 2.12 dnia 3.12
      ...plusDnia(8),
    ]);
    expect(await dniZRobotkaOgolem(s.baza, 10)).toEqual({ liczba: 1, ostatni: '2026-12-08' });
  });

  test('BR-DAN-012/S6 P-1254: sesja stopera ≥ SESJA_DNIA_MIN_MS liczy się; krótsza o 1 ms, otwarta i wstrzymana nie (granica włącznie)', async () => {
    const s = await baza([
      sesja('s-ok', poludnie(2), SESJA_DNIA_MIN_MS, dzienTekst(2)),
      sesja('s-krotka', poludnie(3), SESJA_DNIA_MIN_MS - 1, dzienTekst(3)),
      sesja('s-trwa', poludnie(4), 0, dzienTekst(4), { stan: 'trwa' }),
      sesja('s-przerwy', poludnie(5), 10 * MIN, dzienTekst(5), { przerwyMs: 10 * MIN - 1 }), // czas pracy = 10 min − (10 min − 1 ms) = 1 ms < SESJA_DNIA_MIN_MS
    ]);
    expect(await dniZRobotkaOgolem(s.baza, 10)).toEqual({ liczba: 1, ostatni: '2026-12-02' });
  });

  test('BR-DAN-012/S6 P-1254: sesja po odjęciu przerw ≥ SESJA_DNIA_MIN_MS liczy się (czas pracy, nie czas zegarowy)', async () => {
    const s = await baza([sesja('s1', poludnie(6), 10 * MIN, dzienTekst(6), { przerwyMs: 10 * MIN - SESJA_DNIA_MIN_MS })]);
    expect(await dniZRobotkaOgolem(s.baza, 3)).toEqual({ liczba: 1, ostatni: '2026-12-06' });
  });

  test('BR-DAN-012/S6 P-1256: dni z importu `.oczko`, iCloud, zegarka i ekranu blokady liczą się tak samo jak z aplikacji', async () => {
    const s = await baza(['import', 'synchronizacja', 'zegarek', 'ekran_blokady', 'aplikacja'].flatMap((zr, i) => plusDnia(i + 1, { zrodlo: zr })));
    expect(await dniZRobotkaOgolem(s.baza, 10)).toEqual({ liczba: 5, ostatni: '2026-12-05' });
  });

  test('BR-DAN-012/S13 P-1254 PO-15: dzień z robótką z przyszłości (zegar cofnięty) → `ostatni` to ta data, bramka odrzuci ją porównaniem z `dzis`', async () => {
    const s = await baza([...plusDnia(2), ...plusDnia(3), ...plusDnia(20)]);
    expect(await dniZRobotkaOgolem(s.baza, 3)).toEqual({ liczba: 3, ostatni: '2026-12-20' });
  });
});

describe('BR-DAN-012/S5 P-1254 dniZRobotkaOgolem: wywołanie przez kolejkę zapisu i odczyt bez zapisu', () => {
  test('BR-DAN-012/S5 P-1254: wywołanie w operacjaZapisu (tx) daje ten sam wynik co wywołanie na bazie i niczego nie zapisuje', async () => {
    const s = await baza([1, 2, 3].flatMap((d) => plusDnia(d)));
    const przed = await s.baza.all<{ n: number }>('SELECT (SELECT count(*) FROM zdarzenie) + (SELECT count(*) FROM sesja) + (SELECT count(*) FROM ustawienie) AS n');
    const naBazie = await dniZRobotkaOgolem(s.baza, 3); // najpierw bez kolejki: brak funkcji to znacznik, nie ukryty w `ok: false` operacji
    let wynik: DniOgolem | null = null;
    const w = await operacjaZapisu(s.z, 'dniZRobotkaOgolem', async (tx) => { wynik = await dniZRobotkaOgolem(tx, 3); return OK; });
    expect(w.ok).toBe(true);
    expect(wynik).toEqual({ liczba: 3, ostatni: '2026-12-03' });
    expect(naBazie).toEqual(wynik);
    expect(await s.baza.all<{ n: number }>('SELECT (SELECT count(*) FROM zdarzenie) + (SELECT count(*) FROM sesja) + (SELECT count(*) FROM ustawienie) AS n')).toEqual(przed);
  });
});
