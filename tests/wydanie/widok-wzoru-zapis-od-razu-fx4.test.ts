// FX4 (KO-258, PU-008): po restarcie 1 zakreślenie zamiast 2 — kreska zatwierdzona tuż przed zabiciem procesu czekała na zegar 1 s (ADR-0012). Decyzję „kiedy zapisać” testuje `swift test`
// (PolitykaZapisuRysunkuTests); widok (UIKit/PencilKit) nie kompiluje się w Linuksie, więc ten test statyczny pilnuje, że widok tę decyzję stosuje i że zapis idzie też przy zakończeniu procesu.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const swift = readFileSync(join(__dirname, '../../modules/oczko-wzor/ios/WidokWzoru.swift'), 'utf8');

describe('FX4 (PU-008): zapis rysunku od razu po zatwierdzeniu kreski, cofnięciu i zakończeniu procesu', () => {
  test('zmiana płótna i cofnięcie przechodzą przez politykę zapisu (z informacją, czy trwa pociągnięcie)', () => {
    expect(swift).toMatch(/zaplanujZapis\(s, \.zmianaPlotna\(trwaPociagniecie: wUzyciu\.contains\(s\)\)\)/);
    expect(swift).toMatch(/zaplanujZapis\(s, \.cofniecie\)/);
    expect(swift).toMatch(/if PolitykaZapisuRysunku\.zapiszOdRazu\(zdarzenie\) \{ zapiszWNastepnymObiegu\(\) \}/);
  });
  test('koniec użycia narzędzia zapisuje stronę, która czeka, a zegar zostaje górnym limitem', () => {
    expect(swift).toMatch(/\.koniecNarzedzia\(czekaNaZapis: doZapisu\.contains\(c\.tag\)\)/);
    expect(swift).toMatch(/zegar = Timer\.scheduledTimer\(withTimeInterval: Double\(StaleWzoru\.rysunekZapisMs\) \/ 1000/);
  });
  test('zakończenie procesu z pierwszego planu zapisuje rysunki (willTerminate → zapiszTeraz)', () => {
    expect(swift).toMatch(/selector: #selector\(zapiszTeraz\), name: UIApplication\.willTerminateNotification/);
  });
});
