#!/usr/bin/env bash
# One-time setup of everything needed to build the Android app, with no
# Android Studio and no Gradle: a portable JDK plus the Android SDK command-line
# tools, build-tools and one platform. About 600 MB, outside the project.
#
#   npm.cmd run android:setup        (PowerShell; runs this script through Git Bash)
set -euo pipefail

TOOLS="${GAMETOOLS:-$HOME/.gametools}"
SDK="$TOOLS/android-sdk"
JDK_URL="https://api.adoptium.net/v3/binary/latest/21/ga/windows/x64/jdk/hotspot/normal/eclipse"
# Pinned to command-line tools 19.0. From version 23, sdkmanager hands off to a
# new "Android CLI" that downloads its own bundled Java, which Windows Smart App
# Control blocks (nio.dll). 19.0's sdkmanager runs on the JDK above instead.
CMDLINE_VERSION="19.0"
CMDLINE_URL="https://dl.google.com/android/repository/commandlinetools-win-13114758_latest.zip"
BUILD_TOOLS="35.0.0"
PLATFORM="android-35"

mkdir -p "$TOOLS/dl" "$SDK"

if [ ! -x "$TOOLS/jdk/bin/java.exe" ]; then
  echo "Downloading JDK 21..."
  curl -L --fail -o "$TOOLS/dl/jdk.zip" "$JDK_URL"
  rm -rf "$TOOLS/jdk-unpack" && mkdir -p "$TOOLS/jdk-unpack"
  unzip -q "$TOOLS/dl/jdk.zip" -d "$TOOLS/jdk-unpack"
  rm -rf "$TOOLS/jdk" && mv "$TOOLS/jdk-unpack"/jdk-* "$TOOLS/jdk" && rm -rf "$TOOLS/jdk-unpack"
fi

CMDLINE="$SDK/cmdline-tools/$CMDLINE_VERSION"
if [ ! -f "$CMDLINE/bin/sdkmanager.bat" ]; then
  echo "Downloading Android command-line tools $CMDLINE_VERSION..."
  curl -L --fail -o "$TOOLS/dl/cmdline-$CMDLINE_VERSION.zip" "$CMDLINE_URL"
  rm -rf "$SDK/cmdline-unpack" && mkdir -p "$SDK/cmdline-unpack"
  unzip -q "$TOOLS/dl/cmdline-$CMDLINE_VERSION.zip" -d "$SDK/cmdline-unpack"
  mkdir -p "$SDK/cmdline-tools"
  rm -rf "$CMDLINE" && mv "$SDK/cmdline-unpack/cmdline-tools" "$CMDLINE" && rm -rf "$SDK/cmdline-unpack"
fi
# An earlier version of this script installed the newest tools as "latest"; they don't work here.
rm -rf "$SDK/cmdline-tools/latest" "$TOOLS/dl/cmdline.zip"

export JAVA_HOME
JAVA_HOME="$(cygpath -w "$TOOLS/jdk")"
SDKMANAGER="$CMDLINE/bin/sdkmanager.bat"
SDK_WIN="$(cygpath -w "$SDK")"

if [ ! -d "$SDK/build-tools/$BUILD_TOOLS" ] || [ ! -f "$SDK/platforms/$PLATFORM/android.jar" ]; then
  echo
  echo "Google's Android SDK license comes next. Read it and type y to accept."
  echo
  "$SDKMANAGER" --sdk_root="$SDK_WIN" --licenses
  "$SDKMANAGER" --sdk_root="$SDK_WIN" "build-tools;$BUILD_TOOLS" "platforms;$PLATFORM"
fi

echo "Toolchain ready in $TOOLS"
"$TOOLS/jdk/bin/java.exe" -version
ls "$SDK/build-tools/$BUILD_TOOLS" | grep -E '^(aapt2|d8|zipalign|apksigner)' || true
