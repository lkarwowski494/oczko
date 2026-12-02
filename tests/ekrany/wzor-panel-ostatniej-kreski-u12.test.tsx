// PU-372 (ZM-33, U12; ADR-0040 „Potwierdzenie”, P-1205): panel `e2e-wzor-ostatnia-kreska` na trasie „/wzor” pokazuje, czym stała się ostatnia nowa kreska zakreślacza w danych
// („kierunek=poziomo wysokosc=18”), bo kształtu pasa na nakładce PDFKit nie widać w drzewie XCUI. Build E2E: panel po pierwszym `onKreska`; build wydania (`diagnostykaE2e` = null, P-238): nie ma.
// Wzór: wzor-panel-skali-u13.test.tsx (prawdziwa baza i trasa, atrapa widoku natywnego). Dopisane przez 08 (IM2, P-1214).
import React from 'react';
import { View } from 'react-native';
import { act, render, screen, waitFor } from '@testing-library/react-native';
import { opisOstatniejKreski, PanelOstatniejKreski } from '../../src/kompozycja/e2e/ostatnia-kreska-stan';
import { czesc, licznik, plik, projekt, wzor } from '../dane/pomocnicze/dane-wejsciowe';
import { kompozycjaTestowa } from '../dane/pomocnicze/kompozycja-licznika';
import { czasWTle, wlozPlik, wykonaj } from '../dane/pomocnicze/srodowisko';

const mockRouter = { back: jest.fn(), replace: jest.fn(), push: jest.fn() };
jest.mock('expo-router', () => ({ useNavigation: () => (require('../narzedzia/expo-router-react-navigation') as typeof import('../narzedzia/expo-router-react-navigation')).useNavigation(), useRouter: () => mockRouter, useLocalSearchParams: () => ({}) }));
let mockAplikacja: unknown;
jest.mock('../../src/kompozycja/Kontekst', () => ({ useAplikacja: () => mockAplikacja }));

type Kreska = { kierunek: string; wysokosc: number; g?: number; h?: number; op?: number; oryg?: number };
type PropsWidoku = { onKreska?: (e: { nativeEvent: Kreska }) => void };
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
const zglos = (e: Kreska) => act(() => { mockWidok.onKreska?.({ nativeEvent: e }); });


test('PU-372 build E2E: przed pierwszą kreską panelu nie ma; po `onKreska` (U12-W1: fala → pas poziomy) „kierunek=poziomo wysokosc=18”; krótka → „bez_zmian”', async () => {
  mockTryb.paneleE2e = { PanelRozjazduZakreslen: () => null, PanelNotatekWzoru: () => null, PanelSkaliWzoru: () => null, PanelOstatniejKreski };
  mockTryb.diagnostykaE2e = mockTryb.paneleE2e;
  await start();
  render(<EkranWzoru />);
  await waitFor(() => expect(mockWidok.onKreska).toBeDefined());
  await ustal();
  expect(screen.queryByTestId('e2e-wzor-ostatnia-kreska')).toBeNull();
  zglos({ kierunek: 'poziomo', wysokosc: 18.2 });
  expect(screen.getByTestId('e2e-wzor-ostatnia-kreska').props.children).toBe('kierunek=poziomo wysokosc=18');
  zglos({ kierunek: 'bez_zmian', wysokosc: 21.6 });
  expect(screen.getByTestId('e2e-wzor-ostatnia-kreska').props.children).toBe('kierunek=bez_zmian wysokosc=22');
});
test('PU-372 build wydania: `diagnostykaE2e` = null — panelu nie ma także po `onKreska`', async () => {
  mockTryb.paneleE2e = null;
  mockTryb.diagnostykaE2e = null;
  await start();
  render(<EkranWzoru />);
  await waitFor(() => expect(mockWidok.onKreska).toBeDefined());
  await ustal();
  zglos({ kierunek: 'poziomo', wysokosc: 18 });
  expect(screen.queryByTestId('e2e-wzor-ostatnia-kreska')).toBeNull();
});
test('PU-372 opis panelu: kierunek z widoku (poziomo, pionowo, ukos, bez_zmian), wysokość obrysu zaokrąglona do pt', () => {
  expect(opisOstatniejKreski({ kierunek: 'pionowo', wysokosc: 240.4 })).toBe('kierunek=pionowo wysokosc=240');
  expect(opisOstatniejKreski({ kierunek: 'ukos', wysokosc: 99.5 })).toBe('kierunek=ukos wysokosc=100');
});

test('IM3 (KO-275, PU-292 „wysokosc=8”): opis niesie grubość g i wysokość h punktu wzorcowego, jego krycie i wysokość obrysu kreski przed prostowaniem; stare zdarzenie bez tych pól — format bez zmian', () => {
  expect(opisOstatniejKreski({ kierunek: 'poziomo', wysokosc: 8.4, g: 18, h: 7.6, op: 0.04, oryg: 20.2 })).toBe('kierunek=poziomo wysokosc=8 g=18 h=8 op=0.04 oryg=20');
  expect(opisOstatniejKreski({ kierunek: 'bez_zmian', wysokosc: 21.6 })).toBe('kierunek=bez_zmian wysokosc=22');
});
