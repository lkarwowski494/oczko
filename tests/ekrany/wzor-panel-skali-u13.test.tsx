// PU-371 (ZM-34, U13; ADR-0041, P-1205): panel `e2e-wzor-skala` na trasie „/wzor” pokazuje decyzję skali widoku natywnego („tryb=szerokosc szer_strony=890 szer_obszaru=890
// rowne=tak zapis=brak”), żeby scenariusz iPada odczytał skalę PDFKit niewidoczną dla XCUI. Build E2E: panel po pierwszym `onSkala`; build wydania (`diagnostykaE2e` = null, P-238): nie ma.
// Wzór: wzor-panel-rozjazdu-zakreslen-za1.test.tsx (prawdziwa baza i trasa, atrapa widoku natywnego). Dopisane przez 08 (IM1, P-1213).
import React from 'react';
import { View } from 'react-native';
import { act, render, screen, waitFor } from '@testing-library/react-native';
import { opisSkaliWzoru, PanelSkaliWzoru } from '../../src/kompozycja/e2e/skala-wzoru-stan';
import { czesc, licznik, plik, projekt, wzor } from '../dane/pomocnicze/dane-wejsciowe';
import { kompozycjaTestowa } from '../dane/pomocnicze/kompozycja-licznika';
import { czasWTle, wlozPlik, wykonaj } from '../dane/pomocnicze/srodowisko';

const mockRouter = { back: jest.fn(), replace: jest.fn(), push: jest.fn() };
jest.mock('expo-router', () => ({ useNavigation: () => (require('../narzedzia/expo-router-react-navigation') as typeof import('../narzedzia/expo-router-react-navigation')).useNavigation(), useRouter: () => mockRouter, useLocalSearchParams: () => ({}) }));
let mockAplikacja: unknown;
jest.mock('../../src/kompozycja/Kontekst', () => ({ useAplikacja: () => mockAplikacja }));

type Skala = { tryb: string; szerStrony: number; szerObszaru: number; zapis: string };
type PropsWidoku = { onSkala?: (e: { nativeEvent: Skala }) => void };
let mockWidok: PropsWidoku = {};
const mockReact = React; // jest.mock podnosi fabrykę nad importy: odwołania muszą mieć prefiks mock
const mockRn = { View };
jest.mock('../../modules/oczko-wzor', () => ({
  WidokWzoruNatywny: (p: PropsWidoku) => { mockWidok = p; return mockReact.createElement(mockRn.View, { testID: 'wzor-pdf' }); },
}));
const mockTryb: { paneleE2e: unknown; diagnostykaE2e: unknown; szerokoscOknaE2e: () => number | null } = { paneleE2e: null, diagnostykaE2e: null, szerokoscOknaE2e: () => null };
jest.mock('../../src/platforma/tryb-e2e', () => mockTryb);
// eslint-disable-next-line @typescript-eslint/no-require-imports
const EkranWzoru = (require('../../app/wzor') as { default: React.ComponentType }).default;

const PDF = Buffer.from('%PDF-1.4\n1 0 obj << /Type /Catalog >> endobj\ntrailer << /Root 1 0 R >>\n%%EOF\n');

async function start() {
  const { s, k, j } = await kompozycjaTestowa();
  const h = wlozPlik(s.magazyn, PDF, 'pdf');
  await wykonaj(s.baza, [projekt('p1', 'Sweter'), czesc('c1', 'p1', 'Przód'), ...licznik('l1', 'c1', 45), plik(h, 'pdf', PDF.length), wzor('w1', 'p1', h)]);
  await k.otworz('l1');
  const zw = { ...s.z, konwersja: { naPdf: jest.fn(), sprawdzPdf: jest.fn() }, czasWTle };
  mockAplikacja = { kontener: { z: s.z, j, wzor: { z: zw, k: { odswiezMigawke: async () => undefined, stan: () => ({ czekaSiec: [] }), naZmiane: () => () => undefined }, platforma: { skanerDostepny: () => false, wklej: async () => null } } }, licznik: k };
}
const ustal = async () => { for (let i = 0; i < 3; i += 1) await act(async () => { await new Promise((r) => setTimeout(r, 20)); }); }; // asynchroniczne odczyty trasy (wskazówka znacznika) kończą się przed zdarzeniem
const zglos = (e: Skala) => act(() => { mockWidok.onSkala?.({ nativeEvent: e }); });


test('PU-371 build E2E: przed decyzją skali panelu nie ma; po `onSkala` (SK-01: iPad poziomo) „tryb=szerokosc … rowne=tak zapis=brak”; po geście — krotność', async () => {
  mockTryb.paneleE2e = { PanelRozjazduZakreslen: () => null, PanelNotatekWzoru: () => null, PanelSkaliWzoru };
  mockTryb.diagnostykaE2e = mockTryb.paneleE2e;
  await start();
  render(<EkranWzoru />);
  await waitFor(() => expect(mockWidok.onSkala).toBeDefined());
  await ustal();
  expect(screen.queryByTestId('e2e-wzor-skala')).toBeNull();
  zglos({ tryb: 'szerokosc', szerStrony: 890.2, szerObszaru: 890, zapis: 'brak' });
  expect(screen.getByTestId('e2e-wzor-skala').props.children).toBe('tryb=szerokosc szer_strony=890 szer_obszaru=890 rowne=tak zapis=brak');
  zglos({ tryb: 'osoby', szerStrony: 1200, szerObszaru: 890, zapis: '1.800' });
  expect(screen.getByTestId('e2e-wzor-skala').props.children).toBe('tryb=osoby szer_strony=1200 szer_obszaru=890 rowne=nie zapis=1.800');
});
test('PU-371 build wydania: `diagnostykaE2e` = null — panelu nie ma także po `onSkala`', async () => {
  mockTryb.paneleE2e = null;
  mockTryb.diagnostykaE2e = null;
  await start();
  render(<EkranWzoru />);
  await waitFor(() => expect(mockWidok.onSkala).toBeDefined());
  await ustal();
  zglos({ tryb: 'szerokosc', szerStrony: 890, szerObszaru: 890, zapis: 'brak' });
  expect(screen.queryByTestId('e2e-wzor-skala')).toBeNull();
});
test('PU-371 opis panelu: „rowne” w granicy 2 pt (szkielet 07), poza nią „nie”; szerokości zaokrąglone', () => {
  expect(opisSkaliWzoru({ tryb: 'szerokosc', szerStrony: 892, szerObszaru: 890, zapis: 'brak' })).toBe('tryb=szerokosc szer_strony=892 szer_obszaru=890 rowne=tak zapis=brak');
  expect(opisSkaliWzoru({ tryb: 'systemowa', szerStrony: 515.4, szerObszaru: 890, zapis: 'brak' })).toBe('tryb=systemowa szer_strony=515 szer_obszaru=890 rowne=nie zapis=brak');
});
