#!/usr/bin/env bash
# IM2 (08, P-1214): dowód zachowania delegata płótna U12 bez Xcode — fragment WidokWzoru.swift (canvasViewDrawingDidChange … prostaKreska) skompilowany z atrapą API
# PencilKit/CoreGraphics (sygnatury z dokumentacji Apple, iOS 14) i pakietem OczkoWzorLogika, potem symulacja zdarzeń płótna (sym.swift). Nie jest testem bramki: atrapa
# nie odtwarza PencilKit (zdarzenia, renderowanie), tylko logikę danych, historii i podmiany. Wymaga swiftc (Swift 6.0.3). Użycie: bash docs/programista/im2-atrapa/uruchom.sh [mutant]
set -euo pipefail
K="$(cd "$(dirname "$0")/../../.." && pwd)"; T="$(mktemp -d)"; O="$K/modules/oczko-wzor/Pakiet/Sources/OczkoWzorLogika"
python3 - "$K/modules/oczko-wzor/ios/WidokWzoru.swift" "$T/fragment.swift" "${1:-}" <<'PY'
import sys
s=open(sys.argv[1]).read(); f=s[s.index('  func canvasViewDrawingDidChange'):s.index('  /// 10-wydanie-019 (AO, P-748)')]
if sys.argv[3]=='bez-echa': f=f.replace('if akcja == .echo { return }','if false { return }')
if sys.argv[3]=='dane-z-plotna': f=f.replace('rysunki[s] = PKDrawing(strokes: poprzednie.strokes + [prosta])','rysunki[s] = PKDrawing(strokes: Array(c.drawing.strokes.dropLast()) + [prosta])')
open(sys.argv[2],'w').write(f)
PY
D="$(dirname "$0")"; { cat "$D/atrapa.swift" "$T/fragment.swift"; echo '}'; cat "$D/sym.swift"; } > "$T/main.swift"
swiftc -o "$T/sym" "$O/ProstowanieKreski.swift" "$O/PolitykaKreski.swift" "$O/DiagnostykaKresek.swift" "$O/StaleWzoru.swift" "$O/StaleWzoru+Prostowanie.swift" "$T/main.swift" 2> "$T/kompilacja.txt" || { cat "$T/kompilacja.txt"; exit 2; }
"$T/sym"
