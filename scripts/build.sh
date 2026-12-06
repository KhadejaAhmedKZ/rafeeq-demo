#!/usr/bin/env bash
# Builds the three apps into docs/ for GitHub Pages (served at /rafeeq-demo/).
# Optional: EXPO_PUBLIC_RAFEEQ_RAG_URL=https://... to connect Ask Rafeeq to a running RAG server.
set -euo pipefail
cd "$(dirname "$0")/.."
OUT=docs
# Ask Rafeeq server (deployed from render.yaml). Override with EXPO_PUBLIC_RAFEEQ_RAG_URL=... if it moves.
export EXPO_PUBLIC_RAFEEQ_RAG_URL="${EXPO_PUBLIC_RAFEEQ_RAG_URL:-https://rafeeq-ask.onrender.com}"
rm -rf "$OUT" && mkdir -p "$OUT"

# Main app (welcome / sign-in and the child screens) at app/. Grown-up sign-in opens caregiver/.
(cd child && npx expo export --platform web --output-dir "../$OUT/app" --clear)
(cd caregiver && npx expo export --platform web --output-dir "../$OUT/caregiver" --clear)
(cd doctor && DEMO_BASE=/rafeeq-demo/doctor/ npx vite build --outDir "../$OUT/doctor" --emptyOutDir)

python3 scripts/inject-redirect.py "$OUT/caregiver/index.html"
python3 scripts/inject-redirect.py "$OUT/app/index.html"
# The root page shows the phone apps inside a phone frame on laptops (pages/index.html).
cp pages/index.html pages/404.html "$OUT/"
touch "$OUT/.nojekyll"   # Expo puts its files in _expo/, which Jekyll would hide
echo "Built $OUT/"
