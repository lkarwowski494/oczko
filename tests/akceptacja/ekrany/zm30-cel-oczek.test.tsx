// PU-Z13, PU-Z14, PU-Z15 (katalog: „Oczekujące 1.0.3”). ZM-30 (U8-A, F-04; projekt 04 P-1193, `docs/design/1-0-3.md` § U8-A i „Klucze i18n”, makiety u8-*):
// pole „Ile oczek ma być” ⟦Target stitch count⟧ w „Dodaj licznik” (tylko przy „Oczka”) i w „Ustawienia licznika” (pierwsze pole); na liczniku „48 / 64”,
// przy równości „Count matches”, powyżej „2 stitches too many”; bez celu licznik jak dziś; etykiety VoiceOver „48 of 64 stitches…”.
// Wyrocznia: teksty en z tabeli kluczy 04 i testID-propozycje 04 (`formularz-cel-oczek`, `licznik-cel-oczek`, `licznik-cel-oczek-stan`), nie kod.
// Kształt nowych propsów i pól stanu (`celOczek` w stanie licznika i w zapisie formularzy, `rodzaj` w UstawieniaLicznika) to propozycja 07 (P-1202) — 08 może je nazwać
// inaczej i dopasować wywołanie; asercje (testID, teksty en, wartość zapisu) zostają.
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Licznik, type StanEkranuLicznika } from '../../../src/ekrany/Licznik';
import { FormularzLicznika } from '../../../src/ekrany/FormularzeProjektu';
import { UstawieniaLicznika } from '../../../src/ekrany/UstawieniaLicznika';
import type { Tlumacz } from '../../../src/ekrany/wspolne';
import { atrapaHaptyki, stanLicznika, tEn, wywolaniaLicznika } from '../../ekrany/pomoc';

let t: Tlumacz;
beforeAll(async () => { t = await tEn(); });
jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({ __esModule: true, default: () => ({ width: 390, height: 844, scale: 3, fontScale: 1 }) }));

const licznikOczek = (skonczone: number, z: Record<string, unknown>) => render(<Licznik stan={stanLicznika({ rodzaj: 'oczka', skonczone, dziergany: skonczone + 1, ...z } as Partial<StanEkranuLicznika>)} t={t} oglos={jest.fn()} haptyka={atrapaHaptyki()}
  {...wywolaniaLicznika()} naNotatka={jest.fn()} naCel={jest.fn()} naWzor={jest.fn()} naProjekt={jest.fn()} naWstecz={jest.fn()} />);
const formularz = () => {
  const naZapisz = jest.fn(async () => ({ ok: true as const, wartosc: undefined }));
  render(<FormularzLicznika t={t} czesci={[{ id: 'c1', nazwa: 'Front' }]} domyslnaCzesc="c1" naZapisz={naZapisz} naAnuluj={jest.fn()} />);
  return naZapisz;
};
const Ustawienia = UstawieniaLicznika as unknown as React.ComponentType<Record<string, unknown>>;
const ustawienia = (rodzaj: 'oczka' | 'rzedy', celOczek: number | null) => {
  const naZapisz = jest.fn();
  render(<Ustawienia t={t} rodzaj={rodzaj} celOczek={celOczek} krok={1} podpowiedzMin={null} naZapisz={naZapisz} naAnuluj={jest.fn()} />);
  return naZapisz;
};

describe('ZM-30 „Dodaj licznik” → „Ile oczek ma być” (P-1193)', () => {
  test('ZM-30 PU-Z13: po wyborze „Stitches” pole `formularz-cel-oczek` z etykietą, podpisem i „Optional”; 64 → zapis z celOczek 64', async () => {
    const naZapisz = formularz();
    expect(screen.queryByTestId('formularz-cel-oczek')).toBeNull(); // domyślnie „Rows”: pola nie ma
    fireEvent.press(screen.getByTestId('wybor-rodzaj-oczka'));
    const pole = screen.getByTestId('formularz-cel-oczek');
    expect(screen.getByText('Target stitch count')).toBeTruthy();
    expect(screen.getByText('The number from your pattern. The counter shows whether your count matches.')).toBeTruthy();
    expect(pole.props.placeholder).toBe('Optional');
    expect(pole.props.keyboardType).toBe('number-pad');
    fireEvent.changeText(pole, '64');
    fireEvent.press(screen.getByTestId('formularz-zapisz'));
    expect(naZapisz).toHaveBeenCalledWith(expect.objectContaining({ rodzaj: 'oczka', celOczek: 64 }));
  });
  test('ZM-30 PU-Z13: puste pole i „0” → zapis bez celu (null), bez komunikatu błędu; wklejone „64 sts” → 64 (cyfry z tekstu)', async () => {
    for (const [wpis, oczekiwany] of [['', null], ['0', null], ['64 sts', 64]] as const) {
      const naZapisz = formularz();
      fireEvent.press(screen.getByTestId('wybor-rodzaj-oczka'));
      fireEvent.changeText(screen.getByTestId('formularz-cel-oczek'), wpis);
      fireEvent.press(screen.getByTestId('formularz-zapisz'));
      expect({ wpis, zapis: (naZapisz.mock.calls.at(-1) as unknown[] | undefined)?.[0] }).toEqual({ wpis, zapis: expect.objectContaining({ celOczek: oczekiwany }) });
      screen.unmount();
    }
  });
  test('ZM-30 PU-Z14: przełączenie na „Rows” chowa pole; wpisany cel nie trafia do zapisu licznika rzędów', async () => {
    const naZapisz = formularz();
    fireEvent.press(screen.getByTestId('wybor-rodzaj-oczka'));
    fireEvent.changeText(screen.getByTestId('formularz-cel-oczek'), '64');
    fireEvent.press(screen.getByTestId('wybor-rodzaj-rzedy'));
    expect(screen.queryByTestId('formularz-cel-oczek')).toBeNull();
    fireEvent.press(screen.getByTestId('formularz-zapisz'));
    const zapis = (naZapisz.mock.calls.at(-1) as unknown[] | undefined)?.[0] as Record<string, unknown> | undefined;
    expect(zapis).toMatchObject({ rodzaj: 'rzedy' });
    expect(zapis?.celOczek ?? null).toBeNull();
    // kontrola: przy „Stitches” ten sam wpis trafia do zapisu (inaczej test przechodzi przed kodem)
    fireEvent.press(screen.getByTestId('wybor-rodzaj-oczka'));
    fireEvent.changeText(screen.getByTestId('formularz-cel-oczek'), '64');
    fireEvent.press(screen.getByTestId('formularz-zapisz'));
    expect(naZapisz).toHaveBeenLastCalledWith(expect.objectContaining({ celOczek: 64 }));
  });
});

