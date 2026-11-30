// Cel liczby oczek (ZM-30, U8-A; ADR-0039 reguła 3, P-1187; projekt 04 P-1193, `docs/design/1-0-3.md` § U8-A).
// Czysta funkcja: porównanie wartości licznika z celem. Cel ma znaczenie tylko dla licznika „Oczka”; brak celu (null) albo 0 = bez porównania,
// licznik wygląda jak dziś. Wektory: CE-01…CE-07 (`docs/architektura/wektory-1-0-3.json`).
import { CEL_OCZEK_MAKS } from '../konfiguracja';
import type { STANY } from './stany';

export type StanCelu =
  | { stan: 'brak' }
  | { stan: 'ponizej' | 'rowny' | 'powyzej'; roznica: number };

export function stanCelu(rodzaj: (typeof STANY)['licznik.rodzaj'][number], wartosc: number, cel: number | null): StanCelu {
  if (rodzaj !== 'oczka' || cel === null || cel < 1) return { stan: 'brak' };
  const d = wartosc - cel;
  return { stan: d < 0 ? 'ponizej' : d === 0 ? 'rowny' : 'powyzej', roznica: Math.abs(d) };
}

/** Poprawny cel do zapisu: liczba całkowita 1…CEL_OCZEK_MAKS (projekt 04: 1–9999); null = brak celu. */
export function celPoprawny(cel: number | null): boolean {
  return cel === null || (Number.isInteger(cel) && cel >= 1 && cel <= CEL_OCZEK_MAKS);
}

/** Pole „Ile oczek ma być”: zostają same cyfry (wklejone „64 sts” → „64”), najwyżej tyle, ile ma CEL_OCZEK_MAKS (4), więc wpis nie przekroczy 9999. */
export function cyfryCelu(wpis: string): string {
  return wpis.replace(/\D/g, '').slice(0, String(CEL_OCZEK_MAKS).length);
}

/** Wpis pola → cel do zapisu: cyfry z tekstu; puste albo 0 = brak celu (null), bez komunikatu błędu (projekt 04, P-1193). */
export function celZWpisu(wpis: string): number | null {
  const cyfry = cyfryCelu(wpis);
  const n = cyfry === '' ? 0 : Number(cyfry);
  return n >= 1 ? n : null;
}
