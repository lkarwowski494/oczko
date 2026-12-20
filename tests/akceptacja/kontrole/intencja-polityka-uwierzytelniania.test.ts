// Test oczekujący (DS-02), K1 z ADR-0042 „Potwierdzenie” (KO-297, KO-298; PU-126): intencja `OczkoStuknij` deklaruje jawnie
// `static (var|let) authenticationPolicy: IntentAuthenticationPolicy = .alwaysAllowed` — dokładnie raz, wewnątrz tego typu.
// Rola 07 (JK8, 2026-12-20). Rola 08 przenosi test do tests/narzedzia/intencja-migawka.test.ts (obok migawki X-DZ-10) w commicie,
// który dopisuje linię do targets/widget/_shared/Stuknij.swift; tam test ma być zielony, migawka X-DZ-10 zostaje bez zmian.
// Wyrocznia: tekst deklaracji z ADR-0042 (opcja A, wybór koordynatora KO-298) i dokumentacja Apple (rejestr 1g, 23b), nie kod aplikacji.
// Do zmiany (08): targets/widget/_shared/Stuknij.swift
// Zasięg: sprawdza tekst pliku, nie to, co system zrobi z przyciskiem na zablokowanym iPhonie — to K4 (PU-126, tylko urządzenie).
// Czerwień z właściwego powodu: dziś w Stuknij.swift deklaracji nie ma, więc test pada na asercji (liczba deklaracji 0 ≠ 1), nie na imporcie.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const PLIK = join(__dirname, '../../../targets/widget/_shared/Stuknij.swift');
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
