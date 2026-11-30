// PU-Z13, PU-Z14, PU-Z15, PU-Z16 (katalog: „Oczekujące 1.0.3”). ZM-30 (U8-A, ADR-0039 reguły 4–5, P-1187; projekt 04 P-1193): zapis celu liczby oczek.
// Wyrocznia: ADR-0039 (cel = ustawienie, nie liczenie: bez zdarzenia, bez limitu dni; kolumna lokalna: bez `zmieniono_ms` jak `ustawKrok`, FX1 P2-1; `zrobPonownie`
// kopiuje `cel_oczek` jak `krok`; kopia i przywracanie bez zmiany formatu) i projekt 04 (tylko licznik „Oczka”; wartość 1–9999; brak = null), nie kod.
// Nazwy `ustawCelOczek` i pole `celOczek` w `dodajLicznik` to propozycja 07 (P-1202) — 08 może je zmienić; asercje (skutki w bazie) zostają.
// Prawdziwy SQLite (node:sqlite) przez migracje aplikacji (`przygotuj`). Przed kodem: brak kolumny / eksportu → znacznik `NIEZAIMPLEMENTOWANE:`.
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import type { Manifest } from '../../../src/domena/porty';
import * as licznikPU from '../../../src/przypadki-uzycia/licznik';
import { zrobPonownie } from '../../../src/przypadki-uzycia/projekt';
import { eksportuj, importuj } from '../../../src/przypadki-uzycia/archiwum';
import { czesc, licznik, projekt } from '../../dane/pomocnicze/dane-wejsciowe';
import { czasWTle, ile, jeden, przygotuj, wykonaj, zArchiwum } from '../../dane/pomocnicze/srodowisko';
import { eksportLubZnacznik } from '../../narzedzia/akceptacja';

type Srodowisko = Awaited<ReturnType<typeof przygotuj>>;
type UstawCel = (z: Srodowisko['z'], w: { licznikId: string; cel: number | null }) => Promise<{ ok: boolean; powod?: string }>;
const ustawCelOczek = () => eksportLubZnacznik<UstawCel>(licznikPU as unknown as Record<string, unknown>, 'ustawCelOczek', 'ZM-30 ustawCelOczek');

async function zKolumnaCelu(s: Srodowisko): Promise<void> {
  const kolumny = (await s.baza.all<{ name: string }>('PRAGMA table_info(licznik)')).map((k) => k.name);
  if (!kolumny.includes('cel_oczek')) throw new Error('NIEZAIMPLEMENTOWANE: ZM-30 migracja 0003 (licznik.cel_oczek, ADR-0039)');
}
async function zLicznikami() {
  const s = await przygotuj();
  await wykonaj(s.baza, [projekt('p1', 'Sweter'), czesc('c1', 'p1', 'Przód'), ...licznik('lo', 'c1', 48, { rodzaj: 'oczka' }), ...licznik('lr', 'c1', 10, { rodzaj: 'rzedy', kolejnosc: 2 })]);
  return s;
}
const cel = async (s: Srodowisko, id: string) => (await jeden<{ cel_oczek: number | null }>(s.baza, 'SELECT cel_oczek FROM licznik WHERE id = ?', [id])).cel_oczek;

describe('ZM-30 „Dodaj licznik” z polem „Ile oczek ma być” (P-1193)', () => {
  test('ZM-30 PU-Z13: nowy licznik „Oczka” z celem 64 → cel_oczek = 64', async () => {
    const s = await zLicznikami();
    await zKolumnaCelu(s);
    const w = await licznikPU.dodajLicznik(s.z, { czescId: 'c1', rodzaj: 'oczka', celOczek: 64 } as Parameters<typeof licznikPU.dodajLicznik>[1]);
    expect(w.ok).toBe(true);
    if (w.ok) expect(await cel(s, w.wartosc.licznikId)).toBe(64);
  });
  test('ZM-30 PU-Z14: licznik „Rzędy” nie zapisuje celu, nawet gdy formularz go przekaże (cel tylko dla „Oczka”)', async () => {
    const s = await zLicznikami();
    await zKolumnaCelu(s);
    const w = await licznikPU.dodajLicznik(s.z, { czescId: 'c1', rodzaj: 'rzedy', celOczek: 64 } as Parameters<typeof licznikPU.dodajLicznik>[1]);
    expect(w.ok).toBe(true);
    if (w.ok) expect(await cel(s, w.wartosc.licznikId)).toBeNull();
  });
});

