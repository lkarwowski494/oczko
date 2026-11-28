// FX3 (KO-256, P-1169): regresja U5 (ES2, run 46176830318) — pasek „Restore purchases | Redeem code | Not now” na ekranie Oczko Pro wychodził
// poza ekran przy 402 pt (EN „Not now” za krawędzią, DE „Jetzt nicht” poza ekranem, scen. 118 „Element not found: oferty-nie-teraz”).
// Wyrocznia: docs/design/1-0-2.md U5 („przy 320 pt i od AX1 «Nie teraz» przechodzi do drugiego wiersza”) — trzy przyciski mieszczą się w jednym wierszu
// albo zawijają się do drugiego; żaden nie wychodzi poza ekran. Jest nie mierzy układu, więc: (1) szerokość etykiet szacujemy (jak scripts/i18n/dlugosci.mjs:
// orientacyjnie, CJK = 2) z tokenów motywu, (2) sprawdzamy, że gdy suma przekracza szerokość paska, wiersz ma `flexWrap: 'wrap'`; ostatecznie zrzuty (ES2, scen. 118).
import React from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { render, screen } from '@testing-library/react-native';
import { Oferty } from '../../src/ekrany/Oferty';
import { odstep, typografia } from '../../src/ekrany/motyw';
import { utworzI18n } from '../../src/i18n/i18n';
import { JEZYKI } from '../../src/i18n/jezyki';
import { ZASOBY } from '../../src/i18n/slowniki';
import type { Tlumacz } from '../../src/ekrany/wspolne';

const SZEROKOSC_EKRANU = 402; // iPhone 17 (ES2, U5)
jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({ __esModule: true, default: () => ({ width: 402, height: 874, scale: 3, fontScale: 1 }) }));

const ADRESY = { polityka: 'https://example.invalid/oczko/privacy', warunki: 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/' };
const SZEROKOSC_ZNAKU = 0.55; // średnia szerokość znaku łacińskiego/cyrylicy/greki pogrubionego tekstu = 0,55 × pt (oszacowanie; CJK pełna szerokość = 1 × pt)
const CJK = /[぀-ヿ㐀-鿿가-힯＀-￯]/;
const szerokoscTekstu = (s: string): number => [...s].reduce((n, c) => n + (CJK.test(c) ? 1 : SZEROKOSC_ZNAKU) * typografia.tresc.fontSize!, 0);
const szerokoscPrzycisku = (s: string): number => szerokoscTekstu(s) + 2 * odstep.l; // `tekstowy`: paddingHorizontal odstep.l

async function tJezyka(j: string): Promise<Tlumacz> {
  const i = await utworzI18n({ magazyn: { odczytaj: async () => null, zapisz: async () => {} }, systemowe: () => [j], zasoby: ZASOBY });
  return i.t;
}

function wiersz() {
  type Wezel = { parent: Wezel | null; props: { style?: StyleProp<ViewStyle> } };
  const plaski = (w: Wezel): ViewStyle => StyleSheet.flatten(w.props.style) ?? {};
  let w: Wezel | null = (screen.getByTestId('oferty-przywroc') as unknown as Wezel).parent;
  while (w && plaski(w).flexDirection !== 'row') w = w.parent; // pierwszy rodzic-wiersz przycisku (pomija własne opakowania Pressable)
  return plaski(w!);
}

describe('FX3 U5: pasek „Przywróć zakupy | Zrealizuj kod | Nie teraz” przy 402 pt nie wychodzi poza ekran', () => {
  test.each(JEZYKI)('%s: gdy trzy przyciski nie mieszczą się w jednym wierszu, wiersz zawija się; żaden pojedynczy przycisk nie jest szerszy od paska', async (j) => {
    const t = await tJezyka(j);
    render(<Oferty stan={{ produkty: { rodzaj: 'ladowanie' }, aktywne: null, familySharing: false }} t={t} adresy={ADRESY} naKup={jest.fn()} naPrzywroc={jest.fn()} naZrealizujKod={jest.fn()} naZarzadzaj={jest.fn()} naOtworzAdres={jest.fn()} naZamknij={jest.fn()} />);
    const szerokosci = [t('oferty.przywroc'), t('oferty.zrealizuj_kod'), t('wspolne.nie_teraz')].map(szerokoscPrzycisku);
    const pasek = SZEROKOSC_EKRANU - 2 * odstep.l; // `Arkusz` `przyciski`: padding odstep.l z obu stron
    const razem = szerokosci.reduce((a, b) => a + b, 0) + 2 * odstep.s; // + dwa odstępy `gap` wiersza
    const w = wiersz();
    expect(w.flexDirection).toBe('row');
    if (razem > pasek) expect(w.flexWrap).toBe('wrap');
    for (const s of szerokosci) expect(s).toBeLessThanOrEqual(pasek);
  });

  test('EN i DE (wskazane przez ES2) naprawdę nie mieszczą się w jednym wierszu — test nie jest pusty', async () => {
    for (const j of ['en', 'de']) {
      const t = await tJezyka(j);
      const razem = [t('oferty.przywroc'), t('oferty.zrealizuj_kod'), t('wspolne.nie_teraz')].map(szerokoscPrzycisku).reduce((a, b) => a + b, 0) + 2 * odstep.s;
      expect(razem).toBeGreaterThan(SZEROKOSC_EKRANU - 2 * odstep.l);
    }
  });
});
