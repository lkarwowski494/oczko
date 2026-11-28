// FX2 R1 (KO-253, regresja ZM-21, PU-353, scen. 123; docs/design/1-0-2.md U3): karta „Dziś” w trybie „rząd w trakcie” pokazuje liczbę z ekranu
// (rząd, nad którym pracujesz) z podpisem „current row”; nigdy „row” ani „rows done” (to podpisy liczby skończonych).
import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { Dzis, type DaneDzis, type PropsDzis } from '../../src/ekrany/Dzis';
import type { Tlumacz } from '../../src/ekrany/wspolne';
import { atrapaHaptyki, plusOk, stanLicznika, tEn } from './pomoc';

let t: Tlumacz;
beforeAll(async () => { t = await tEn(); });
const DANE: DaneDzis = { data: 'Thursday, November 5', tydzien: [], pustyTydzien: true, dni: { zostalo: 3, limit: 5, miesiac: 'November' }, wToku: 3, miejsce: 'licznik', rzedyDzis: 4, coDalej: null };
function pokaz(stan: PropsDzis['stan']) {
  render(<Dzis stan={stan} dane={DANE} t={t} oglos={jest.fn()} haptyka={atrapaHaptyki()} naPlus={jest.fn(async () => plusOk(43))} naCofnijSerie={jest.fn()} naOferty={jest.fn()}
    naKontynuuj={jest.fn()} naWybierzProjekt={jest.fn()} naUstawienia={jest.fn()} naKafel={jest.fn()} />);
}

describe('„Dziś”: karta w trybie „rząd w trakcie” (FX2 R1)', () => {
  test('pierwszy licznik, w_trakcie, skończone 0: „1” + „current row” (nie „1 row”)', () => {
    pokaz(stanLicznika({ projekt: null, czesc: null, skonczone: 0, dziergany: 1, znaczenie: 'w_trakcie' }));
    expect(screen.getByTestId('dzis-wartosc')).toHaveTextContent('1');
    expect(screen.getByText('current row')).toBeTruthy();
    expect(screen.queryByText('row')).toBeNull();
  });
  test('karta projektu, w_trakcie, skończone 1: „2” + „current row”, bez „rows done”', () => {
    pokaz(stanLicznika({ projekt: 'Harbor Sweater', czesc: 'Left sleeve', skonczone: 1, dziergany: 2, znaczenie: 'w_trakcie' }));
    expect(screen.getByTestId('dzis-wartosc')).toHaveTextContent('2');
    expect(screen.getByText('current row')).toBeTruthy();
    expect(screen.queryByText(/rows? done/)).toBeNull();
  });
  test('tryb „skończone” bez zmian: karta projektu „1 row done”, pierwszy licznik „0 rows”', () => {
    pokaz(stanLicznika({ projekt: 'Harbor Sweater', czesc: 'Left sleeve', skonczone: 1, dziergany: 2, znaczenie: 'skonczone' }));
    expect(screen.getByTestId('dzis-wartosc')).toHaveTextContent('1');
    expect(screen.getByText('row done')).toBeTruthy();
    expect(screen.queryByText('current row')).toBeNull();
  });
  test('tryb „skończone”: pierwszy licznik pokazuje „0” z podpisem liczby skończonych', () => {
    pokaz(stanLicznika({ projekt: null, czesc: null, skonczone: 0, dziergany: 1, znaczenie: 'skonczone' }));
    expect(screen.getByTestId('dzis-wartosc')).toHaveTextContent('0');
    expect(screen.queryByText('current row')).toBeNull();
  });
});
