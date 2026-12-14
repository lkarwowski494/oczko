// PU-374 (katalog przypadków użycia; okno systemowe i VoiceOver: PU-373, F).
// Test oczekujący (DS-02): przypadek użycia drugiego momentu prośby o ocenę (1.0.4; P-1246, P-1250, P-1251, P-1253…P-1256; BR-DAN-012/S5–S16).
// Rola 07 (JK7, KO-287, 2026-12-14); rola 08 przenosi go do tests/dane/ w commicie, który go zazielenia (dopisuje przypadek użycia do src/przypadki-uzycia/ocena.ts).
// KSZTAŁT PRZYPADKU UŻYCIA JEST PROPOZYCJĄ 07 (moduly.md „kształt portu ustala 08”): `prosbaNaSpokojnymEkranie(z, o: PortOceny, w: { inneOkno: boolean })`
// → 'poproszono' | 'bez-prosby'. 08 może zmienić nazwę i sygnaturę (np. dodać parametr), jeśli zmieni te testy tak, by nie osłabić żadnej asercji i zapisze powód w commicie.
// Kolejność z kontraktu (moduly.md „Zapis i kolejność wywołań”): odczyt klucza → `dniZRobotkaOgolem(tx, PROG_DNI_PROSBY)` → `mozeZaczacDzien` → bramka → requestReview → zapis po udanym wywołaniu.
// Wyrocznia: scenariusze BR-DAN-012 (docs/brd/wymagania-dane.md), wektory PO-12…PO-27 (docs/architektura/wektory-prosby-o-ocene.json), zasada „zapis po udanym wywołaniu” (moduly.md, P-156 Q1a).
// Dane: prawdziwy SQLite (przygotuj → migracje aplikacji); „dziś” = T0 = 2026-10-22 (zegar testowy), dni z robótką to zdarzenia „+1” rzędów albo sesje stopera ≥ 1 min.
// Czerwień z właściwego powodu: bez przypadku użycia każdy test pada na znaczniku NIEZAIMPLEMENTOWANE.
import { PROG_DNI_PROSBY, ODSTEP_PROSBY_DNI } from '../../src/konfiguracja';
import type { Zaleznosci } from '../../src/przypadki-uzycia/zaleznosci';
import type { PortOceny } from '../../src/przypadki-uzycia/ocena';
import { niezaimplementowane } from '../../src/domena/zaslepka';
import { odczytajUstawienie, zapiszUstawienie } from '../../src/dane/repozytoria/ustawienia';
import { czesc, dzienLimitu, licznik, projekt, type Instr } from './pomocnicze/dane-wejsciowe';
import { DOBA, MIN, T0, dzienLokalny, przygotuj, wykonaj, type Srodowisko } from './pomocnicze/srodowisko';

type Wynik = 'poproszono' | 'bez-prosby';
type Przypadek = (z: Zaleznosci, o: PortOceny, w: { inneOkno: boolean }) => Promise<Wynik>;
const modul = jest.requireActual('../../src/przypadki-uzycia/ocena') as { prosbaNaSpokojnymEkranie?: Przypadek; prosbaPoUkonczeniu?: (z: Zaleznosci, o: PortOceny) => Promise<Wynik> };
const prosbaNaSpokojnymEkranie: Przypadek = modul.prosbaNaSpokojnymEkranie ?? (async () => niezaimplementowane('P-1246 prosbaNaSpokojnymEkranie'));
const prosbaPoUkonczeniu = modul.prosbaPoUkonczeniu!;

const KLUCZ = 'ostatnia_prosba_o_ocene';
const WERSJA = '1.0.4';
const dzienWstecz = (n: number) => dzienLokalny(T0 - n * DOBA, 'Europe/Warsaw');
const port = (o: { dostepna?: boolean; blad?: boolean; wersja?: string } = {}) => {
  const wywolania: string[] = [];
  const p: PortOceny = {
    dostepna: async () => o.dostepna ?? true, wersja: () => o.wersja ?? WERSJA,
    popros: async () => { wywolania.push('popros'); if (o.blad) throw new Error('brak sceny'); },
  };
  return { p, wywolania };
};
/** Dni z robótką: po jednym „+1” rzędów w każdym z podanych dni wstecz od „dziś” (0 = dziś, 12:00 czasu lokalnego). */
const robotka = (...wstecz: number[]): Instr[] => [
  projekt('p', 'Sweter', T0), czesc('c', 'p', 'Część', 1),
  ...wstecz.flatMap((n) => licznik(`l${n}`, 'c', 1, { t: T0 - n * DOBA })),
];
async function srodowisko(instr: Instr[]): Promise<Srodowisko> {
  const s = await przygotuj();
  await wykonaj(s.baza, instr);
  return s;
}
const zapis = (s: Srodowisko) => odczytajUstawienie(s.baza, KLUCZ);

