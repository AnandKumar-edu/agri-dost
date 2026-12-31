# Agri Dost Android
Android 6.0+ bundled local-first demo. The APK does not contain API keys, does not
request internet or microphone access directly, and does not require a hosted
web site to load the core Q&A. It delegates speech input to the device's speech
recognizer (which may use its own online service), speech output to the device's
Hindi or English TTS engine, and sharing to the Android share chooser (choose WhatsApp if
installed). Diary export writes the complete JSON to a file chosen through the Android system document picker. Voice availability depends on the installed device services. V4.0.2 automatically submits completed voice questions and reads their answers. It selects the best installed local voice by language and quality, uses sentence pauses, and lets the user stop playback. Enhanced online voices are opt-in: answer text may be transmitted by the system speech provider, and a failed network synthesis retries with an installed offline voice. Voice quality and availability depend on the device.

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


### V4.1 visual learning experience
- Compact question-first screen, topic photo cards, accessible navigation and reduced-motion support. Voice auto-submit and offline speech remain unchanged.
- 18 AI-generated illustrative farming photos, stored as WebP in `media/`. Seven source-checked Q&A entries have bilingual slide-by-slide guides; other recognized local topics receive a contextual picture when a relevant asset exists. Unknown, online, training-only and safety-blocked answers receive no procedure.
- The optional nine-second silent drip-irrigation picture video (MP4) is built from the same illustrations, not field footage. Images/video are educational context only, not diagnosis. No additional network access, account or media service is necessary. PWA and Android both bundle media, with local byte-range support for video seeking.


### V4.2.0
Question-matched context illustrations for all 83 local Q&A rows, six optional silent offline video guides covering seven source-checked rows, and synchronized Hindi/English video captions. The native asset loader serves byte ranges only for the named bundled media, preserving the offline and no-external-requests guarantees.

### V4.3.0
Farmer-first navigation, home voice entry, personal farm dashboard, local
bookmarks, user-dated in-app tasks and optional larger text. Android asset
bundle includes both new offline modules. Existing Android speech and safe-area
handling are retained.

### V5.0.0
Adds camera/gallery crop photos with an Android system-intent picker, a private
temporary camera URI, bounded decode and in-memory preview. No new camera,
storage, microphone or Internet permissions; photo colors/exposure are
measured offline, and source-checked symptom guidance is separate from the
photo. No automatic disease diagnosis or photo upload.
