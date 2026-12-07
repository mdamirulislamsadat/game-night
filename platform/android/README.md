# Game Night for Android

One app holds every game. Open it on any phone to:

- **Host:** pick a game, then Host a party. Your phone is the table. Other
  phones join over the same WiFi, or your phone's hotspot.
- **Join:** rooms open on the WiFi appear on the home screen by themselves.
  This includes rooms hosted on the laptop. Tap one to join.
- **Play on one phone:** pick a game, then One device, and pass it around.

Friends without the app can still join from their phone's browser: scan the
QR code on the host screen.

## Build it (on the laptop)

In a VS Code terminal (PowerShell), in the `game-night` folder (type `cd game-night` first):

1. Once: `npm.cmd run android:setup`. It downloads a JDK and the Android build
   tools (about 600 MB) into `C:\Users\<you>\.gametools`, outside the project,
   and asks you to accept Google's SDK license.
2. Every build: `npm.cmd run apk`. The result is `dist/GameNight.apk`.

Use `npm.cmd`, not `npm`: Windows' default script policy blocks `npm` in
PowerShell. Both commands need Git for Windows, which provides the bash they run in.

The build first runs the relay protocol test against the app's Java server, so
the phone and the laptop always speak the same language.

## Install

1. Copy `GameNight.apk` to the phone (USB cable, Bluetooth, Google Drive, or a messaging app).
2. Open it on the phone. Android asks you to allow installs from that source
   (your file manager or browser). Allow it, then tap Install. Google Play
   Protect may warn that it doesn't recognise the app, because it isn't from
   the Play Store. Choose "More details", then "Install anyway".
3. Game Night appears on the home screen.

To install a newer build, open the new APK the same way; it updates in place.
Updates only work when they're signed with the same key, which lives in
`.gametools\gamenight.keystore`. Keep that file.

## Uninstall

Long-press the icon, then Uninstall (or Settings → Apps → Game Night →
Uninstall). Android deletes the app and all its data: scores, names and
settings. The app never writes to shared storage, so nothing is left behind
except the .apk file you copied over.

## Good to know

- Keep the host phone's screen on and the app open while hosting. The app
  stops Android from sleeping the screen.
- Hosting from a phone works without internet. All games, fonts and sounds are
  inside the app.
- If phones can't find each other, check they're on the same WiFi network
  (not a guest network, which often blocks devices from seeing each other).
  You can always scan the QR code instead.
