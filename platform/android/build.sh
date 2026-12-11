#!/usr/bin/env bash
# Builds dist/GameNight.apk from platform/web and games/, with no Gradle and
# no Android Studio. Needs the toolchain from setup-toolchain.sh (run once).
#
#   npm.cmd run apk        (PowerShell; runs this script through Git Bash)
#
# Before packaging it runs the Java relay on this PC against
# platform/test/relay.test.js, so the phone server speaks the same protocol
# as the laptop one.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
A="$ROOT/platform/android"
B="$A/build"
OUT="$ROOT/dist"
TOOLS="${GAMETOOLS:-$HOME/.gametools}"
SDK="$TOOLS/android-sdk"
BT="$SDK/build-tools/35.0.0"
JAR="$SDK/platforms/android-35/android.jar"
JDK="$TOOLS/jdk/bin"

if [ ! -f "$JAR" ] || [ ! -x "$JDK/javac.exe" ]; then
  echo "The Android toolchain isn't installed yet. Run: npm.cmd run android:setup"
  exit 1
fi
export JAVA_HOME
JAVA_HOME="$(cygpath -w "$TOOLS/jdk")"
export PATH="$JDK:$PATH"

VERSION_CODE="$(date +%y%m%d%H)"
VERSION_NAME="1.0.$(date +%Y%m%d)"

rm -rf "$B"
mkdir -p "$B/gen" "$B/classes" "$B/desktop" "$B/dex" "$B/assets/www/platform" "$OUT"

echo "1/6 Checking the Java relay against the protocol test..."
mapfile -t RELAY_SRC < <(find "$A/src" -name 'Relay.java'; find "$A/desktop" -name '*.java')
"$JDK/javac.exe" -encoding UTF-8 -d "$B/desktop" "${RELAY_SRC[@]}"
RELAY_JAVA="$JDK/java.exe" RELAY_JAVA_CP="$B/desktop" node "$ROOT/platform/test/relay.test.js"

echo "2/6 Bundling the games..."
cp -r "$ROOT/platform/web" "$B/assets/www/platform/web"
cp -r "$ROOT/games" "$B/assets/www/games"
# Tests, docs and hardware sketches stay out of the app.
find "$B/assets/www/games" \( -name 'test.js' -o -name 'README.md' -o -name 'esp32' \) -prune -exec rm -rf {} +

echo "3/6 Compiling resources and manifest..."
"$BT/aapt2.exe" compile --dir "$A/res" -o "$B/res.zip"
"$BT/aapt2.exe" link -o "$B/unsigned.apk" -I "$JAR" \
  --manifest "$A/AndroidManifest.xml" -A "$B/assets" --java "$B/gen" \
  --min-sdk-version 24 --target-sdk-version 34 --version-code "$VERSION_CODE" --version-name "$VERSION_NAME" \
  "$B/res.zip"

echo "4/6 Compiling Java..."
mapfile -t APP_SRC < <(find "$A/src" "$B/gen" -name '*.java')
# Java 8 language and libraries from the JDK (android.jar's stubs lack what
# lambdas compile to); Android's own classes come from android.jar.
"$JDK/javac.exe" -encoding UTF-8 --release 8 -Xlint:-options -classpath "$JAR" -d "$B/classes" "${APP_SRC[@]}"
mapfile -t CLASSES < <(find "$B/classes" -name '*.class')
"$BT/d8.bat" --release --min-api 24 --lib "$JAR" --output "$B/dex" "${CLASSES[@]}"

echo "5/6 Packaging..."
# Plain "python" can be the Microsoft Store stub that runs nothing; then use the py launcher.
PY=python; "$PY" -c "" 2>/dev/null || PY=py
# Rewrite the zip from scratch with the code added. Appending to aapt2's zip
# leaves headers zipalign flags as mismatched, which newer Androids may reject.
# Each entry keeps its compression, so resources.arsc stays stored, as required.
"$PY" -I -c "
import sys, zipfile
src, dex, out = sys.argv[1:]
with zipfile.ZipFile(src) as zin, zipfile.ZipFile(out, 'w') as zout:
    for info in zin.infolist():
        entry = zipfile.ZipInfo(info.filename, date_time=(1980, 1, 1, 0, 0, 0))
        entry.compress_type = info.compress_type
        zout.writestr(entry, zin.read(info.filename))
    entry = zipfile.ZipInfo('classes.dex', date_time=(1980, 1, 1, 0, 0, 0))
    entry.compress_type = zipfile.ZIP_DEFLATED
    with open(dex, 'rb') as f:
        zout.writestr(entry, f.read())
" "$B/unsigned.apk" "$B/dex/classes.dex" "$B/packed.apk"
"$BT/zipalign.exe" -p -f 4 "$B/packed.apk" "$B/aligned.apk"
"$BT/zipalign.exe" -c 4 "$B/aligned.apk"

echo "6/6 Signing..."
# The signing key lives outside the project. Keep it: phones only accept an
# update signed with the same key as the version already installed.
KS="$TOOLS/gamenight.keystore"
if [ ! -f "$KS" ]; then
  "$JDK/keytool.exe" -genkeypair -keystore "$KS" -alias gamenight -keyalg RSA -keysize 2048 -validity 36500 \
    -storepass gamenight -keypass gamenight -dname "CN=Game Night"
fi
"$BT/apksigner.bat" sign --ks "$KS" --ks-pass pass:gamenight --key-pass pass:gamenight --out "$OUT/GameNight.apk" "$B/aligned.apk"
"$BT/apksigner.bat" verify "$OUT/GameNight.apk"

echo
echo "Built $OUT/GameNight.apk ($(du -h "$OUT/GameNight.apk" | cut -f1), version $VERSION_NAME)"
echo "Copy it to your phone and open it to install. See platform/android/README.md."
