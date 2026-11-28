// FX2 R2 (KO-253, BR-LIC-017/S1 „wpisuje 57 → licznik pokazuje 57”): „Enter the row number” w trybie „rząd w trakcie”.
// Pole startuje od liczby z ekranu (rząd dzierganego, nie wartości skończonych), zapis = wpis − 1 (skończone), więc licznik pokazuje dokładnie wpisaną liczbę.
// Tryb „skończone” bez zmian. Prawdziwa baza, trasa „/formularz/wpisz” (jak wpisanie-trasa.test.tsx).
import React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { ustawZnaczenie } from '../../src/przypadki-uzycia/czesc';
import { czesc, licznik, projekt } from '../dane/pomocnicze/dane-wejsciowe';
import { kompozycjaTestowa } from '../dane/pomocnicze/kompozycja-licznika';
import { wykonaj } from '../dane/pomocnicze/srodowisko';

const mockRouter = { push: jest.fn(), replace: jest.fn(), back: jest.fn(), dismissTo: jest.fn() };
// eslint-disable-next-line @typescript-eslint/no-require-imports
jest.mock('expo-router', () => ({ useNavigation: () => (require('../narzedzia/expo-router-react-navigation') as typeof import('../narzedzia/expo-router-react-navigation')).useNavigation(), useRouter: () => mockRouter, useLocalSearchParams: () => ({ rodzaj: 'wpisz' }), useFocusEffect: (f: () => void) => { const R = require('react') as typeof import('react'); R.useEffect(f, [f]); } })); // useFocusEffect: patrz przypomnienia-trasa.test.tsx
let mockAplikacja: unknown;
jest.mock('../../src/kompozycja/Kontekst', () => ({ useAplikacja: () => mockAplikacja }));
// eslint-disable-next-line @typescript-eslint/no-require-imports
const EkranFormularza = (require('../../app/formularz/[rodzaj]') as { default: React.ComponentType }).default;

async function start(znaczenie: 'skonczone' | 'w_trakcie', skonczone: number) {
  const { s, k, j } = await kompozycjaTestowa();
  await wykonaj(s.baza, [projekt('p1', 'Sweter'), czesc('c1', 'p1', 'Przód'), ...licznik('l1', 'c1', skonczone)]);
  expect((await ustawZnaczenie(s.z, { licznikId: 'l1', znaczenie })).ok).toBe(true);
  await k.otworz('l1');
  mockAplikacja = { kontener: { z: s.z, j, porty: {}, dostep: { stan: () => ({ poziom: 'darmowa' }) } }, licznik: k, preferencje: {} };
  mockRouter.back.mockClear();
  render(<EkranFormularza />);
  await act(async () => { await new Promise((r) => setTimeout(r, 100)); });
  return { k };
}
const pole = () => screen.getByTestId('wpisz-wartosc-pole');
const wpisz = async (tekst: string) => {
  fireEvent.changeText(pole(), tekst);
  await act(async () => { fireEvent.press(screen.getByTestId('formularz-zapisz')); await new Promise((r) => setTimeout(r, 100)); });
};

describe('FX2 R2: „Enter the row number” w trybie „rząd w trakcie”', () => {
  test('pole startuje od liczby z ekranu (rząd dzierganego): 3 skończone → 4', async () => {
    await start('w_trakcie', 3);
    expect(pole().props.value).toBe('4');
  });
  test('BR-LIC-017/S1: wpis 57 → licznik pokazuje 57 (zapis 56 skończonych, dziergany 57)', async () => {
    const { k } = await start('w_trakcie', 3);
    await wpisz('57');
    await waitFor(() => expect(mockRouter.back).toHaveBeenCalled());
    const w = await k.widok();
    expect(w?.wartosc).toBe(56);
    expect(w && w.wartosc + 1).toBe(57);
  });
  test('podgląd mówi o wpisanym rzędzie, nie o kolejnym: wpis 57 → „row 57”', async () => {
    await start('w_trakcie', 3);
    fireEvent.changeText(pole(), '57');
    expect(screen.getByText('You’ll continue on row 57.')).toBeTruthy();
  });
  test('granica: wpis 1 → 0 skończonych (bez wartości ujemnych)', async () => {
    const { k } = await start('w_trakcie', 3);
    await wpisz('1');
    await waitFor(() => expect(mockRouter.back).toHaveBeenCalled());
    expect((await k.widok())?.wartosc).toBe(0);
  });
  test('granica: wpis 0 w „rząd w trakcie” to błąd formatu, nic się nie zapisuje', async () => {
    const { k } = await start('w_trakcie', 3);
    await wpisz('0');
    expect(screen.getByRole('alert')).toBeTruthy();
    expect(mockRouter.back).not.toHaveBeenCalled();
    expect((await k.widok())?.wartosc).toBe(3);
  });
  test('tryb „skończone” bez zmian: pole z liczbą skończonych (3), wpis 57 → 57', async () => {
    const { k } = await start('skonczone', 3);
    expect(pole().props.value).toBe('3');
    await wpisz('57');
    await waitFor(() => expect(mockRouter.back).toHaveBeenCalled());
    expect((await k.widok())?.wartosc).toBe(57);
  });
  test('tryb „skończone” bez zmian: podgląd „kolejny rząd” (wpis 57 → row 58), wpis 0 dozwolony', async () => {
    const { k } = await start('skonczone', 3);
    fireEvent.changeText(pole(), '57');
    expect(screen.getByText('You’ll continue on row 58.')).toBeTruthy();
    await wpisz('0');
    await waitFor(() => expect(mockRouter.back).toHaveBeenCalled());
    expect((await k.widok())?.wartosc).toBe(0);
  });
});