// PU-374: scenariusze drugiego momentu prośby o ocenę (katalog przypadków użycia).
describe('BR-DAN-012/S5 P-1246 drugi moment: dzień z robótką, próg PROG_DNI_PROSBY dni', () => {
  test('BR-DAN-012/S5 P-1246: dziś robótka + 2 wcześniejsze dni (= PROG_DNI_PROSBY, 3) → jedno wywołanie requestReview i zapis { wersja, dzien: dziś } po wywołaniu', async () => {
    expect(PROG_DNI_PROSBY).toBe(3); // tło scenariusza; sam próg jako parametr: asercje niżej liczą od PROG_DNI_PROSBY
    const s = await srodowisko(robotka(0, 3, 9));
    const o = port();
    expect(await prosbaNaSpokojnymEkranie(s.z, o.p, { inneOkno: false })).toBe('poproszono');
    expect(o.wywolania).toEqual(['popros']);
    expect(await zapis(s)).toEqual({ wersja: WERSJA, dzien: dzienWstecz(0) });
  });

  test('BR-DAN-012/S7 P-1246 [granica]: PROG_DNI_PROSBY − 1 dni z robótką (z dzisiejszym) → bez wywołania i bez zapisu', async () => {
    const s = await srodowisko(robotka(...Array.from({ length: PROG_DNI_PROSBY - 1 }, (_, i) => i * 4)));
    const o = port();
    expect(await prosbaNaSpokojnymEkranie(s.z, o.p, { inneOkno: false })).toBe('bez-prosby');
    expect(o.wywolania).toEqual([]);
    expect(await zapis(s)).toBeUndefined();
  });

  test('BR-DAN-012/S6 P-1246: 40 dni z robótką (dużo ponad próg) → prosi tak samo; odczyt dni nie rośnie z historią (obcięcie do progu)', async () => {
    const s = await srodowisko(robotka(...Array.from({ length: 40 }, (_, i) => i)));
    const o = port();
    expect(await prosbaNaSpokojnymEkranie(s.z, o.p, { inneOkno: false })).toBe('poproszono');
    expect(o.wywolania).toEqual(['popros']);
  });

  test('BR-DAN-012/S5 P-1246: dni z sesji stopera (≥ 1 min) liczą się jak „+1”; dziś tylko stoper też jest dniem z robótką', async () => {
    const sesja = (id: string, n: number): Instr => ["INSERT INTO sesja (id, projekt_id, stan, start_ms, koniec_ms, strefa, dzien) VALUES (?, 'p', 'zakonczona', ?, ?, 'Europe/Warsaw', ?)", [id, T0 - n * DOBA, T0 - n * DOBA + 5 * MIN, dzienWstecz(n)]];
    const s = await srodowisko([...robotka(5), sesja('s1', 2), sesja('s0', 0)]);
    const o = port();
    expect(await prosbaNaSpokojnymEkranie(s.z, o.p, { inneOkno: false })).toBe('poproszono');
  });
});

describe('BR-DAN-012/S8 P-1246 drugi moment: tylko w dniu z robótką', () => {
  test('BR-DAN-012/S8 P-1246: 3+ dni z robótką, ale dziś jeszcze bez robótki → bez wywołania i bez zapisu', async () => {
    const s = await srodowisko(robotka(1, 4, 9));
    const o = port();
    expect(await prosbaNaSpokojnymEkranie(s.z, o.p, { inneOkno: false })).toBe('bez-prosby');
    expect(o.wywolania).toEqual([]);
    expect(await zapis(s)).toBeUndefined();
  });
});

describe('BR-DAN-012/S10 P-1251 drugi moment: pierwszeństwo okna „Uczciwe zasady” w wizycie', () => {
  test('BR-DAN-012/S10 P-1251: inneOkno = true → bez wywołania i bez zapisu; po wizycie bez okna (inneOkno = false) prośba pada', async () => {
    const s = await srodowisko(robotka(0, 3, 9));
    const o = port();
    expect(await prosbaNaSpokojnymEkranie(s.z, o.p, { inneOkno: true })).toBe('bez-prosby');
    expect(o.wywolania).toEqual([]);
    expect(await zapis(s)).toBeUndefined();
    expect(await prosbaNaSpokojnymEkranie(s.z, o.p, { inneOkno: false })).toBe('poproszono');
    expect(o.wywolania).toEqual(['popros']);
  });
});

