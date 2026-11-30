// U13 (ZM-34, ADR-0041, P-1205): panel `e2e-wzor-skala` na ekranie wzoru pokazuje decyzję skali widoku natywnego przy otwarciu i po układzie:
// „tryb=szerokosc szer_strony=890 szer_obszaru=890 rowne=tak zapis=brak”. Skala PDFKit jest niewidoczna dla XCUI, więc scenariusz iPada (PU-371) czyta ją stąd
// i rozstrzyga [DO USTALENIA] ADR-0041 (dopasowanie systemu, marginesy). Bez t(), jak pozostałe panele E2E; ładowany wyłącznie przez `paneleE2e` (P-238).
import React from 'react';
import { Text } from 'react-native';

export type SkalaWzoruE2e = { readonly tryb: string; readonly szerStrony: number; readonly szerObszaru: number; readonly zapis: string };
/** Tolerancja „rowne” w pt (szkielet 07 PU-Z18: szerokość strony = szerokość obszaru ±2 pt). */
const TOLERANCJA_PT = 2;

/** Wartość panelu (osobno, żeby test nie zależał od renderowania). */
export const opisSkaliWzoru = (s: SkalaWzoruE2e): string =>
  `tryb=${s.tryb} szer_strony=${Math.round(s.szerStrony)} szer_obszaru=${Math.round(s.szerObszaru)} rowne=${Math.abs(s.szerStrony - s.szerObszaru) <= TOLERANCJA_PT ? 'tak' : 'nie'} zapis=${s.zapis}`;

/** Mały napis pod `e2e-wzor-rozjazdy`; `pointerEvents="none"`, więc nie przechwytuje stuknięć. */
export function PanelSkaliWzoru({ skala }: { skala: SkalaWzoruE2e }): React.ReactElement {
  return <Text testID="e2e-wzor-skala" pointerEvents="none" style={{ position: 'absolute', top: 64, left: 0, zIndex: 1000, fontSize: 9 }}>{opisSkaliWzoru(skala)}</Text>;
}
