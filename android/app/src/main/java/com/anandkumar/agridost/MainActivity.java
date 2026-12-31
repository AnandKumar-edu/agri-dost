package com.anandkumar.agridost;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Insets;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.speech.RecognizerIntent;
import android.speech.tts.TextToSpeech;
import android.speech.tts.Voice;
import android.speech.tts.UtteranceProgressListener;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebSettings;
import android.widget.Toast;
import android.widget.FrameLayout;
import android.view.ViewGroup;
import androidx.webkit.WebViewAssetLoader;
import androidx.webkit.WebViewClientCompat;
import org.json.JSONObject;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Locale;
import java.util.List;
import java.util.HashMap;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public final class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String HOME = "https://" + HOST + "/assets/index.html";
    private static final int VOICE = 41, EXPORT_DIARY = 42;
    private static final int MAX_DIARY_BYTES = 2_000_000;
    private WebView web;
    private TextToSpeech tts;
    private boolean ttsReady, voicePending, exportPending;
    private SpeechJob speechJob;
    private long speechSerial;
    private static final class SpeechJob {
        final String token;
        final Locale locale;
        final List<String> phrases;
        int index;
        String utteranceId;
        boolean networkVoice;
        SpeechJob(String token, Locale locale, List<String> phrases) {
            this.token = token; this.locale = locale; this.phrases = phrases;
        }
    }

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        if (state != null) exportPending = state.getBoolean("exportPending");
        if (!exportPending) pendingDiary().delete();
        web = new WebView(this);
        web.setId(R.id.agri_webview);
        // Insets belong to the native parent, not WebView's internal scrolling content.
        // This physically positions and measures the WebView below status bars/cutouts
        // and above navigation bars/the keyboard on edge-to-edge Android versions.
        FrameLayout content = new FrameLayout(this);
        content.setId(R.id.agri_content);
        content.setBackgroundColor(Color.rgb(243, 248, 239));
        content.addView(web, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            content.setOnApplyWindowInsetsListener((view, insets) -> {
                Insets bars = insets.getInsetsIgnoringVisibility(
                        WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                Insets keyboard = insets.getInsets(WindowInsets.Type.ime());
                view.setPadding(Math.max(bars.left, keyboard.left),
                        Math.max(bars.top, keyboard.top),
                        Math.max(bars.right, keyboard.right),
                        Math.max(bars.bottom, keyboard.bottom));
                // Parent owns these insets; do not apply them again inside WebView.
                return WindowInsets.CONSUMED;
            });
        }
        // Android 6–10 use the regular framework-managed content area.
        setContentView(content);
        content.requestApplyInsets();
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setSupportMultipleWindows(false);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);

        final WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this)).build();
        web.setWebViewClient(new WebViewClientCompat() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                if (!isBundled(request.getUrl())) return blocked();
                if (isGuideVideo(request.getUrl().getPath())) return bundledVideo(request);
                WebResourceResponse response = loader.shouldInterceptRequest(request.getUrl());
                return response == null ? blocked() : response;
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                if (isBundled(request.getUrl())) return !request.isForMainFrame();
                if (request.isForMainFrame() && request.hasGesture()) openSource(request.getUrl());
                return true;
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return !isBundled(Uri.parse(url));
            }
        });
        web.addJavascriptInterface(new AgriBridge(), "AgriAndroid");
        tts = new TextToSpeech(this, status -> ttsReady = status == TextToSpeech.SUCCESS);
        web.loadUrl(HOME);
    }

    private void openSource(Uri uri) {
        String host = uri.getHost();
        if (!"https".equals(uri.getScheme()) || host == null || uri.getUserInfo() != null || uri.getPort() != -1) return;
        if (!java.util.Arrays.asList("icar.gov.in", "soilhealth.dac.gov.in", "www.fao.org",
                "extension.umn.edu", "www.nrcs.usda.gov", "github.com").contains(host)) return;
        try { startActivity(new Intent(Intent.ACTION_VIEW, uri)); }
        catch (ActivityNotFoundException e) { toast("No browser available."); }
    }
    private static boolean isBundled(Uri uri) {
        return "https".equals(uri.getScheme()) && HOST.equals(uri.getHost())
                && uri.getPort() == -1 && uri.getPath() != null && uri.getPath().startsWith("/assets/");
    }
    private static WebResourceResponse blocked() {
        return new WebResourceResponse("text/plain", "UTF-8", 403, "Forbidden", null,
                new ByteArrayInputStream(new byte[0]));
    }
    // Media seeking requests must work with the same bundled offline asset.
    private static boolean isGuideVideo(String path) {
        return path != null && path.matches("/assets/media/(wheat|rice|soil|drip|tomato|cover)-guide[.](mp4|webm)");
    }
    private WebResourceResponse bundledVideo(WebResourceRequest request) {
        boolean webm = request.getUrl().getPath().endsWith(".webm");
        String mime = webm ? "video/webm" : "video/mp4";
        try (InputStream input = getAssets().open(request.getUrl().getPath().substring("/assets/".length()));
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            byte[] buffer = new byte[8192]; int count;
            while ((count = input.read(buffer)) != -1) {
                out.write(buffer, 0, count);
                if (out.size() > 1_000_000) return blocked();
            }
            byte[] data = out.toByteArray();
            Map<String,String> headers = new HashMap<>();
            headers.put("Accept-Ranges", "bytes");
            String range = null;
            for (Map.Entry<String,String> h : request.getRequestHeaders().entrySet())
                if ("Range".equalsIgnoreCase(h.getKey())) range = h.getValue();
            if (range == null) {
                headers.put("Content-Length", String.valueOf(data.length));
                return new WebResourceResponse(mime, null, 200, "OK", headers, new ByteArrayInputStream(data));
            }
            Matcher m = Pattern.compile("^bytes=(\\d*)-(\\d*)$").matcher(range);
            try {
                if (m.matches() && (!m.group(1).isEmpty() || !m.group(2).isEmpty())) {
                    long start = m.group(1).isEmpty() ? Math.max(0L, data.length - Long.parseLong(m.group(2))) : Long.parseLong(m.group(1));
                    long end = !m.group(1).isEmpty() && !m.group(2).isEmpty() ? Math.min(data.length-1L, Long.parseLong(m.group(2))) : data.length-1L;
                    if (start >= 0 && start <= end && end < data.length) {
                        int length = (int)(end - start + 1);
                        headers.put("Content-Range", "bytes " + start + "-" + end + "/" + data.length);
                        headers.put("Content-Length", String.valueOf(length));
                        return new WebResourceResponse(mime, null, 206, "Partial Content", headers,
                                new ByteArrayInputStream(data, (int)start, length));
                    }
                }
            } catch (NumberFormatException ignored) {}
            headers.put("Content-Range", "bytes */" + data.length);
            return new WebResourceResponse(mime, null, 416, "Range Not Satisfiable", headers, new ByteArrayInputStream(new byte[0]));
        } catch (IOException e) { return blocked(); }
    }

    private void toast(String message) { Toast.makeText(this, message, Toast.LENGTH_LONG).show(); }

    public final class AgriBridge {
        @JavascriptInterface public void recognize(String language) { runOnUiThread(() -> MainActivity.this.recognize(language)); }
        @JavascriptInterface public void speak(String text, String language, boolean enhanced, String token) {
            runOnUiThread(() -> MainActivity.this.speak(text, language, enhanced, token));
        }
        @JavascriptInterface public void stopSpeaking() { runOnUiThread(MainActivity.this::stopSpeech); }
        @JavascriptInterface public void exportDiary(String json, String filename) { runOnUiThread(() -> MainActivity.this.exportDiary(json, filename)); }
        @JavascriptInterface public void share(String text) { runOnUiThread(() -> MainActivity.this.share(text)); }
    }

    private static String speechLanguage(String language) {
        return "en-IN".equals(language) ? "en-IN" : "hi-IN";
    }

    private void recognize(String language) {
        if (voicePending) return;
        stopSpeech();
        Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, speechLanguage(language));
        intent.putExtra(RecognizerIntent.EXTRA_PROMPT, "en-IN".equals(speechLanguage(language)) ? "Speak your farming question" : "Apna kheti ka sawal boliye");
        intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
        try {
            voicePending = true;
            startActivityForResult(intent, VOICE);
        } catch (ActivityNotFoundException | SecurityException e) {
            voicePending = false;
            toast("Speech recognition service unavailable. Please type your question.");
            finishVoice("");
        }
    }
    @Override protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (request == EXPORT_DIARY) {
            completeDiaryExport(result, data);
            return;
        }
        if (request != VOICE) return;
        voicePending = false;
        ArrayList<String> results = result == RESULT_OK && data != null
                ? data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS) : null;
        finishVoice(results == null || results.isEmpty() ? "" : results.get(0));
    }
    private void finishVoice(String value) {
        if (web == null) return;
        String text = value == null ? "" : value.substring(0, Math.min(value.length(), 500));
        web.evaluateJavascript("window.agriNativeVoiceResult && window.agriNativeVoiceResult(" +
                JSONObject.quote(text) + ")", null);
    }
    private void notifySpeech(String token, String state) {
        if (web != null) web.evaluateJavascript("window.agriNativeSpeechState && window.agriNativeSpeechState(" +
                JSONObject.quote(token) + "," + JSONObject.quote(state) + ")", null);
    }

    private void stopSpeech() {
        // Clear the active job before stopping: delayed callbacks from it must be ignored.
        speechJob = null;
        if (tts != null) tts.stop();
    }

    private Voice selectVoice(Locale locale, boolean enhanced) {
        for (Voice voice : SpeechVoices.ranked(tts.getVoices(), locale, enhanced)) {
            if (tts.setVoice(voice) == TextToSpeech.SUCCESS) {
                Voice selected = tts.getVoice();
                if (SpeechVoices.usable(selected, locale, enhanced)) return selected;
            }
        }
        // Some engines expose a language default only after setLanguage.
        int status = tts.setLanguage(locale);
        Voice selected = tts.getVoice();
        if (status != TextToSpeech.LANG_MISSING_DATA && status != TextToSpeech.LANG_NOT_SUPPORTED
                && SpeechVoices.usable(selected, locale, enhanced)) return selected;
        return null;
    }

    private void speak(String text, String language, boolean enhanced, String token) {
        if (token == null || token.length() > 32) return;
        stopSpeech();
        if (text == null || text.trim().isEmpty() || text.length() > 20000 || !ttsReady || tts == null) {
            notifySpeech(token, "error");
            return;
        }
        Locale locale = Locale.forLanguageTag(speechLanguage(language));
        List<String> phrases = SpeechVoices.phrases(text, locale,
                Math.min(1000, TextToSpeech.getMaxSpeechInputLength()));
        if (phrases.isEmpty()) { notifySpeech(token, "error"); return; }
        Voice voice = selectVoice(locale, enhanced);
        if (voice == null) { notifySpeech(token, "error"); return; }
        SpeechJob job = new SpeechJob(token, locale, phrases);
        job.networkVoice = voice.isNetworkConnectionRequired();
        speechJob = job;
        tts.setSpeechRate(0.91f);
        tts.setPitch(1.0f);
        tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override public void onStart(String utteranceId) {}
            @Override public void onDone(String utteranceId) {
                runOnUiThread(() -> speechFinished(utteranceId, false));
            }
            @Override public void onError(String utteranceId) {
                runOnUiThread(() -> speechFinished(utteranceId, true));
            }
            @Override public void onError(String utteranceId, int errorCode) {
                runOnUiThread(() -> speechFinished(utteranceId, true));
            }
        });
        if (enhanced && !job.networkVoice) notifySpeech(token, "fallback");
        speakPhrase(job, false);
    }

    private void speakPhrase(SpeechJob job, boolean pause) {
        if (speechJob != job || tts == null) return;
        job.utteranceId = "agri-" + (++speechSerial);
        if (pause) tts.playSilentUtterance(180, TextToSpeech.QUEUE_ADD, "pause-" + speechSerial);
        int result = tts.speak(job.phrases.get(job.index), pause ? TextToSpeech.QUEUE_ADD :
                TextToSpeech.QUEUE_FLUSH, null, job.utteranceId);
        if (result == TextToSpeech.ERROR) speechFinished(job.utteranceId, true);
    }

    private void speechFinished(String utteranceId, boolean failed) {
        SpeechJob job = speechJob;
        if (job == null || !utteranceId.equals(job.utteranceId)) return;
        if (failed) {
            // Retry the failed sentence with an installed local voice, not the entire response.
            if (job.networkVoice) {
                Voice local = selectVoice(job.locale, false);
                if (local != null && !local.isNetworkConnectionRequired()) {
                    job.networkVoice = false;
                    notifySpeech(job.token, "fallback");
                    speakPhrase(job, false);
                    return;
                }
            }
            speechJob = null;
            notifySpeech(job.token, "error");
            return;
        }
        if (++job.index < job.phrases.size()) {
            speakPhrase(job, true);
        } else {
            speechJob = null;
            notifySpeech(job.token, "done");
        }
    }
    private File pendingDiary() {
        return new File(getCacheDir(), "pending-field-diary.json");
    }

    private void exportDiary(String json, String filename) {
        if (exportPending) return;
        if (json == null || json.isEmpty() || json.length() > MAX_DIARY_BYTES) {
            toast("Diary is too large to export.");
            return;
        }
        byte[] bytes = json.getBytes(StandardCharsets.UTF_8);
        if (bytes.length > MAX_DIARY_BYTES) {
            toast("Diary is too large to export.");
            return;
        }
        try {
            try (FileOutputStream output = new FileOutputStream(pendingDiary())) {
                output.write(bytes);
            }
            Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
            intent.addCategory(Intent.CATEGORY_OPENABLE);
            intent.setType("application/json");
            intent.putExtra(Intent.EXTRA_TITLE, filename != null && filename.matches("Agri_Dost_Field_Diary_[0-9-]+\\.json")
                    ? filename : "Agri_Dost_Field_Diary.json");
            exportPending = true;
            startActivityForResult(intent, EXPORT_DIARY);
        } catch (IOException | ActivityNotFoundException | SecurityException e) {
            exportPending = false;
            pendingDiary().delete();
            toast("Could not open the diary export picker.");
        }
    }

    private void completeDiaryExport(int result, Intent data) {
        exportPending = false;
        File pending = pendingDiary();
        try {
            if (result != RESULT_OK || data == null || data.getData() == null) return;
            try (FileInputStream input = new FileInputStream(pending);
                 OutputStream output = getContentResolver().openOutputStream(data.getData(), "wt")) {
                if (output == null) throw new IOException("Missing output stream");
                byte[] buffer = new byte[8192];
                int count;
                while ((count = input.read(buffer)) != -1) output.write(buffer, 0, count);
            }
            toast("Diary exported.");
        } catch (IOException | SecurityException e) {
            toast("Could not save the diary file.");
        } finally {
            pending.delete();
        }
    }

    @Override protected void onSaveInstanceState(Bundle state) {
        state.putBoolean("exportPending", exportPending);
        super.onSaveInstanceState(state);
    }

    private void share(String text) {
        if (text == null || text.trim().isEmpty()) return;
        Intent intent = new Intent(Intent.ACTION_SEND);
        intent.setType("text/plain");
        intent.putExtra(Intent.EXTRA_TEXT, text.substring(0, Math.min(text.length(), 8000)));
        try { startActivity(Intent.createChooser(intent, "Share Agri Dost advice")); }
        catch (ActivityNotFoundException e) { toast("No sharing app is installed."); }
    }
    @Override protected void onDestroy() {
        if (tts != null) { stopSpeech(); tts.shutdown(); tts = null; }
        if (web != null) { web.removeJavascriptInterface("AgriAndroid"); web.stopLoading(); web.destroy(); web = null; }
        super.onDestroy();
    }
}