describe('BR-DAN-012/S12 P-1246 wspólny limit obu momentów (jeden klucz, 1 na wersję, odstęp ODSTEP_PROSBY_DNI)', () => {
  test('BR-DAN-012/S12 P-1246: moment 2 zużywa prośbę wersji → moment 1 w tej samej wersji bez prośby; i odwrotnie', async () => {
    const a = await srodowisko(robotka(0, 3, 9));
    const oa = port();
    expect(await prosbaNaSpokojnymEkranie(a.z, oa.p, { inneOkno: false })).toBe('poproszono');
    expect(await prosbaPoUkonczeniu(a.z, oa.p)).toBe('bez-prosby');
    expect(oa.wywolania).toEqual(['popros']);

    const b = await srodowisko(robotka(0, 3, 9));
    const ob = port();
    expect(await prosbaPoUkonczeniu(b.z, ob.p)).toBe('poproszono');
    expect(await prosbaNaSpokojnymEkranie(b.z, ob.p, { inneOkno: false })).toBe('bez-prosby');
    expect(ob.wywolania).toEqual(['popros']);
  });

  test('BR-DAN-012/S12 P-1246 [granica]: poprzednia prośba w innej wersji dokładnie ODSTEP_PROSBY_DNI dni temu → prosi; o dzień mniej → nie', async () => {
    const dnia = async (dniTemu: number) => {
      const s = await srodowisko(robotka(0, 3, 9));
      await zapiszUstawienie(s.baza, KLUCZ, { wersja: '1.0.3', dzien: dzienWstecz(dniTemu) }, 1);
      const o = port();
      return { wynik: await prosbaNaSpokojnymEkranie(s.z, o.p, { inneOkno: false }), wywolania: o.wywolania.length };
    };
    expect(await dnia(ODSTEP_PROSBY_DNI)).toEqual({ wynik: 'poproszono', wywolania: 1 });
    expect(await dnia(ODSTEP_PROSBY_DNI - 1)).toEqual({ wynik: 'bez-prosby', wywolania: 0 });
  });

  test('BR-DAN-012/S12 P-1246: ta sama wersja co przy ostatniej prośbie → bez prośby nawet po wielu dniach (1 na wersję)', async () => {
    const s = await srodowisko(robotka(0, 3, 9));
    await zapiszUstawienie(s.baza, KLUCZ, { wersja: WERSJA, dzien: dzienWstecz(60) }, 1);
    const o = port();
    expect(await prosbaNaSpokojnymEkranie(s.z, o.p, { inneOkno: false })).toBe('bez-prosby');
    expect(o.wywolania).toEqual([]);
  });
});

describe('BR-DAN-012/S13 P-1246 wątpliwość → nie prosimy (zegar cofnięty, dane z przyszłości)', () => {
  test('BR-DAN-012/S13 PO-15b: zapis ostatniej prośby późniejszy niż dziś (zegar cofnięty) → bez wywołania', async () => {
    const s = await srodowisko(robotka(0, 3, 9));
    await zapiszUstawienie(s.baza, KLUCZ, { wersja: '1.0.3', dzien: dzienLokalny(T0 + 5 * DOBA, 'Europe/Warsaw') }, 1);
    const o = port();
    expect(await prosbaNaSpokojnymEkranie(s.z, o.p, { inneOkno: false })).toBe('bez-prosby');
    expect(o.wywolania).toEqual([]);
  });

  test('BR-DAN-012/S13 PO-15: ostatni dzień z robótką późniejszy niż dziś (zegar cofnięty) → bez wywołania', async () => {
    const s = await srodowisko([...robotka(0, 3, 9), ...licznik('lp', 'c', 1, { t: T0 + 4 * DOBA })]);
    const o = port();
    expect(await prosbaNaSpokojnymEkranie(s.z, o.p, { inneOkno: false })).toBe('bez-prosby');
    expect(o.wywolania).toEqual([]);
  });
});

