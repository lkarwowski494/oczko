// X-DZ-10 (ADR-0008 (4)): nazwa typu LiveActivityIntent i jego parametru są zamrożone — Live Activity uruchomiona przez starszą wersję
// woła intencję po aktualizacji aplikacji. Zmiana poniższej migawki = zmiana kontraktu (05), nie poprawka testu.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const PLIK = join(__dirname, '../../targets/widget/_shared/Stuknij.swift');
test('migawka: struct OczkoStuknij: LiveActivityIntent, parametr `rodzaj: String`, inicjator init(rodzaj:)', () => {
  const kod = readFileSync(PLIK, 'utf8');
  const deklaracje = [
    /^struct OczkoStuknij: LiveActivityIntent \{$/m,
    /^ {2}@Parameter\(title: "Kind"\)\n {2}var rodzaj: String$/m,
    /^ {2}init\(rodzaj: String\) \{/m,
  ];
  expect(deklaracje.map((d) => d.test(kod))).toEqual([true, true, true]);
  expect([...kod.matchAll(/^struct \w+: LiveActivityIntent/gm)].length).toBe(1); // jeden typ intencji
});

// PU-126 K1 (ADR-0042, KO-298; przeniesione z tests/akceptacja/kontrole/ przez rolę 08, IM5): intencja `OczkoStuknij` deklaruje jawnie
// `static (var|let) authenticationPolicy: IntentAuthenticationPolicy = .alwaysAllowed` dokładnie raz, wewnątrz tego typu.
// Zasięg: tekst pliku, nie zachowanie systemu na zablokowanym iPhonie (to K4, urządzenie).
const DEKLARACJA = /^[ \t]*static[ \t]+(?:var|let)[ \t]+authenticationPolicy[ \t]*:[ \t]*IntentAuthenticationPolicy[ \t]*=[ \t]*\.alwaysAllowed[ \t]*(?:\/\/.*)?$/gm;
const NAGLOWEK = /^struct OczkoStuknij: LiveActivityIntent \{$/m;

/** Kod bez komentarzy `//` i `/* … */` (komentarz z tekstem deklaracji nie jest deklaracją). Łańcuchy znaków w tym pliku nie zawierają `//`. */
export function bezKomentarzy(kod: string): string {
  return kod.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^[ \t]*\/\/.*$/gm, '').replace(/([^:])\/\/.*$/gm, '$1');
}
/** Ciało `struct OczkoStuknij` (od nagłówka do zamykającej `}` w pierwszej kolumnie) albo null. */
export function cialoOczkoStuknij(kod: string): string | null {
  const m = NAGLOWEK.exec(kod);
  if (!m) return null;
  const reszta = kod.slice(m.index + m[0].length);
  const koniec = reszta.search(/^\}/m);
  return koniec < 0 ? null : reszta.slice(0, koniec);
}
export function liczDeklaracje(tekst: string): number {
  return [...tekst.matchAll(DEKLARACJA)].length;
}
/** Wynik kontroli: w całym pliku i wewnątrz `OczkoStuknij` po jednej deklaracji (poza typem: 0). */
export function kontrolaPolityki(kod: string): { wPliku: number; wTypie: number } {
  const czysty = bezKomentarzy(kod);
  const cialo = cialoOczkoStuknij(czysty);
  return { wPliku: liczDeklaracje(czysty), wTypie: cialo === null ? 0 : liczDeklaracje(cialo) };
}

test('PU-126 K1 (ADR-0042): Stuknij.swift ma w OczkoStuknij dokładnie jedną jawną deklarację authenticationPolicy = .alwaysAllowed', () => {
  const wynik = kontrolaPolityki(readFileSync(PLIK, 'utf8'));
  expect(wynik).toEqual({ wPliku: 1, wTypie: 1 });
});

// Kontrola samej kontroli (zielone przed kodem, bo sprawdzają pomocnika na próbkach, nie plik aplikacji): bez nich zielona asercja
// wyżej mogłaby przejść na komentarzu, na innej polityce albo na deklaracji poza typem.
const ramka = (w: string) => `struct OczkoStuknij: LiveActivityIntent {\n  static var title: LocalizedStringResource = "Count a row"\n${w}\n  init() {}\n}\n`;
describe('kontrola polityki na próbkach', () => {
  test('PU-126 K1 [ZIELONY-OK: próbki kontrolera] var i let z `.alwaysAllowed` w typie: 1', () => {
    expect(kontrolaPolityki(ramka('  static var authenticationPolicy: IntentAuthenticationPolicy = .alwaysAllowed'))).toEqual({ wPliku: 1, wTypie: 1 });
    expect(kontrolaPolityki(ramka('  static let authenticationPolicy: IntentAuthenticationPolicy = .alwaysAllowed'))).toEqual({ wPliku: 1, wTypie: 1 });
  });
  test('PU-126 K1 [ZIELONY-OK: próbki kontrolera] brak deklaracji, komentarz z jej tekstem i inna polityka: 0', () => {
    expect(kontrolaPolityki(ramka(''))).toEqual({ wPliku: 0, wTypie: 0 });
    expect(kontrolaPolityki(ramka('  // static var authenticationPolicy: IntentAuthenticationPolicy = .alwaysAllowed'))).toEqual({ wPliku: 0, wTypie: 0 });
    expect(kontrolaPolityki(ramka('  /* static var authenticationPolicy: IntentAuthenticationPolicy = .alwaysAllowed */'))).toEqual({ wPliku: 0, wTypie: 0 });
    expect(kontrolaPolityki(ramka('  static var authenticationPolicy: IntentAuthenticationPolicy = .requiresAuthentication'))).toEqual({ wPliku: 0, wTypie: 0 });
    expect(kontrolaPolityki(ramka('  static var authenticationPolicy: IntentAuthenticationPolicy = .requiresLocalDeviceAuthentication'))).toEqual({ wPliku: 0, wTypie: 0 });
  });
  test('PU-126 K1 [ZIELONY-OK: próbki kontrolera] podwójna deklaracja i deklaracja poza typem nie dają {1, 1}', () => {
    const d = '  static var authenticationPolicy: IntentAuthenticationPolicy = .alwaysAllowed';
    expect(kontrolaPolityki(ramka(`${d}\n${d.replace('var', 'let')}`))).toEqual({ wPliku: 2, wTypie: 2 });
    const poza = `${ramka('')}\nstruct Inna: AppIntent {\n${d}\n}\n`;
    expect(kontrolaPolityki(poza)).toEqual({ wPliku: 1, wTypie: 0 });
    expect(kontrolaPolityki(`${ramka(d)}\nstruct Inna: AppIntent {\n${d}\n}\n`)).toEqual({ wPliku: 2, wTypie: 1 });
  });
  test('PU-126 K1 [ZIELONY-OK: próbki kontrolera] brak typu OczkoStuknij → wTypie 0', () => {
    expect(kontrolaPolityki('struct Inna: AppIntent {\n  static var authenticationPolicy: IntentAuthenticationPolicy = .alwaysAllowed\n}\n')).toEqual({ wPliku: 1, wTypie: 0 });
  });
});
