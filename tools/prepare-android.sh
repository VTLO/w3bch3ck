#!/usr/bin/env bash
# Creates/updates the Capacitor Android project from the web build. Run after `yarn build`.
set -euo pipefail
cd "$(dirname "$0")/.."
[ -f build/index.html ] || { echo "Run yarn build first"; exit 1; }

# Embedded server: the Node.js runtime for Android (nodejs-mobile, prebuilt) ...
NODE_MOBILE_VERSION=18.20.4
NODE_MOBILE_SHA256=bd7321eaa1a7602fbe0bb87302df2d79d87835cf4363fbdd17c350dbb485c2af
LIBNODE=mobile/build/libnode
if [ ! -f "$LIBNODE/.v$NODE_MOBILE_VERSION" ]; then
  rm -rf "$LIBNODE" && mkdir -p "$LIBNODE"
  ZIP="mobile/build/nodejs-mobile-v$NODE_MOBILE_VERSION-android.zip"
  [ -f "$ZIP" ] || curl -fL --retry 3 -o "$ZIP" \
    "https://github.com/nodejs-mobile/nodejs-mobile/releases/download/v$NODE_MOBILE_VERSION/nodejs-mobile-v$NODE_MOBILE_VERSION-android.zip"
  echo "$NODE_MOBILE_SHA256  $ZIP" | sha256sum -c -
  unzip -q "$ZIP" -d "$LIBNODE" && touch "$LIBNODE/.v$NODE_MOBILE_VERSION"
fi
# ... and the w3bch3ck server packaged for it (mobile/build/assets/nodejs-project.zip).
node tools/make-mobile-server.js

[ -d android ] || npx cap add android
npx capacitor-assets generate --android
# nodejs-mobile needs Android 7.0 (API 24) or later.
sed -i -E 's/minSdkVersion = [0-9]+/minSdkVersion = 24/' android/variables.gradle
MANIFEST=android/app/src/main/AndroidManifest.xml
# Allow plain-HTTP servers on the local network (e.g. http://192.168.1.20:3000).
grep -q usesCleartextTraffic "$MANIFEST" || sed -i 's/<application/<application android:usesCleartextTraffic="true"/' "$MANIFEST"
# Version from package.json: 1.2.3 -> versionName 1.2.3, versionCode 10203.
VERSION=$(node -p "require('./package.json').version")
CODE=$(node -p "const [a,b,c]='$VERSION'.split('.').map(Number);a*10000+b*100+c")
GRADLE=android/app/build.gradle
sed -i -E "s/versionCode [0-9]+/versionCode ${CODE}/; s/versionName \"[^\"]*\"/versionName \"${VERSION}\"/" "$GRADLE"
# Compress the native libraries in the APK (libnode is ~50 MB per ABI uncompressed).
grep -q useLegacyPackaging "$GRADLE" || printf '\nandroid { packaging { jniLibs { useLegacyPackaging true } } }\n' >> "$GRADLE"
npx cap sync android
echo "Android project ready: version ${VERSION} (${CODE})"
