// Prośba o ocenę w sklepie (P-150 E2-1a, P-156): bramka `czyProsicOOcene` — czysta funkcja, bez I/O (ARCH-03).
// Kontrakt: docs/architektura/moduly.md „Prośba o ocenę”; wyrocznia: docs/architektura/wektory-prosby-o-ocene.json (PO-01–PO-11 w `wektory`; PO-12–PO-27 w `wektory_drugi_moment`, 1.0.4).
// Typy: rola 05 (fix-5, P-156 Q2a; AR5, P-1253: drugi moment); funkcja: 08 partia 4 (NZ-05-F5-08, P-160); gałąź drugiego momentu: 08 (1.0.4).
// Test (przeniesiony przez 08 w partii 4): tests/domena/prosba-o-ocene.test.ts.
import { ODSTEP_PROSBY_DNI, PROG_DNI_PROSBY, PROSB_NA_WERSJE } from '../konfiguracja';

/**
 * Chwila, w której przypadek użycia pyta bramkę; `true` możliwe tylko przy 'zamknieto_karte_ukonczenia' (BR-DAN-012, P-150)
 * i 'wejscie_na_spokojny_ekran' (drugi moment, P-1246; 1.0.4: dodatkowo próg dni z robótką, `PROG_DNI_PROSBY`).
 */
export type ZdarzenieProsby =
  | 'start'
  | 'zamknieto_karte_ukonczenia'
  | 'wejscie_na_spokojny_ekran'
  | 'plus'
  | 'minus'
  | 'komunikat_limitu'
  | 'okno_uczciwe_zasady'
  | 'ekran_zakupu'
  | 'ocen_w_ustawieniach';

/** Wartość klucza `ustawienie` `ostatnia_prosba_o_ocene` (dane.md): wersja aplikacji i dzień lokalny (RD-16) ostatniej prośby. */
export type OstatniaProsba = { wersja: string; dzien: string };

export interface WejscieProsby {
  zdarzenie: ZdarzenieProsby;
  wersja: string;            // wersja aplikacji (CFBundleShortVersionString); pusta = nieznana → false
  ostatniaProsba?: unknown;  // odczyt klucza bez walidacji: brak albo zły kształt = jak brak prośby (PO-11)
  dzis: string;              // Zegar.teraz().dzien, RRRR-MM-DD
  dostepna: boolean;         // StoreReview.isAvailableAsync(); false w TestFlight (PO-08)
  // Pola drugiego momentu (1.0.4, P-1253). Dla 'zamknieto_karte_ukonczenia' nie wpływają na wynik (PO-21, PO-22); dla 'wejscie_na_spokojny_ekran'
  // brak albo zły kształt któregokolwiek = false (wątpliwość → nie prosimy, PO-17). Opcjonalne w typie, by moment 1 i istniejące wywołania nie wymagały zmian.
  dniZRobotka?: unknown;           // liczba różnych dni z robótką łącznie z dziś (całkowita ≥ PROG_DNI_PROSBY); repozytorium może ją obciąć do progu (P-1254)
  ostatniDzienZRobotka?: unknown;  // najpóźniejszy dzień z robótką RRRR-MM-DD z całej historii; musi równać się `dzis` (PO-14, PO-15)
  limitWyczerpany?: boolean;       // `mozeZaczacDzien(...).limitZawczasu` (limit.ts, P-1255); true = nie prosimy (PO-18)
  inneOkno?: boolean;              // w tej wizycie (P-1251) pokazało się okno „Uczciwe zasady” (PO-19); true = nie prosimy
}

export type CzyProsicOOcene = (w: WejscieProsby) => boolean;

const czyData = (d: unknown): d is string => {
  if (typeof d !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
  const [r, m, n] = d.split('-').map(Number);
  const t = new Date(Date.UTC(r, m - 1, n));
  return t.getUTCFullYear() === r && t.getUTCMonth() === m - 1 && t.getUTCDate() === n;
};
const numerDnia = (d: string): number => { const [r, m, n] = d.split('-').map(Number); return Date.UTC(r, m - 1, n) / 86_400_000; };
const poprawnaProsba = (p: unknown): p is OstatniaProsba =>
  typeof p === 'object' && p !== null && 'wersja' in p && typeof p.wersja === 'string' && p.wersja.length > 0 && 'dzien' in p && czyData(p.dzien);

/** Wspólny ogon bramki (moment 1 i 2): wersja niepusta, `dzis` to data, limit prośby (PROSB_NA_WERSJE, ODSTEP_PROSBY_DNI); brak zapisu, null albo zły kształt = jak brak prośby (PO-02, PO-11, PO-25). */
function ogonProsby(w: WejscieProsby): boolean {
  if (w.dostepna !== true || typeof w.wersja !== 'string' || w.wersja.length === 0 || !czyData(w.dzis)) return false;
  const p = w.ostatniaProsba;
  if (!poprawnaProsba(p)) return true;
  if (PROSB_NA_WERSJE <= 1 && p.wersja === w.wersja) return false; // PO-03, PO-10, PO-16, PO-27
  const dni = numerDnia(w.dzis) - numerDnia(p.dzien);
  return dni >= 0 && dni >= ODSTEP_PROSBY_DNI; // zegar cofnięty → false (PO-09, PO-15b)
}

/**
 * Warunki drugiego momentu (P-1246, P-1253): dość dni z robótką, dziś jest dniem z robótką, limit nie wyczerpany, w wizycie nie było okna „Uczciwe zasady”.
 * Każde pole musi mieć dokładnie oczekiwany kształt; brak albo zły kształt → false (wątpliwość → nie prosimy, PO-17).
 */
function warunkiSpokojnegoEkranu(w: WejscieProsby): boolean {
  const dni = w.dniZRobotka;
  return typeof dni === 'number' && Number.isInteger(dni) && dni >= PROG_DNI_PROSBY
    && czyData(w.ostatniDzienZRobotka) && w.ostatniDzienZRobotka === w.dzis
    && w.limitWyczerpany === false && w.inneOkno === false;
}

/**
 * Bramka (moduly.md „Prośba o ocenę”): `zamknieto_karte_ukonczenia` (moment 1, bez progu) i `wejscie_na_spokojny_ekran` (moment 2, z progiem dni i warunkami
 * ekranu); oba dzielą limit na wersję i odstęp ODSTEP_PROSBY_DNI; inne zdarzenia → false; wątpliwość → false.
 */
export function czyProsicOOcene(w: WejscieProsby): boolean {
  if (w.zdarzenie === 'zamknieto_karte_ukonczenia') return ogonProsby(w);
  if (w.zdarzenie === 'wejscie_na_spokojny_ekran') return warunkiSpokojnegoEkranu(w) && ogonProsby(w);
  return false;
}
