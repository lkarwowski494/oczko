// U12 (ZM-33, ADR-0040 „Potwierdzenie”, P-1205): panel `e2e-wzor-ostatnia-kreska` na ekranie wzoru pokazuje, czym stała się ostatnia nowa kreska zakreślacza w danych:
// „kierunek=poziomo wysokosc=18” (kierunek: poziomo | pionowo | ukos | bez_zmian; wysokość obrysu w pt strony). Kształtu pasa na nakładce PDFKit nie widać dla XCUI,
// więc scenariusz 127 (PU-372) czyta go stąd. Bez t(), jak pozostałe panele E2E; ładowany wyłącznie przez `paneleE2e` (P-238).
import React from 'react';
import { Text } from 'react-native';

/** IM3 (KO-275, PU-292 „wysokosc=8”): g i h = `size` punktu wzorcowego (mediana grubości), op = jego `opacity`, oryg = wysokość obrysu kreski przed prostowaniem. */
export type OstatniaKreskaE2e = { readonly kierunek: string; readonly wysokosc: number; readonly g?: number; readonly h?: number; readonly op?: number; readonly oryg?: number };

/** Wartość panelu (osobno, żeby test nie zależał od renderowania). */
export const opisOstatniejKreski = (k: OstatniaKreskaE2e): string =>
  `kierunek=${k.kierunek} wysokosc=${Math.round(k.wysokosc)}` +
  (k.g === undefined ? '' : ` g=${Math.round(k.g)}`) + (k.h === undefined ? '' : ` h=${Math.round(k.h)}`) +
  (k.op === undefined ? '' : ` op=${Math.round(k.op * 100) / 100}`) + (k.oryg === undefined ? '' : ` oryg=${Math.round(k.oryg)}`);

/** Mały napis pod `e2e-wzor-skala`; `pointerEvents="none"`, więc nie przechwytuje stuknięć. */
export function PanelOstatniejKreski({ kreska }: { kreska: OstatniaKreskaE2e }): React.ReactElement {
  return <Text testID="e2e-wzor-ostatnia-kreska" pointerEvents="none" style={{ position: 'absolute', top: 76, left: 0, zIndex: 1000, fontSize: 9 }}>{opisOstatniejKreski(kreska)}</Text>;
}
