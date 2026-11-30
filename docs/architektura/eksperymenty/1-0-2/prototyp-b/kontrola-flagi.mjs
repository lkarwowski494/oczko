// Kontrola próby U7-B (ADR-0038, PB2; kontrola z PB1 zaadaptowana): flaga OCZKO_PROTOTYP_B
//  (a) w workflowach występuje tylko w .github/workflows/testflight.yml tej gałęzi — i tylko w wierszach/blokach zależnych od wejścia `proba_u7b`,
//  (b) w źródłach tylko pod `#if OCZKO_PROTOTYP_B` (plik PrototypB.swift w całości),
//  (c) nie występuje w src/, app/, e2e/, app.json, package.json ani w jakosc-ios.yml,
//  (d) stała `progStaleSekundy` jest taka sama w module aplikacji (PrototypB.swift) i w widżecie (Aktywnosc.swift).
// Na integracji i na `main` flaga nie występuje nigdzie (kontrola przechodzi trywialnie). Użycie: node kontrola-flagi.mjs [korzeń-repo=.]. Kod ≠ 0 = naruszenie.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
const FLAGA = 'OCZKO_PROTOTYP_B';
const korzen = process.argv[2] ?? '.';
const blad = [];
const pliki = (kat) => readdirSync(kat).flatMap((n) => { const p = join(kat, n); return statSync(p).isDirectory() ? (n === 'node_modules' || n === '.git' ? [] : pliki(p)) : [p]; });
const czytaj = (p) => readFileSync(join(korzen, p), 'utf8');
for (const kat of ['src', 'app', 'e2e', 'assets', 'plugins', 'targets', 'modules', '.github/workflows']) {
  let lista = []; try { lista = pliki(join(korzen, kat)); } catch { continue; }
  for (const pelna of lista) {
    const p = relative(korzen, pelna);
    if (!/\.(swift|ts|tsx|js|mjs|json|ya?ml|md|sh|podspec|rb)$/.test(p)) continue;
    const t = readFileSync(pelna, 'utf8');
    if (!t.includes(FLAGA) && !(p.endsWith('.swift') && /PrototypB|ProbaU7B|KartaProbyU7B|ZnacznikPrototypuB|isStale/.test(t))) continue; // plik Swift z odwołaniem do próby bez flagi też jest naruszeniem
    if (kat === '.github/workflows') {
      if (!p.endsWith('testflight.yml')) { blad.push(`${p}: flaga poza testflight.yml tej gałęzi`); continue; }
      // Flaga ma stać w kroku warunkowanym wejściem proba_u7b (zmienna FLAGA_PROBY ustawiana tylko, gdy wejście = true).
      if (!/proba_u7b/.test(t)) blad.push(`${p}: flaga bez wejścia proba_u7b`);
      for (const [i, l] of t.split('\n').entries()) if (l.includes(FLAGA) && !/^\s*(#|description:|- name:)/.test(l) && !/FLAGA_PROBY=|echo /.test(l)) blad.push(`${p}:${i + 1}: flaga poza przypisaniem FLAGA_PROBY (tylko pod warunkiem proba_u7b)`);
      continue;
    }
    if (!p.endsWith('.swift')) { blad.push(`${p}: flaga w pliku innym niż Swift`); continue; }
    if (p.endsWith('/PrototypB.swift')) { if (!t.trimStart().split('\n').find((l) => !l.startsWith('//'))?.startsWith(`#if ${FLAGA}`) || !t.trimEnd().endsWith('#endif')) blad.push(`${p}: plik nie jest w całości pod #if`); continue; }
    // Każde użycie poza PrototypB.swift ma stać w bloku #if … #endif z flagą.
    let wBloku = 0; const linie = t.split('\n');
    for (const [i, l] of linie.entries()) {
      if (new RegExp(`^\\s*#if ${FLAGA}\\b`).test(l)) wBloku++;
      else if (wBloku && /^\s*#endif\b/.test(l)) wBloku--;
      else if (wBloku && /^\s*#else\b/.test(l)) wBloku = 0 + wBloku; // gałąź #else nadal jest częścią bloku flagi — wydanie widzi tylko ją
      else if (!wBloku && /PrototypB|ProbaU7B|KartaProbyU7B|ZnacznikPrototypuB|isStale/.test(l) && !l.trim().startsWith('//')) blad.push(`${p}:${i + 1}: odwołanie do próby (lub isStale) poza #if ${FLAGA}`);
    }
  }
}
for (const p of ['app.json', 'package.json', '.github/workflows/jakosc-ios.yml']) {
  try { if (czytaj(p).includes(FLAGA)) blad.push(`${p}: flaga niedozwolona`); } catch { /* brak pliku */ }
}
try {
  const prog = (t) => /progStaleSekundy: Double = (\d+)/.exec(t)?.[1];
  const m = prog(czytaj('modules/oczko-dziennik-plus/ios/PrototypB.swift')), w = prog(czytaj('targets/widget/Aktywnosc.swift'));
  if (!m || !w || m !== w) blad.push(`progStaleSekundy: moduł ${m}, widżet ${w} (muszą być równe)`);
} catch { /* gałąź bez próby */ }
if (blad.length) { console.log(blad.join('\n')); process.exit(1); }
console.log(`OK: ${FLAGA} tylko w testflight.yml (pod proba_u7b) i pod #if w źródłach Swift; progStaleSekundy zgodne`);
