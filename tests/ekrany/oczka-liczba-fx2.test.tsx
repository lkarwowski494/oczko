// FX2 R3 (KO-253, regresja ZM-21): ekran licznika oczek pokazuje liczbę skończonych także przy zapisanym znaczeniu „w_trakcie” (obrona wyświetlania;
// stanEkranu mapuje oczka na „skonczone” — licznik-oczek.test.tsx). 5 oczek → „5”, nie „6”.
import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { Licznik } from '../../src/ekrany/Licznik';
import { Dzis, type DaneDzis } from '../../src/ekrany/Dzis';
import type { Tlumacz } from '../../src/ekrany/wspolne';
import { atrapaHaptyki, plusOk, stanLicznika, tEn, wywolaniaLicznika } from './pomoc';

jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({ __esModule: true, default: () => ({ width: 402, height: 874, scale: 3, fontScale: 1 }) }));
let t: Tlumacz;
beforeAll(async () => { t = await tEn(); });
const DANE: DaneDzis = { data: 'Thursday, November 5', tydzien: [], pustyTydzien: true, dni: { zostalo: 3, limit: 5, miesiac: 'November' }, wToku: 3, miejsce: 'licznik', rzedyDzis: 4, coDalej: null };
const stan = () => stanLicznika({ rodzaj: 'oczka', projekt: 'Mist Sweater', czesc: 'Left sleeve', skonczone: 5, dziergany: 6, znaczenie: 'w_trakcie', cel: null });

test('Licznik: oczka z zapisanym „w_trakcie”: liczba 5 („stitches”), nie 6', () => {
  render(<Licznik stan={stan()} t={t} oglos={jest.fn()} haptyka={atrapaHaptyki()} {...wywolaniaLicznika()} />);
  expect(screen.getByTestId('licznik-wartosc').props.accessibilityLabel).toBe('5');
  expect(screen.getByText('stitches')).toBeTruthy();
});
test('Dziś: karta oczek z zapisanym „w_trakcie”: liczba 5, nie 6', () => {
  render(<Dzis stan={stan()} dane={DANE} t={t} oglos={jest.fn()} haptyka={atrapaHaptyki()} naPlus={jest.fn(async () => plusOk(6))} naCofnijSerie={jest.fn()} naOferty={jest.fn()}
    naKontynuuj={jest.fn()} naWybierzProjekt={jest.fn()} naUstawienia={jest.fn()} naKafel={jest.fn()} />);
  expect(screen.getByTestId('dzis-wartosc')).toHaveTextContent('5');
  expect(screen.getByText('stitches')).toBeTruthy();
});
