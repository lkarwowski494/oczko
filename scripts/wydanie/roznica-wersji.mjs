// Dowód WY1 (KO-203, P-1040), WY3 (KO-251, P-1154), WY4 (KO-278, P-1235) i WY7 (KO-289, P-1268): różnica względem bazowego commita wydania (WY1: a830eb21 = tag v1.0.0-b1221; WY3: ba89f648 = kod 1.0.2 po JQ1; WY4: cff8cbc1 = kod 1.0.3 po LO2; WY7: ee1ddd13 = kod 1.0.4 po IM4) dotyczy wyłącznie pól wersji
// (app.json expo.version, package.json version, package-lock.json version × 2), testu wersji i dokumentów w docs/wydanie/.
// Kod aplikacji (app/, src/, modules/, targets/, plugins/, locales/, assets/, e2e/, cloudkit/, .github/, scripts/ poza tym plikiem) ma być bajt w bajt identyczny.
// Użycie: node scripts/wydanie/roznica-wersji.mjs [--baza <ref>] [--wersja 1.0.4] [--zapis <plik.md>]   Wyjście: 0 zgodne, 1 naruszenia, 2 zły argument.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { fileURLToPath } from 'node:url';

export const BAZA_DOMYSLNA = 'ee1ddd13';
export const WERSJA_DOMYSLNA = '1.0.4';
const TEN_PLIK = 'scripts/wydanie/roznica-wersji.mjs';
const TEST_PLIK = 'tests/wydanie/roznica-wersji.test.ts';
const POLA_WERSJI = [
  { plik: 'app.json', sciezka: ['expo', 'version'] },
  { plik: 'package.json', sciezka: ['version'] },
  { plik: 'package-lock.json', sciezka: ['version'] },
  { plik: 'package-lock.json', sciezka: ['packages', '', 'version'] },
];
// Poza polami wersji dozwolone: test wersji (zmiana oczekiwanej wartości), ten skrypt i jego test, dokumenty wydania (docs/wydanie/, w tym plik „What’s New” w metadane/), testy „What’s New” (co-nowego-1-0-4; wyłączenie z listy plików w metadane-przeklad i eula-w-opisie; asc-metadane: kontrola P-300 bez releaseNotes, P-1155), docs/sztafeta.md i docs/decyzje.md; od WY4 także protokół F kandydata (docs/jakosc/test-fizyczny/<N>.md) i linia „Przegląd: build” w katalogu PU.
const DOZWOLONE = [/^tests\/jakosc\/wersja-wydania\.test\.ts$/, /^docs\/wydanie\//, /^tests\/wydanie\/co-nowego-1-0-[1234]\.test\.ts$/, /^tests\/wydanie\/metadane-przeklad\.test\.ts$/, /^tests\/wydanie\/eula-w-opisie\.test\.ts$/, /^tests\/wydanie\/asc-metadane\.test\.ts$/, /^docs\/sztafeta\.md$/, /^docs\/jakosc\/test-fizyczny\/\d+\.md$/, /^docs\/jakosc\/przypadki-uzycia\.md$/, /^docs\/decyzje\.md$/, new RegExp(`^${TEN_PLIK.replace(/[.]/g, '\\.')}$`), new RegExp(`^${TEST_PLIK.replace(/[.]/g, '\\.')}$`)];

const ustaw = (o, sciezka, w) => {
  const k = structuredClone(o);
  let c = k;
  for (const s of sciezka.slice(0, -1)) c = c[s];
  c[sciezka.at(-1)] = w;
  return k;
};
const czytaj = (o, sciezka) => sciezka.reduce((c, s) => c?.[s], o);

/** Porównuje JSON bazy i głowy: jedyna różnica ma być w podanych polach wersji (baza → wersja docelowa). Zwraca listę naruszeń. */
export function porownajJson(plik, tekstBazy, tekstGlowy, wersja) {
  const baza = JSON.parse(tekstBazy), glowa = JSON.parse(tekstGlowy), naruszenia = [];
  let oczekiwana = baza;
  for (const p of POLA_WERSJI.filter((x) => x.plik === plik)) {
    if (czytaj(glowa, p.sciezka) !== wersja) naruszenia.push(`${plik}: ${p.sciezka.join('.')} = ${JSON.stringify(czytaj(glowa, p.sciezka))}, oczekiwano ${JSON.stringify(wersja)}`);
    oczekiwana = ustaw(oczekiwana, p.sciezka, wersja);
  }
  if (!isDeepStrictEqual(oczekiwana, glowa)) naruszenia.push(`${plik}: różnica wykracza poza pola wersji`);
  return naruszenia;
}

/** Ocena listy plików: ścieżka → status git (A/M/D/R). Pliki poza listą dozwolonych i poza polami wersji to naruszenie. */
export function ocenListe(pliki) {
  const naruszenia = [];
  for (const [plik, status] of pliki) {
    if (POLA_WERSJI.some((p) => p.plik === plik)) { if (status !== 'M') naruszenia.push(`${plik}: status ${status}, oczekiwano M`); continue; }
    if (!DOZWOLONE.some((r) => r.test(plik))) naruszenia.push(`${plik}: zmiana poza polami wersji i dokumentami wydania`);
  }
  for (const p of POLA_WERSJI) if (!pliki.some(([f]) => f === p.plik)) naruszenia.push(`${p.plik}: brak zmiany (pole ${p.sciezka.join('.')})`);
  return naruszenia;
}

function git(...a) { return execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1 << 28 }); }

