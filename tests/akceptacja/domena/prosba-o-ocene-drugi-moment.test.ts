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

describe('BR-DAN-012 P-1246 prośba o ocenę, drugi moment: czyProsicOOcene', () => {
  test.each(wektory.map((w) => [`${w.id}${w.wariant ?? ''}`, w] as const))('BR-DAN-012 P-1246 %s', (_id, w) => {
    wymagajDrugiegoMomentu();
    expect(czyProsicOOcene(w.wejscie)).toBe(w.oczekiwane);
  });

  test('BR-DAN-012 P-1246 PO-12/PO-13: próg liczony ze stałej PROG_DNI_PROSBY (N prosi, N − 1 nie)', () => {
    wymagajDrugiegoMomentu();
    expect(czyProsicOOcene({ ...wspolne.wejscie, dniZRobotka: PROG_DNI_PROSBY })).toBe(true);
    expect(czyProsicOOcene({ ...wspolne.wejscie, dniZRobotka: PROG_DNI_PROSBY - 1 })).toBe(false);
  });

  test('BR-DAN-012 P-1246 PO-17: NaN, Infinity i −Infinity w liczbie dni → nie prosimy (wartości spoza JSON)', () => {
    wymagajDrugiegoMomentu();
    for (const dni of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      expect(czyProsicOOcene({ ...wspolne.wejscie, dniZRobotka: dni })).toBe(false);
    }
  });

  test('BR-DAN-012 P-1246 PO-17: limitWyczerpany i inneOkno muszą być dokładnie false (napis „false”, 0, null → nie prosimy)', () => {
    wymagajDrugiegoMomentu();
    for (const pole of ['limitWyczerpany', 'inneOkno'] as const) {
      for (const wartosc of ['false', 0, null]) {
        expect(czyProsicOOcene({ ...wspolne.wejscie, [pole]: wartosc } as unknown as WejscieProsby)).toBe(false);
      }
    }
  });

  test('BR-DAN-012 P-1246: funkcja nie zmienia wejścia drugiego momentu', () => {
    wymagajDrugiegoMomentu();
    const wejscie: WejscieProsby = { ...wspolne.wejscie, ostatniaProsba: { wersja: '1.0.3', dzien: '2026-12-01' } };
    const kopia = JSON.parse(JSON.stringify(wejscie));
    expect(czyProsicOOcene(wejscie)).toBe(true);
    expect(wejscie).toEqual(kopia);
  });
});
