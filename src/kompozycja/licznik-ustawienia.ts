// Zapis arkusza „Ustawienia licznika” (ZM-24 krok, ZM-25 podpowiedź „+1”, ZM-30 cel liczby oczek): kolejne zapisy przez przypadki użycia, każdy w kolejce portu bazy.
// Cel zapisywany tylko dla licznika „Oczka” i tylko po zmianie (P-1193, ADR-0039 reguła 4); pierwszy nieudany zapis kończy (wynik jak dotąd krok → podpowiedź).
import type { Wynik } from '../domena/bledy';
import { ustawCelOczek, ustawKrok } from '../przypadki-uzycia/licznik';
import { ustawPodpowiedzPlus } from '../przypadki-uzycia/podpowiedz';
import type { Zaleznosci } from '../przypadki-uzycia/zaleznosci';
import type { UstawieniaLicznikaZapis } from '../ekrany/UstawieniaLicznika';
import type { WidokLicznika } from '../przypadki-uzycia/widok-licznika';

export async function zapiszUstawieniaLicznika(
  z: Zaleznosci, w: Pick<WidokLicznika, 'licznikId' | 'rodzaj' | 'celOczek'>, u: UstawieniaLicznikaZapis,
): Promise<Wynik<void>> {
  const k = await ustawKrok(z, { licznikId: w.licznikId, krok: u.krok });
  if (!k.ok) return k;
  if (w.rodzaj === 'oczka' && u.celOczek !== w.celOczek) {
    const c = await ustawCelOczek(z, { licznikId: w.licznikId, cel: u.celOczek });
    if (!c.ok) return c;
  }
  return ustawPodpowiedzPlus(z, { minuty: u.podpowiedzMin });
}
