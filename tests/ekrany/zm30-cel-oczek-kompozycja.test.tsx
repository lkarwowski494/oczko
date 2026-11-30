// R1 z TQ2 (docs/jakosc/tq2-testy.md): kompozycja ekranu licznika z celem liczby oczek (ZM-30, U8-A; PU-367, PU-369) — dopisane przez 08 (IM1, P-1209).
// Ścieżka jak w aplikacji: zapis z arkusza „Ustawienia licznika” (`zapiszUstawieniaLicznika`, app/formularz/[rodzaj].tsx) → baza (node:sqlite, migracje aplikacji) →
// `widokLicznika` → `stanEkranu` → ekran licznika „48 / 64”. Wyrocznia: projekt 04 P-1193 (teksty en, testID) i ADR-0039 (cel tylko dla „Oczka”), nie kod.
import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { Licznik } from '../../src/ekrany/Licznik';
import { stanEkranu, type Jezyk } from '../../src/kompozycja/licznik';
import { zapiszUstawieniaLicznika } from '../../src/kompozycja/licznik-ustawienia';
import { widokLicznika } from '../../src/przypadki-uzycia/widok-licznika';
import { czesc, licznik, projekt } from '../dane/pomocnicze/dane-wejsciowe';
import { DOBA, T0, jeden, przygotuj, wykonaj } from '../dane/pomocnicze/srodowisko';
import { atrapaHaptyki, tEn, wywolaniaLicznika } from './pomoc';

let j: Jezyk;
beforeAll(async () => { j = { t: await tEn(), jezyk: () => 'en-US', zegar24h: () => false }; });
jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({ __esModule: true, default: () => ({ width: 390, height: 844, scale: 3, fontScale: 1 }) }));
const TERAZ = T0 + 2 * DOBA;

async function zLicznikami() {
  const s = await przygotuj();
  await wykonaj(s.baza, [projekt('p1', 'Sweter'), czesc('c1', 'p1', 'Przód'), ...licznik('lo', 'c1', 48, { rodzaj: 'oczka' }), ...licznik('lr', 'c1', 10, { rodzaj: 'rzedy', kolejnosc: 2 })]);
  return s;
}
async function widok(s: Awaited<ReturnType<typeof przygotuj>>, id: string) {
  const w = await widokLicznika(s.z, { licznikId: id });
  if (!w.ok) throw new Error(w.powod);
  return w.wartosc;
}
const pokaz = (w: Awaited<ReturnType<typeof widok>>) => render(<Licznik stan={stanEkranu(w, { j, dzis: '2026-10-24', terazMs: TERAZ, strefa: 'Europe/Warsaw', baner: null, wibracje: true })}
  t={j.t} oglos={jest.fn()} haptyka={atrapaHaptyki()} {...wywolaniaLicznika()} />);

test('ZM-30 PU-369 (kompozycja): arkusz licznika oczek → cel 64 w bazie → licznik „48 / 64”, VoiceOver „48 of 64 stitches”; krok i podpowiedź zapisane jak dotąd', async () => {
  const s = await zLicznikami();
  const przed = await widok(s, 'lo');
  expect(przed.celOczek).toBeNull();
  expect(await zapiszUstawieniaLicznika(s.z, przed, { krok: 2, podpowiedzMin: null, celOczek: 64 })).toMatchObject({ ok: true });
  expect(await jeden(s.baza, 'SELECT krok, cel_oczek FROM licznik WHERE id = ?', ['lo'])).toEqual({ krok: 2, cel_oczek: 64 });
  const po = await widok(s, 'lo');
  expect(po.celOczek).toBe(64);
  pokaz(po);
  expect(screen.getByTestId('licznik-cel-oczek')).toHaveTextContent('/ 64');
  expect(screen.getByLabelText('48 of 64 stitches')).toBeTruthy();
  screen.unmount();
  // wyczyszczenie pola → brak celu → licznik jak dziś
  expect(await zapiszUstawieniaLicznika(s.z, po, { krok: 2, podpowiedzMin: null, celOczek: null })).toMatchObject({ ok: true });
  pokaz(await widok(s, 'lo'));
  expect(screen.queryByTestId('licznik-cel-oczek')).toBeNull();
});

test('ZM-30 PU-368 (kompozycja): licznik rzędów — zapis arkusza nie ustawia celu (pola nie ma), krok zapisany', async () => {
  const s = await zLicznikami();
  const w = await widok(s, 'lr');
  expect(await zapiszUstawieniaLicznika(s.z, w, { krok: 2, podpowiedzMin: null, celOczek: 64 })).toMatchObject({ ok: true });
  expect(await jeden(s.baza, 'SELECT krok, cel_oczek FROM licznik WHERE id = ?', ['lr'])).toEqual({ krok: 2, cel_oczek: null });
});