describe('ZM-30 „Counter settings” → cel (P-1102, P-1193)', () => {
  test('ZM-30 PU-Z15: licznik oczek — pole celu jest pierwsze (nad „Step”), z zapisanym 64; wyczyszczenie → zapis z celOczek null', () => {
    const naZapisz = ustawienia('oczka', 64);
    const pole = screen.getByTestId('formularz-cel-oczek');
    expect(pole.props.value).toBe('64');
    const teksty = screen.UNSAFE_root.findAll((n) => typeof n.props?.children === 'string').map((n) => n.props.children as string);
    expect(teksty.indexOf('Target stitch count')).toBeGreaterThanOrEqual(0);
    expect(teksty.indexOf('Target stitch count')).toBeLessThan(teksty.indexOf('Step'));
    fireEvent.changeText(pole, '');
    fireEvent.press(screen.getByTestId('formularz-zapisz'));
    expect(naZapisz).toHaveBeenCalledWith(expect.objectContaining({ celOczek: null }));
  });
  test('ZM-30 PU-Z15: licznik oczek bez celu — wpis 64 → zapis z celOczek 64', () => {
    const naZapisz = ustawienia('oczka', null);
    fireEvent.changeText(screen.getByTestId('formularz-cel-oczek'), '64');
    fireEvent.press(screen.getByTestId('formularz-zapisz'));
    expect(naZapisz).toHaveBeenCalledWith(expect.objectContaining({ celOczek: 64 }));
  });
  test('ZM-30 PU-Z14: licznik rzędów — arkusz bez pola celu (bez zmian wobec 1.0.2) [ZIELONY-OK: strażnik regresji — arkusz rzędów 1.0.2 nie ma pola i ma go nie dostać]', () => {
    ustawienia('rzedy', null);
    expect(screen.getByText('Step')).toBeTruthy(); // kontrola: arkusz się wyrenderował
    expect(screen.queryByTestId('formularz-cel-oczek')).toBeNull();
    expect(screen.queryByText('Target stitch count')).toBeNull();
  });
});

describe('ZM-30 licznik z celem: „48 / 64”, zgodność, różnica (P-1193, SP-05)', () => {
  test('ZM-30 PU-Z13: 48 przy celu 64 → cząstka „/ 64” (`licznik-cel-oczek`), bez wiersza stanu; VoiceOver „48 of 64 stitches”', () => {
    licznikOczek(48, { celOczek: 64 });
    expect(screen.getByTestId('licznik-cel-oczek')).toHaveTextContent('/ 64');
    expect(screen.queryByTestId('licznik-cel-oczek-stan')).toBeNull();
    expect(screen.getByLabelText('48 of 64 stitches')).toBeTruthy();
  });
  test('ZM-30 PU-Z13: 64 przy celu 64 → „Count matches” (`licznik-cel-oczek-stan`); VoiceOver „64 of 64 stitches. Count matches”', () => {
    licznikOczek(64, { celOczek: 64 });
    expect(screen.getByTestId('licznik-cel-oczek-stan')).toHaveTextContent('Count matches');
    expect(screen.getByLabelText('64 of 64 stitches. Count matches')).toBeTruthy();
  });
  test('ZM-30 PU-Z13: 66 → „2 stitches too many”, 65 → „1 stitch too many” (formy CLDR en); VoiceOver z różnicą', () => {
    licznikOczek(66, { celOczek: 64 });
    expect(screen.getByTestId('licznik-cel-oczek-stan')).toHaveTextContent('2 stitches too many');
    expect(screen.getByLabelText('66 of 64 stitches. 2 stitches too many')).toBeTruthy();
    screen.unmount();
    licznikOczek(65, { celOczek: 64 });
    expect(screen.getByTestId('licznik-cel-oczek-stan')).toHaveTextContent('1 stitch too many');
  });
  test('ZM-30 PU-Z13: bez celu licznik jak dziś; licznik rzędów z celem w bazie (np. z kopii) też bez porównania (CE-06)', () => {
    licznikOczek(48, { celOczek: null });
    expect(screen.getByTestId('licznik-wartosc')).toBeTruthy(); // kontrola: licznik się wyrenderował
    expect(screen.queryByTestId('licznik-cel-oczek')).toBeNull();
    expect(screen.queryByTestId('licznik-cel-oczek-stan')).toBeNull();
    screen.unmount();
    licznikOczek(48, { celOczek: 64, rodzaj: 'rzedy' });
    expect(screen.queryByTestId('licznik-cel-oczek')).toBeNull();
    screen.unmount();
    licznikOczek(48, { celOczek: 64 }); // kontrola: z celem i „Oczka” cząstka jest (inaczej dwa powyższe przechodzą przed kodem)
    expect(screen.getByTestId('licznik-cel-oczek')).toBeTruthy();
  });
});
