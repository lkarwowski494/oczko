// Prośba o ocenę: po zamknięciu karty ukończenia (moment 1) i na spokojnym ekranie (moment 2, 1.0.4) — moduly.md „Prośba o ocenę”, BR-DAN-012, P-150, P-156,
// P-1246, P-1253…P-1256: bramka czyProsicOOcene, wywołanie systemowe poza transakcją, zapis `ostatnia_prosba_o_ocene` dopiero po udanym wywołaniu.
// Wyjątek modułu albo niedostępność → bez zapisu. Obie chwile dzielą jeden klucz i limit; miejsce i opóźnienie drugiej: src/ekrany/prosba-wizyty.ts (P-1250).
import { czyProsicOOcene, type WejscieProsby } from '../domena/ocena';
import { mozeZaczacDzien } from '../domena/limit';
import { PROG_DNI_PROSBY } from '../konfiguracja';
import { zapiszBlad } from '../dane/repozytoria/bledy';
import { dniZRobotkaOgolem } from '../dane/repozytoria/kalendarz';
import { dniLimituMiesiaca, ostatniPlus } from '../dane/repozytoria/liczniki';
import { odczytajUstawienie, zapiszUstawienie } from '../dane/repozytoria/ustawienia';
import { dodajDni } from './daty';
import { wKolejce } from './kolejka';
import { operacjaZapisu, OK } from './zapis';
import type { Zaleznosci } from './zaleznosci';

/** Port prośby o ocenę (kształt 08, moduly.md: „kształt portu ustala 08”): dostępność, wersja aplikacji i wywołanie systemowe. */
export interface PortOceny {
  dostepna(): Promise<boolean>;   // StoreReview.isAvailableAsync()
  wersja(): string;               // CFBundleShortVersionString
  popros(): Promise<void>;        // StoreReview.requestReview(); wyjątek = prośby nie było
}

export async function prosbaPoUkonczeniu(z: Zaleznosci, o: PortOceny): Promise<'poproszono' | 'bez-prosby'> {
  const ostatnia = await wKolejce(z.baza, () => odczytajUstawienie(z.baza, 'ostatnia_prosba_o_ocene').catch(() => undefined));
  let dostepna = false;
  try { dostepna = await o.dostepna(); } catch { dostepna = false; }
  const dzis = z.zegar.teraz().dzien;
  const wersja = o.wersja();
  if (!czyProsicOOcene({ zdarzenie: 'zamknieto_karte_ukonczenia', wersja, ostatniaProsba: ostatnia, dzis, dostepna })) return 'bez-prosby';
  try { await o.popros(); } catch { return 'bez-prosby'; }
  const zapis = await operacjaZapisu(z, 'prosbaOOcene', async (tx, teraz) => { await zapiszUstawienie(tx, 'ostatnia_prosba_o_ocene', { wersja, dzien: dzis }, teraz); return OK; });
  if (!zapis.ok) await zapiszBlad(z.baza, { czasMs: z.zegar.teraz().ms, kod: 'zapis_prosby_o_ocene', szczegoly: { powod: zapis.powod } }).catch(() => undefined);
  return 'poproszono';
}

/**
 * Drugi moment (P-1246): osoba od chwili ogląda swoją pracę na Projektach albo Historii (miejsce, opóźnienie i anulowanie: `src/ekrany/prosba-wizyty.ts`).
 * `inneOkno` = w tej wizycie pokazało się okno „Uczciwe zasady” (P-1251). Kolejność (moduly.md): odczyt klucza → dni z robótką → limit → bramka → requestReview → zapis po wywołaniu.
 * Błąd odczytu (wpis w `blad` robi operacjaZapisu) albo wyjątek requestReview → 'bez-prosby' bez zapisu: następna wizyta może spróbować.
 */
export async function prosbaNaSpokojnymEkranie(z: Zaleznosci, o: PortOceny, w: { inneOkno: boolean }): Promise<'poproszono' | 'bez-prosby'> {
  const ostatnia = await wKolejce(z.baza, () => odczytajUstawienie(z.baza, 'ostatnia_prosba_o_ocene').catch(() => undefined));
  let dostepna = false;
  try { dostepna = await o.dostepna(); } catch { dostepna = false; }
  const chwila = z.zegar.teraz();
  const dzis = chwila.dzien;
  const wersja = o.wersja();
  const wejscie: WejscieProsby = { zdarzenie: 'wejscie_na_spokojny_ekran', wersja, ostatniaProsba: ostatnia, dzis, dostepna, inneOkno: w.inneOkno };
  // Bezpiecznik (moduly.md, P-1254): zapytania o dni i limit tylko wtedy, gdy samo najbardziej sprzyjające wejście przechodzi bramkę (limit wersji, dostępność, odstęp, okno).
  if (!czyProsicOOcene({ ...wejscie, dniZRobotka: PROG_DNI_PROSBY, ostatniDzienZRobotka: dzis, limitWyczerpany: false })) return 'bez-prosby';
  const dane = await operacjaZapisu(z, 'prosbaNaSpokojnymEkranie', async (tx, teraz) => {
    const dni = await dniZRobotkaOgolem(tx, PROG_DNI_PROSBY);
    const zaw = mozeZaczacDzien({ dni: await dniLimituMiesiaca(tx, dzis.slice(0, 7)), dzis, teraz, ostatniPlus: await ostatniPlus(tx, dodajDni(dzis, -2)), pro: z.pro() });
    return { ok: true, wartosc: { dni, limitWyczerpany: zaw.limitZawczasu } } as const;
  });
  if (!dane.ok) return 'bez-prosby';
  if (!czyProsicOOcene({ ...wejscie, dniZRobotka: dane.wartosc.dni.liczba, ostatniDzienZRobotka: dane.wartosc.dni.ostatni, limitWyczerpany: dane.wartosc.limitWyczerpany })) return 'bez-prosby';
  try { await o.popros(); } catch { return 'bez-prosby'; }
  const zapis = await operacjaZapisu(z, 'prosbaOOcene', async (tx, teraz) => { await zapiszUstawienie(tx, 'ostatnia_prosba_o_ocene', { wersja, dzien: dzis }, teraz); return OK; });
  if (!zapis.ok) await zapiszBlad(z.baza, { czasMs: z.zegar.teraz().ms, kod: 'zapis_prosby_o_ocene', szczegoly: { powod: zapis.powod } }).catch(() => undefined);
  return 'poproszono';
}
