// Bramka prośby o ocenę (P-150 E2-1a, P-156; kontrakt: docs/architektura/moduly.md „Prośba o ocenę”).
// Test roli 05 (fix-5, P-156 Q2a), przeniesiony przez 08 (partia 4, NZ-05-F5-08) z tests/akceptacja/domena/ w commicie z funkcją (DS-02). Wyrocznia: wektory PO-01–PO-11 (docs/wzrost.md, rola 11) z wejściami roli 05.
// PU-374 (katalog przypadków użycia; okno systemowe i VoiceOver: PU-373, F).
// Drugi moment (1.0.4, P-1246, P-1253; BR-DAN-012/S4–S16): wektory PO-12–PO-27 (`wektory_drugi_moment`), test oczekujący roli 05/07 (AR5, JK7) przeniesiony przez 08 (IM4, KO-288) z
// tests/akceptacja/domena/prosba-o-ocene-drugi-moment.test.ts w commicie z gałęzią `wejscie_na_spokojny_ekran`; asercje bez zmian, usunięty tylko strażnik znacznika zaślepki (funkcja istnieje).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PROG_DNI_PROSBY } from '../../src/konfiguracja';
import type { CzyProsicOOcene, WejscieProsby } from '../../src/domena/ocena';
import { niezaimplementowane } from '../../src/domena/zaslepka';

type Wektor = { id: string; wariant?: string; opis: string; wejscie: WejscieProsby; oczekiwane: boolean };
const { wektory, wektory_drugi_moment: drugi } = JSON.parse(readFileSync(join(__dirname, '../../docs/architektura/wektory-prosby-o-ocene.json'), 'utf8')) as { wektory: Wektor[]; wektory_drugi_moment: Wektor[] };

const modul = jest.requireActual('../../src/domena/ocena') as { czyProsicOOcene?: CzyProsicOOcene };
const czyProsicOOcene: CzyProsicOOcene = modul.czyProsicOOcene ?? (() => niezaimplementowane('P-150 czyProsicOOcene'));

describe('P-150 prośba o ocenę: czyProsicOOcene', () => {
  test.each(wektory.map((w) => [`${w.id}${w.wariant ?? ''}`, w] as const))('P-150 %s', (_id, w) => {
    expect(czyProsicOOcene(w.wejscie)).toBe(w.oczekiwane);
  });

  test('P-150 PO-11: funkcja nie zmienia wejścia (zapis klucza robi przypadek użycia po wywołaniu systemowym)', () => {
    const wejscie: WejscieProsby = { zdarzenie: 'zamknieto_karte_ukonczenia', wersja: '1.0.0', ostatniaProsba: { wersja: '0.9.0', dzien: '2026-11-01' }, dzis: '2026-12-01', dostepna: true };
    const kopia = JSON.parse(JSON.stringify(wejscie));
    expect(czyProsicOOcene(wejscie)).toBe(true);
    expect(wejscie).toEqual(kopia);
  });
});

const wspolne = drugi.find((w) => w.id === 'PO-12' && !w.wariant)!;
// Scenariusz BRD (docs/brd/wymagania-dane.md, BR-DAN-012/S4–S16, P-1257) każdego wektora: ID w nazwie testu wymaga JAK-03 (inwentarz kryteriów, 07 JK7, KO-287).
const SCENARIUSZ: Record<string, string> = {
  'PO-12': 'BR-DAN-012/S5', 'PO-13': 'BR-DAN-012/S7', 'PO-13b': 'BR-DAN-012/S6', 'PO-14': 'BR-DAN-012/S8', 'PO-15': 'BR-DAN-012/S13', 'PO-15b': 'BR-DAN-012/S13', 'PO-16': 'BR-DAN-012/S12', 'PO-16b': 'BR-DAN-012/S12', 'PO-18': 'BR-DAN-012/S15', 'PO-19': 'BR-DAN-012/S10',
  'PO-20': 'BR-DAN-012/S12', 'PO-20b': 'BR-DAN-012/S12', 'PO-21': 'BR-DAN-012/S4', 'PO-21c': 'BR-DAN-012/S16', 'PO-22': 'BR-DAN-012/S4', 'PO-23': 'BR-DAN-012/S13', 'PO-24': 'BR-DAN-012/S13', 'PO-25': 'BR-DAN-012/S14', 'PO-26': 'BR-DAN-012/S12', 'PO-27': 'BR-DAN-012/S12',
};
const scenariusz = (w: Wektor): string => {
  const klucz = `${w.id}${w.wariant ?? ''}`;
  if (klucz.startsWith('PO-21b')) return 'BR-DAN-012/S9'; // zdarzenia plus/minus/start/komunikat limitu/okno/zakup/„Oceń”: nigdy w trakcie pracy, na ofercie ani przy komunikacie limitu
  if (w.id === 'PO-17') return w.wariant === 'l' ? 'BR-DAN-012/S10' : 'BR-DAN-012/S13'; // dane o dniach, ostatnim dniu i limicie nieobecne albo złe: wątpliwość → nie prosimy; brak danych o oknie: S10
  return SCENARIUSZ[klucz] ?? SCENARIUSZ[w.id];
};

// PU-374: scenariusze drugiego momentu prośby o ocenę (katalog przypadków użycia).
describe('BR-DAN-012 P-1246 prośba o ocenę, drugi moment: czyProsicOOcene', () => {
  test.each(drugi.map((w) => [`${scenariusz(w)} P-1246 ${w.id}${w.wariant ?? ''}`, w] as const))('%s', (_nazwa, w) => {
    expect(czyProsicOOcene(w.wejscie)).toBe(w.oczekiwane);
  });

  test('BR-DAN-012/S5 BR-DAN-012/S7 P-1246 PO-12/PO-13: próg liczony ze stałej PROG_DNI_PROSBY (N prosi, N − 1 nie)', () => {
    expect(czyProsicOOcene({ ...wspolne.wejscie, dniZRobotka: PROG_DNI_PROSBY })).toBe(true);
    expect(czyProsicOOcene({ ...wspolne.wejscie, dniZRobotka: PROG_DNI_PROSBY - 1 })).toBe(false);
  });

  test('BR-DAN-012/S13 P-1246 PO-17: NaN, Infinity i −Infinity w liczbie dni → nie prosimy (wartości spoza JSON)', () => {
    for (const dni of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      expect(czyProsicOOcene({ ...wspolne.wejscie, dniZRobotka: dni })).toBe(false);
    }
  });

  test('BR-DAN-012/S13 BR-DAN-012/S10 BR-DAN-012/S15 P-1246 PO-17: limitWyczerpany i inneOkno muszą być dokładnie false (napis „false”, 0, null → nie prosimy)', () => {
    for (const pole of ['limitWyczerpany', 'inneOkno'] as const) {
      for (const wartosc of ['false', 0, null]) {
        expect(czyProsicOOcene({ ...wspolne.wejscie, [pole]: wartosc } as unknown as WejscieProsby)).toBe(false);
      }
    }
  });

  test('BR-DAN-012/S5 P-1246: funkcja nie zmienia wejścia drugiego momentu', () => {
    const wejscie: WejscieProsby = { ...wspolne.wejscie, ostatniaProsba: { wersja: '1.0.3', dzien: '2026-12-01' } };
    const kopia = JSON.parse(JSON.stringify(wejscie));
    expect(czyProsicOOcene(wejscie)).toBe(true);
    expect(wejscie).toEqual(kopia);
  });
});
