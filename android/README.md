# Agri Dost Android
Android 6.0+ bundled local-first demo. The APK does not contain API keys, does not
request internet or microphone access directly, and does not require a hosted
web site to load the core Q&A. It delegates speech input to the device's speech
recognizer (which may use its own online service), speech output to the device's
Hindi or English TTS engine, and sharing to the Android share chooser (choose WhatsApp if
installed). Diary export writes the complete JSON to a file chosen through the Android system document picker. Voice availability depends on the installed device services.

Build using JDK 17, Gradle 8.9 and Android SDK API 35:
```sh
cd android
gradle :app:assembleDebug
```
APK: app/build/outputs/apk/debug/app-debug.apk.
The GitHub Android workflow builds a debug-signed demo APK and runs emulator
instrumentation on Android 15 (API 35), including the edge-to-edge safe area.
V4.0.1 positions the WebView outside status/navigation bars, cutouts and the
keyboard; range text is spoken naturally without changing the displayed answer. It is not a production-signed Play Store release; previous
unrelated APKs may use another signing key or application ID.
