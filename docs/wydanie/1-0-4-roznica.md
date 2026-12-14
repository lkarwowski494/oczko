# Różnica 1.0.4 względem ee1ddd13

Baza: `ee1ddd13571bed0742e1eb8c4cb7fd2fd8fd34ce` · głowa: `28a55e682a09587e3a17271003dd9caf5eaa69bf` · wersja docelowa: `1.0.4` · skrypt: `node scripts/wydanie/roznica-wersji.mjs` (test: `tests/wydanie/roznica-wersji.test.ts`)

## Wynik: OK — różnica poza dokumentacją dotyczy tylko pól wersji


## Pliki (git diff --name-status)

```
M	app.json
M	docs/decyzje.md
M	docs/jakosc/przypadki-uzycia.md
A	docs/jakosc/test-fizyczny/1301.md
A	docs/wydanie/lista-1-0-4.md
D	docs/wydanie/metadane/co-nowego-1-0-3.store.json
A	docs/wydanie/metadane/co-nowego-1-0-4.store.json
M	docs/wydanie/metadane/en.store.json
D	docs/wydanie/metadane/notatka-recenzja-1-0-3.txt
A	docs/wydanie/metadane/notatka-recenzja-1-0-4.txt
A	docs/wydanie/wy7-bramka.txt
M	package-lock.json
M	package.json
M	scripts/wydanie/roznica-wersji.mjs
M	tests/jakosc/wersja-wydania.test.ts
D	tests/wydanie/co-nowego-1-0-3.test.ts
A	tests/wydanie/co-nowego-1-0-4.test.ts
M	tests/wydanie/eula-w-opisie.test.ts
M	tests/wydanie/metadane-przeklad.test.ts
M	tests/wydanie/roznica-wersji.test.ts
```

## Linie wersji (app.json, package.json, package-lock.json, test wersji; git diff -U0)

```
-    "version": "1.0.3",
+    "version": "1.0.4",
-  "version": "1.0.3",
+  "version": "1.0.4",
-      "version": "1.0.3",
+      "version": "1.0.4",
-  "version": "1.0.3",
+  "version": "1.0.4",
-   od WY4 (KO-278): 1.0.3 (kod 1.0.3: cel liczby oczek U8-A, prosta kreska zakreślacza U12, pełna szerokość wzoru U13, poprawka Worda PU-057; docs/zakres-1-0-3.md);
+   WY4 (KO-278): 1.0.3 (kod 1.0.3: cel liczby oczek U8-A, prosta kreska zakreślacza U12, pełna szerokość wzoru U13, poprawka Worda PU-057; docs/zakres-1-0-3.md);
+   od WY7 (KO-289): 1.0.4 (kod 1.0.4: drugi moment prośby o ocenę na spokojnym ekranie, P-1246, P-1250…P-1257, docs/design/1-0-4.md);
-test('KO-278: app.json expo.version = 1.0.3 (wydanie 1.0.3, WY4)', () => {
-  expect(pole(pole(czytaj('app.json'), 'expo'), 'version')).toBe('1.0.3');
+test('KO-289: app.json expo.version = 1.0.4 (wydanie 1.0.4, WY7)', () => {
+  expect(pole(pole(czytaj('app.json'), 'expo'), 'version')).toBe('1.0.4');
-  expect([pole(czytaj('package.json'), 'version'), pole(lock, 'version'), pole(pole(pole(lock, 'packages'), ''), 'version')]).toEqual(['1.0.3', '1.0.3', '1.0.3']);
+  expect([pole(czytaj('package.json'), 'version'), pole(lock, 'version'), pole(pole(pole(lock, 'packages'), ''), 'version')]).toEqual(['1.0.4', '1.0.4', '1.0.4']);
```

## git diff --stat

```
 app.json                                           |   2 +-
 docs/decyzje.md                                    |   5 +
 docs/jakosc/przypadki-uzycia.md                    |   1 +
 docs/jakosc/test-fizyczny/1301.md                  |  95 ++++++++++++++++++
 docs/wydanie/lista-1-0-4.md                        | 110 +++++++++++++++++++++
 docs/wydanie/metadane/co-nowego-1-0-3.store.json   |  94 ------------------
 docs/wydanie/metadane/co-nowego-1-0-4.store.json   |  94 ++++++++++++++++++
 docs/wydanie/metadane/en.store.json                |   8 +-
 ...cenzja-1-0-3.txt => notatka-recenzja-1-0-4.txt} |   2 +-
 docs/wydanie/wy7-bramka.txt                        |  27 +++++
 package-lock.json                                  |   4 +-
 package.json                                       |   2 +-
 scripts/wydanie/roznica-wersji.mjs                 |  12 +--
 tests/jakosc/wersja-wydania.test.ts                |   9 +-
 tests/wydanie/co-nowego-1-0-3.test.ts              |  91 -----------------
 tests/wydanie/co-nowego-1-0-4.test.ts              |  80 +++++++++++++++
 tests/wydanie/eula-w-opisie.test.ts                |   2 +-
 tests/wydanie/metadane-przeklad.test.ts            |   2 +-
 tests/wydanie/roznica-wersji.test.ts               |  18 ++--
 19 files changed, 443 insertions(+), 215 deletions(-)
```
