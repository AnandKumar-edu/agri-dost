# Agri Dost Android test app
This native Android wrapper bundles the repository's existing index.html, app.js,
features.js and style.css. The original web interface and main branch are unchanged.

- Android 6.0+ (minSdk 23), target Android 15 (API 35), application ID in.agridost.app
- Offline dataset, fertilizer calculator, crop calendar, history and dark mode
- Android Hindi speech recognition, text-to-speech and system share chooser
  (speech capabilities and connectivity depend on the device's installed services)
- No API key or internet permission in the APK; online Adaption API is not enabled
- Debug-signed APK for sideloading/testing, not a Play Store release

Push changes to android-apk-build to run the GitHub Actions workflow. In the
successful run's Artifacts section, download Agri_Dost_APK, unzip and install
Agri_Dost.apk. Verify the checksum provided alongside the APK.

For a local build, install Java 17, Gradle 8.11.1, Android SDK 35 and Build Tools
35.0.0. From repository root run:
    gradle -p android :app:assembleDebug
Output: android/app/build/outputs/apk/debug/app-debug.apk
