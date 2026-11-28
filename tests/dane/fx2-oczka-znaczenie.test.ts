// FX2 R3 (KO-253, regresja ZM-21): licznik OCZEK nie ma znaczenia „rząd w trakcie” (nie ma rzędu w robocie, BR-LIC-006/F-04) — zawsze `skonczone`,
// także w projekcie, w którym ostatnio używany licznik rzędów ma `w_trakcie`, i w projekcie bez zdarzeń (domyślne `w_trakcie` z ZM-21).
import { dodajLicznik } from '../../src/przypadki-uzycia/licznik';
import { czesc, licznik, projekt } from './pomocnicze/dane-wejsciowe';
import { jeden, przygotuj, wykonaj } from './pomocnicze/srodowisko';

const znaczenie = async (s: Awaited<ReturnType<typeof przygotuj>>, id: string) => (await jeden<{ znaczenie: string }>(s.baza, 'SELECT znaczenie FROM licznik WHERE id = ?', [id])).znaczenie;

describe('FX2 R3: „Dodaj licznik” rodzaju oczka', () => {
  test('projekt z ostatnio używanym licznikiem „w_trakcie” → nowy licznik oczek ma „skonczone”, licznik rzędów nadal „w_trakcie”', async () => {
    const s = await przygotuj();
    await wykonaj(s.baza, [projekt('p1', 'Sweter'), czesc('c1', 'p1', 'Przód'), ...licznik('a', 'c1', 2), ['UPDATE licznik SET znaczenie = ? WHERE id = ?', ['w_trakcie', 'a']]]);
    const oczka = await dodajLicznik(s.z, { czescId: 'c1', rodzaj: 'oczka' });
    if (!oczka.ok) throw new Error(oczka.powod);
    expect(await znaczenie(s, oczka.wartosc.licznikId)).toBe('skonczone');
    const rzedy = await dodajLicznik(s.z, { czescId: 'c1', rodzaj: 'rzedy' });
    if (!rzedy.ok) throw new Error(rzedy.powod);
    expect(await znaczenie(s, rzedy.wartosc.licznikId)).toBe('w_trakcie'); // rzędy bez zmian (ZM-21)
  });
  test('projekt bez zdarzeń (domyślne „w_trakcie”) → nowy licznik oczek ma „skonczone”', async () => {
    const s = await przygotuj();
    await wykonaj(s.baza, [projekt('p1', 'Sweter'), czesc('c1', 'p1', 'Przód')]);
    const oczka = await dodajLicznik(s.z, { czescId: 'c1', rodzaj: 'oczka' });
    if (!oczka.ok) throw new Error(oczka.powod);
    expect(await znaczenie(s, oczka.wartosc.licznikId)).toBe('skonczone');
  });
});