function main() {
  const arg = (n, d) => { const i = process.argv.indexOf(n); if (i < 0) return d; if (!process.argv[i + 1]) { console.error(`BŁĄD ARGUMENTU: brak wartości ${n}`); process.exit(2); } return process.argv[i + 1]; };
  const baza = arg('--baza', BAZA_DOMYSLNA), wersja = arg('--wersja', WERSJA_DOMYSLNA), zapis = arg('--zapis');
  const glowa = git('rev-parse', 'HEAD').trim();
  const pelnaBaza = git('rev-parse', `${baza}^{commit}`).trim();
  const pliki = git('diff', '--name-status', '--no-renames', `${pelnaBaza}..HEAD`).split('\n').filter(Boolean).map((l) => { const [s, ...r] = l.split('\t'); return [r.join('\t'), s]; });
  const naruszenia = ocenListe(pliki);
  for (const p of new Set(POLA_WERSJI.map((x) => x.plik))) {
    if (!pliki.some(([f]) => f === p)) continue;
    naruszenia.push(...porownajJson(p, git('show', `${pelnaBaza}:${p}`), git('show', `HEAD:${p}`), wersja));
  }
  const linie = [];
  const stat = git('diff', '--stat', `${pelnaBaza}..HEAD`).trimEnd();
  const wersjeLinii = git('diff', '-U0', '--no-color', `${pelnaBaza}..HEAD`, '--', 'app.json', 'package.json', 'package-lock.json', 'tests/jakosc/wersja-wydania.test.ts').split('\n').filter((l) => /^[+-][^+-]/.test(l));
  linie.push(`# Różnica ${wersja} względem ${baza}`, '', `Baza: \`${pelnaBaza}\` · głowa: \`${glowa}\` · wersja docelowa: \`${wersja}\` · skrypt: \`node ${TEN_PLIK}\` (test: \`${TEST_PLIK}\`)`, '',
    `## Wynik: ${naruszenia.length ? `NARUSZENIA (${naruszenia.length})` : 'OK — różnica poza dokumentacją dotyczy tylko pól wersji'}`, '', ...naruszenia.map((n) => `- ${n}`), '',
    '## Pliki (git diff --name-status)', '', '```', ...pliki.map(([f, s]) => `${s}\t${f}`), '```', '',
    '## Linie wersji (app.json, package.json, package-lock.json, test wersji; git diff -U0)', '', '```', ...wersjeLinii, '```', '', '## git diff --stat', '', '```', stat, '```', '');
  const tekst = linie.join('\n');
  if (zapis) writeFileSync(zapis, tekst);
  console.log(tekst);
  process.exit(naruszenia.length ? 1 : 0);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