describe('BR-DAN-012/S14 P-1246 uszkodzony albo brakujący zapis ostatniej prośby', () => {
  test.each([['napis', 'zepsuty'], ['liczba', 42], ['null', null], ['bez dnia', { wersja: '1.0.3' }], ['zła data', { wersja: '1.0.3', dzien: '22.10.2026' }]])(
    'BR-DAN-012/S14 PO-25: zapis „%s” → jak brak prośby: prosi i zapisuje poprawny { wersja, dzien }', async (_n, wartosc) => {
      const s = await srodowisko(robotka(0, 3, 9));
      await zapiszUstawienie(s.baza, KLUCZ, wartosc, 1);
      const o = port();
      expect(await prosbaNaSpokojnymEkranie(s.z, o.p, { inneOkno: false })).toBe('poproszono');
      expect(await zapis(s)).toEqual({ wersja: WERSJA, dzien: dzienWstecz(0) });
    });
});

describe('BR-DAN-012/S15 P-1255 darmowe dni miesiąca wyczerpane: prośba nie pada przy blokadzie (limitZawczasu)', () => {
  /** 5 darmowych dni limitu w październiku przed „dziś” (LIMIT_DNI_W_MIESIACU = 5), dziś tylko stoper (nie zużywa dnia limitu, P-059 (2a)). */
  const naLimicie = (): Instr[] => {
    const dni = [1, 2, 3, 4, 5].map((d) => ({ d, n: 22 - d }));
    return [
      projekt('p', 'Sweter', T0), czesc('c', 'p', 'Część', 1),
      ...dni.flatMap(({ n }) => licznik(`l${n}`, 'c', 1, { t: T0 - (22 - n) * DOBA })),
      ...dni.map(({ n }) => dzienLimitu(dzienWstecz(22 - n), `l${n}-z1`)),
      ["INSERT INTO sesja (id, projekt_id, stan, start_ms, koniec_ms, strefa, dzien) VALUES ('s0', 'p', 'zakonczona', ?, ?, 'Europe/Warsaw', ?)", [T0, T0 + 5 * MIN, dzienWstecz(0)]],
    ];
  };

  test('BR-DAN-012/S15 PO-18: bez Pro, 5 dni limitu w miesiącu, dziś robótka tylko ze stoperem → bez wywołania i bez zapisu', async () => {
    const s = await srodowisko(naLimicie());
    const o = port();
    expect(await prosbaNaSpokojnymEkranie(s.z, o.p, { inneOkno: false })).toBe('bez-prosby');
    expect(o.wywolania).toEqual([]);
    expect(await zapis(s)).toBeUndefined();
  });

  test('BR-DAN-012/S15 P-1255: z Pro limit nie obowiązuje → prośba pada (limitZawczasu zawsze false dla Pro)', async () => {
    const s = await srodowisko(naLimicie());
    s.pro.wartosc = true;
    const o = port();
    expect(await prosbaNaSpokojnymEkranie(s.z, o.p, { inneOkno: false })).toBe('poproszono');
  });
});

describe('BR-DAN-012/S16 P-156 prośba niedostępna albo nieudana → zapis tylko po udanym wywołaniu', () => {
  test('BR-DAN-012/S16 PO-08: isAvailableAsync() = false (TestFlight) → bez wywołania i bez zapisu', async () => {
    const s = await srodowisko(robotka(0, 3, 9));
    const o = port({ dostepna: false });
    expect(await prosbaNaSpokojnymEkranie(s.z, o.p, { inneOkno: false })).toBe('bez-prosby');
    expect(o.wywolania).toEqual([]);
    expect(await zapis(s)).toBeUndefined();
  });

  test('BR-DAN-012/S16 P-156 Q1a: wyjątek requestReview (brak aktywnej sceny) → bez zapisu klucza, następna wizyta może spróbować', async () => {
    const s = await srodowisko(robotka(0, 3, 9));
    expect(await prosbaNaSpokojnymEkranie(s.z, port({ blad: true }).p, { inneOkno: false })).toBe('bez-prosby');
    expect(await zapis(s)).toBeUndefined();
    const dobry = port();
    expect(await prosbaNaSpokojnymEkranie(s.z, dobry.p, { inneOkno: false })).toBe('poproszono');
  });

  test('BR-DAN-012/S13 PO-08b: wersja aplikacji nieznana (pusty napis) → bez wywołania', async () => {
    const s = await srodowisko(robotka(0, 3, 9));
    const o = port({ wersja: '' });
    expect(await prosbaNaSpokojnymEkranie(s.z, o.p, { inneOkno: false })).toBe('bez-prosby');
    expect(o.wywolania).toEqual([]);
  });
});