describe('ZM-30 „Ustawienia licznika” → cel (P-1102, P-1193)', () => {
  test('ZM-30 PU-Z15: ustaw 64 → 64; wyczyść (null) → brak celu; bez zdarzenia w historii', async () => {
    const s = await zLicznikami();
    const f = ustawCelOczek();
    await zKolumnaCelu(s);
    const zdarzen = await ile(s.baza, 'zdarzenie');
    expect(await f(s.z, { licznikId: 'lo', cel: 64 })).toMatchObject({ ok: true });
    expect(await cel(s, 'lo')).toBe(64);
    expect(await f(s.z, { licznikId: 'lo', cel: null })).toMatchObject({ ok: true });
    expect(await cel(s, 'lo')).toBeNull();
    expect(await ile(s.baza, 'zdarzenie')).toBe(zdarzen); // cel to ustawienie, nie liczenie (ADR-0039 reguła 4)
  });
  test('ZM-30 PU-Z15: 0, −1, 10 000 i 64,5 odrzucone jako `bledne_dane` bez zmiany zapisanego celu (projekt 04: 1–9999; 0 = brak zamienia formularz)', async () => {
    const s = await zLicznikami();
    const f = ustawCelOczek();
    await zKolumnaCelu(s);
    expect(await f(s.z, { licznikId: 'lo', cel: 64 })).toMatchObject({ ok: true });
    for (const zly of [0, -1, 10_000, 64.5]) expect({ zly, w: await f(s.z, { licznikId: 'lo', cel: zly }) }).toEqual({ zly, w: { ok: false, powod: 'bledne_dane' } });
    expect(await cel(s, 'lo')).toBe(64);
  });
  test('ZM-30 PU-Z15: licznik rzędów → `bledne_dane` (pole jest tylko przy „Oczka”); licznik usunięty → `bledne_dane`', async () => {
    const s = await zLicznikami();
    const f = ustawCelOczek();
    await zKolumnaCelu(s);
    expect(await f(s.z, { licznikId: 'lr', cel: 64 })).toEqual({ ok: false, powod: 'bledne_dane' });
    await s.baza.run('UPDATE licznik SET usunieto_ms = 1 WHERE id = ?', ['lo']);
    expect(await f(s.z, { licznikId: 'lo', cel: 64 })).toEqual({ ok: false, powod: 'bledne_dane' });
  });
  test('ZM-30 PU-Z16: zmiana celu nie zmienia `zmieniono_ms` i nie wysyła licznika do iCloud (kolumna lokalna, jak krok — FX1 P2-1)', async () => {
    const s = await zLicznikami();
    const f = ustawCelOczek();
    await zKolumnaCelu(s);
    await s.baza.run('UPDATE synchronizacja SET wlaczona = 1, wejscie = 0 WHERE id = 1');
    const przed = await jeden<{ z: number }>(s.baza, 'SELECT zmieniono_ms AS z FROM licznik WHERE id = ?', ['lo']);
    const kolejka = await ile(s.baza, 'zmiana_icloud', "encja = 'licznik'");
    s.zegar.ustaw(przed.z + 60_000);
    expect(await f(s.z, { licznikId: 'lo', cel: 64 })).toMatchObject({ ok: true });
    expect(await jeden(s.baza, 'SELECT zmieniono_ms AS z FROM licznik WHERE id = ?', ['lo'])).toEqual(przed);
    expect(await ile(s.baza, 'zmiana_icloud', "encja = 'licznik'")).toBe(kolejka);
  });
});

describe('ZM-30 cel w „Zrób ponownie” i w kopii (ADR-0039 reguła 5)', () => {
  test('ZM-30 PU-Z16: „Zrób ponownie” kopiuje cel licznika oczek (jak krok)', async () => {
    const s = await zLicznikami();
    await zKolumnaCelu(s);
    await s.baza.run('UPDATE licznik SET cel_oczek = 64 WHERE id = ?', ['lo']);
    const k = await zrobPonownie(s.z, { projektId: 'p1', szablonNazwy: '{{nazwa}} {{n}}' });
    expect(k.ok).toBe(true);
    if (!k.ok) return;
    expect(await s.baza.all("SELECT l.rodzaj, l.cel_oczek FROM licznik l JOIN czesc c ON c.id = l.czesc_id WHERE c.projekt_id = ? ORDER BY l.kolejnosc", [k.wartosc.projektId]))
      .toEqual([{ rodzaj: 'oczka', cel_oczek: 64 }, { rodzaj: 'rzedy', cel_oczek: null }]);
  });
  test('ZM-30 PU-Z16: eksport archiwum .oczko → przywrócenie („zastąp”) na czystej instalacji zachowuje cel 64', async () => {
    const a = await zLicznikami();
    await zKolumnaCelu(a);
    await a.baza.run('UPDATE licznik SET cel_oczek = 64 WHERE id = ?', ['lo']);
    const za = { ...zArchiwum(a.z), czasWTle };
    const cel1 = join(a.katalog, 'eksport');
    mkdirSync(cel1, { recursive: true });
    const w = await eksportuj(za, { katalogDocelowy: cel1 });
    expect(w.ok).toBe(true);
    if (!w.ok) return;
    const b = await przygotuj();
    const zb = { ...zArchiwum(b.z), czasWTle };
    expect(await importuj(zb, { sciezka: w.wartosc.sciezka, wybierz: async (_m: Manifest) => 'zastap' as const })).toMatchObject({ ok: true });
    expect(await b.baza.all('SELECT cel_oczek FROM licznik WHERE id = ?', ['lo'])).toEqual([{ cel_oczek: 64 }]);
  });
});
