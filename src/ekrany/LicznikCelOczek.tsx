// Cel liczby oczek na liczniku (ZM-30, U8-A; projekt 04 P-1193, `docs/design/1-0-3.md` § U8-A, makiety `u8-licznik-*`): cząstka „/ 64” obok dużej liczby,
// przy równości „Zgadza się” z ptaszkiem (symbol SF `checkmark`, strażnik 011), powyżej „! 2 oczka za dużo”; poniżej celu nic więcej. Stan liczy domena (`stanCelu`), ekran tylko pokazuje.
// VoiceOver: element liczby niesie pełne zdanie („48 z 64 oczek”, „64 z 64 oczek. Zgadza się”, P-1212); cząstka i wiersz stanu zostają zwykłymi tekstami z testID
// (rodzic `accessible` ukryłby `licznik-wartosc` i oba testID przed XCUITest/Maestro). Bez ruchu i haptyki (P-1193).
import React from 'react';
import { StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import tokeny from '../../docs/design/tokeny.json';
import { stanCelu, type StanCelu } from '../domena/cel-oczek';
import type { StanEkranuLicznika } from './LicznikTypy';
import { ROZMIAR_SYMBOLU_TRESCI, odstep, typografia, type Kolory } from './motyw';
import { SymbolSf } from './SymbolSf';
import type { Tlumacz } from './wspolne';

/** Cząstka „/ 64” ma 0,42 wielkości liczby (projekt 04 P-1193, § U8-A „Licznik”), krój liczby, barwa `tekst2`, ta sama linia bazowa. */
const SKALA_CZASTKI = 0.42;
const KOLO = tokeny.znaczniki.radio; // 28 pt: koło znaku stanu (ten sam rozmiar co znacznik wyboru; projekt 04: „kołem 28 pt”)

type Porownanie = Extract<StanCelu, { roznica: number }>;
export type CelNaLiczniku = { cel: number; s: Porownanie } | null;

/** Cel do pokazania: tylko licznik „Oczka” z celem (`stanCelu` ≠ „brak”); inaczej null — licznik jak dziś. */
export function celLicznika(s: StanEkranuLicznika, liczba: number): CelNaLiczniku {
  const c = s.celOczek ?? null;
  const w = stanCelu(s.rodzaj, liczba, c);
  return w.stan === 'brak' || c === null ? null : { cel: c, s: w };
}

type PropsDziecka = { styl: StyleProp<TextStyle>; pt: number; maxFontSizeMultiplier?: number; etykieta?: string };
/**
 * Liczba licznika (dziecko `Liczba`) — z celem: etykieta VoiceOver „48 of 64 stitches” na elemencie liczby (P-1212) i wiersz z cząstką „/ 64” (zawijany);
 * bez celu dziecko bez zmian. Krój i rozmiar cząstki z propsów dziecka.
 */
export function LiczbaZCelem(p: { t: Tlumacz; k: Kolory; zCelem: CelNaLiczniku; liczba: number; styl: StyleProp<ViewStyle>; children: React.ReactElement<PropsDziecka> }): React.ReactElement {
  if (!p.zCelem) return p.children;
  const l = p.children.props;
  return (
    <View style={p.styl}>
      {React.cloneElement(p.children, { etykieta: etykietaCelu(p.t, p.liczba, p.zCelem.cel, p.zCelem.s) })}
      <CzastkaCelu t={p.t} cel={p.zCelem.cel} stylLiczby={l.styl} pt={l.pt} maxFontSizeMultiplier={l.maxFontSizeMultiplier} k={p.k} />
    </View>
  );
}

/** Etykieta VoiceOver elementu liczby: „48 of 64 stitches”, przy równości i nadmiarze z dopisanym zdaniem stanu (klucze 04, forma liczby wg celu). */
export function etykietaCelu(t: Tlumacz, wartosc: number, cel: number, s: Porownanie): string {
  const podstawa = t('licznik.cel_oczek_a11y', { n: wartosc, count: cel });
  const stan = tekstStanu(t, s);
  return stan === null ? podstawa : `${podstawa}. ${stan}`;
}
function tekstStanu(t: Tlumacz, s: Porownanie): string | null {
  return s.stan === 'rowny' ? t('licznik.cel_oczek_zgodnosc') : s.stan === 'powyzej' ? t('licznik.cel_oczek_za_duzo', { count: s.roznica }) : null;
}

/** „/ 64” — w wierszu liczby (zawijany: przy braku miejsca, AX5 albo 320 pt, cząstka przechodzi pod liczbę). */
export function CzastkaCelu(p: { t: Tlumacz; cel: number; stylLiczby: StyleProp<TextStyle>; pt: number; maxFontSizeMultiplier?: number; k: Kolory }): React.ReactElement {
  const pt = Math.round(p.pt * SKALA_CZASTKI);
  return (
    <Text style={[p.stylLiczby, { fontSize: pt, lineHeight: undefined, color: p.k.tekst2 }]} maxFontSizeMultiplier={p.maxFontSizeMultiplier} testID="licznik-cel-oczek">
      {p.t('licznik.cel_oczek_wartosc', { cel: p.cel })}
    </Text>
  );
}

/** Wiersz stanu: „✓ Count matches” (koło wypełnione `tekst`, ptaszek `tlo`) albo „! 2 stitches too many” (koło z obrysem 2 pt `tekst`); poniżej celu — nic. */
export function WierszStanuCelu(p: { t: Tlumacz; s: Porownanie; k: Kolory }): React.ReactElement | null {
  const tekst = tekstStanu(p.t, p.s);
  if (tekst === null) return null;
  const zgodny = p.s.stan === 'rowny';
  const st = style(p.k);
  return (
    <View style={st.wiersz}>
      <View style={[st.kolo, zgodny ? st.koloPelne : st.koloObrys]}>
        {zgodny
          ? <SymbolSf nazwa="checkmark" rozmiar={ROZMIAR_SYMBOLU_TRESCI} kolor={p.k.tlo} maxSkala={1} waga="bold" />
          : <Text style={[st.znak, { color: p.k.tekst }]} maxFontSizeMultiplier={1}>!</Text>}
      </View>
      <Text style={st.tekst} testID="licznik-cel-oczek-stan">{tekst}</Text>
    </View>
  );
}

const style = (k: Kolory) => StyleSheet.create({
  wiersz: { flexDirection: 'row', alignItems: 'center', gap: odstep.s },
  kolo: { width: KOLO, height: KOLO, borderRadius: KOLO / 2, alignItems: 'center', justifyContent: 'center' },
  koloPelne: { backgroundColor: k.tekst },
  koloObrys: { borderWidth: 2, borderColor: k.tekst },
  znak: { ...typografia.instrukcja, lineHeight: undefined },
  tekst: { ...typografia.instrukcja, color: k.tekst, flexShrink: 1 },
});
