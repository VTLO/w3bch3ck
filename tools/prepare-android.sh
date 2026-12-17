#!/usr/bin/env bash
# Creates/updates the Capacitor Android project from the web build. Run after `yarn build`.
set -euo pipefail
cd "$(dirname "$0")/.."
[ -f build/index.html ] || { echo "Run yarn build first"; exit 1; }
[ -d android ] || npx cap add android
npx capacitor-assets generate --android
MANIFEST=android/app/src/main/AndroidManifest.xml
# Allow plain-HTTP servers on the local network (e.g. http://192.168.1.20:3000).
grep -q usesCleartextTraffic "$MANIFEST" || sed -i 's/<application/<application android:usesCleartextTraffic="true"/' "$MANIFEST"
# Version from package.json: 1.2.3 -> versionName 1.2.3, versionCode 10203.
VERSION=$(node -p "require('./package.json').version")
CODE=$(node -p "const [a,b,c]='$VERSION'.split('.').map(Number);a*10000+b*100+c")
GRADLE=android/app/build.gradle
sed -i -E "s/versionCode [0-9]+/versionCode ${CODE}/; s/versionName \"[^\"]*\"/versionName \"${VERSION}\"/" "$GRADLE"
npx cap sync android
echo "Android project ready: version ${VERSION} (${CODE})"
