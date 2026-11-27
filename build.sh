#!/bin/sh
# bundles the page scripts; rings.js (the Privacy Rings SDK) is its own lazy chunk, loaded only by the app
set -e
cd "$(dirname "$0")"
npx esbuild src/home.js --bundle --format=esm --minify --target=es2020 --outfile=assets/js/home.js --log-level=warning
npx esbuild src/app.js --bundle --format=esm --minify --target=es2020 --outfile=assets/js/app.js --log-level=warning
npx esbuild src/rings-entry.js --bundle --format=esm --platform=browser --minify --target=es2022 --outfile=assets/js/rings.js --log-level=warning
python3 dev/build.py
