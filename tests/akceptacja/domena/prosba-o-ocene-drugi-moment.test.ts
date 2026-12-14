// Test oczekujący (DS-02): drugi moment prośby o ocenę (1.0.4, P-1246, P-1253; BR-DAN-012). Rola 05 (AR5, 2026-12-14); rola 08 przenosi go do tests/domena/prosba-o-ocene.test.ts
// w commicie, który go zazielenia (jedna lista wektorów: `wektory` + `wektory_drugi_moment`).
// Wyrocznia: docs/architektura/wektory-prosby-o-ocene.json, klucz `wektory_drugi_moment` (PO-12–PO-27); kontrakt: docs/architektura/moduly.md „Prośba o ocenę”.
// Czerwień z właściwego powodu: dopóki bramka nie rozpoznaje `wejscie_na_spokojny_ekran` (PO-12 = true), każdy przypadek pada na znaczniku — także te, które
// stara funkcja przypadkiem zgadza na `false`.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PROG_DNI_PROSBY } from '../../../src/konfiguracja';
import type { CzyProsicOOcene, WejscieProsby } from '../../../src/domena/ocena';
import { niezaimplementowane } from '../../../src/domena/zaslepka';

type Wektor = { id: string; wariant?: string; opis: string; wejscie: WejscieProsby; oczekiwane: boolean };
const { wektory_drugi_moment: wektory } = JSON.parse(readFileSync(join(__dirname, '../../../docs/architektura/wektory-prosby-o-ocene.json'), 'utf8')) as { wektory_drugi_moment: Wektor[] };

const modul = jest.requireActual('../../../src/domena/ocena') as { czyProsicOOcene?: CzyProsicOOcene };
const czyProsicOOcene: CzyProsicOOcene = modul.czyProsicOOcene ?? (() => niezaimplementowane('P-1246 czyProsicOOcene'));
const wspolne = wektory.find((w) => w.id === 'PO-12' && !w.wariant)!;
const wymagajDrugiegoMomentu = (): void => {
  if (czyProsicOOcene(wspolne.wejscie) !== true) niezaimplementowane('P-1246 drugi moment prośby o ocenę (wejscie_na_spokojny_ekran, PO-12)');
};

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

describe('BR-DAN-012 P-1246 prośba o ocenę, drugi moment: czyProsicOOcene', () => {
  test.each(wektory.map((w) => [`${scenariusz(w)} P-1246 ${w.id}${w.wariant ?? ''}`, w] as const))('%s', (_nazwa, w) => {
    wymagajDrugiegoMomentu();
    expect(czyProsicOOcene(w.wejscie)).toBe(w.oczekiwane);
  });

  test('BR-DAN-012/S5 BR-DAN-012/S7 P-1246 PO-12/PO-13: próg liczony ze stałej PROG_DNI_PROSBY (N prosi, N − 1 nie)', () => {
    wymagajDrugiegoMomentu();
    expect(czyProsicOOcene({ ...wspolne.wejscie, dniZRobotka: PROG_DNI_PROSBY })).toBe(true);
    expect(czyProsicOOcene({ ...wspolne.wejscie, dniZRobotka: PROG_DNI_PROSBY - 1 })).toBe(false);
  });

  test('BR-DAN-012/S13 P-1246 PO-17: NaN, Infinity i −Infinity w liczbie dni → nie prosimy (wartości spoza JSON)', () => {
    wymagajDrugiegoMomentu();
    for (const dni of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      expect(czyProsicOOcene({ ...wspolne.wejscie, dniZRobotka: dni })).toBe(false);
    }
  });

  test('BR-DAN-012/S13 BR-DAN-012/S10 BR-DAN-012/S15 P-1246 PO-17: limitWyczerpany i inneOkno muszą być dokładnie false (napis „false”, 0, null → nie prosimy)', () => {
    wymagajDrugiegoMomentu();
    for (const pole of ['limitWyczerpany', 'inneOkno'] as const) {
      for (const wartosc of ['false', 0, null]) {
        expect(czyProsicOOcene({ ...wspolne.wejscie, [pole]: wartosc } as unknown as WejscieProsby)).toBe(false);
      }
    }
  });

  test('BR-DAN-012/S5 P-1246: funkcja nie zmienia wejścia drugiego momentu', () => {
    wymagajDrugiegoMomentu();
    const wejscie: WejscieProsby = { ...wspolne.wejscie, ostatniaProsba: { wersja: '1.0.3', dzien: '2026-12-01' } };
    const kopia = JSON.parse(JSON.stringify(wejscie));
    expect(czyProsicOOcene(wejscie)).toBe(true);
    expect(wejscie).toEqual(kopia);
  });
});
