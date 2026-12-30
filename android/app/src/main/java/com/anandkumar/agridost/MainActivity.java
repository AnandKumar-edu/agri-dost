package com.anandkumar.agridost;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.speech.RecognizerIntent;
import android.speech.tts.TextToSpeech;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebSettings;
import android.widget.Toast;
import androidx.webkit.WebViewAssetLoader;
import androidx.webkit.WebViewClientCompat;
import org.json.JSONObject;
import java.io.ByteArrayInputStream;
import java.util.ArrayList;
import java.util.Locale;

public final class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String HOME = "https://" + HOST + "/assets/index.html";
    private static final int VOICE = 41;
    private WebView web;
    private TextToSpeech tts;
    private boolean ttsReady, voicePending;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        setContentView(web);
        web.setOnApplyWindowInsetsListener((view, insets) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                Insets bars = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.ime());
                view.setPadding(bars.left, bars.top, bars.right, bars.bottom);
            }
            return insets;
        });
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
    private void toast(String message) { Toast.makeText(this, message, Toast.LENGTH_LONG).show(); }

    public final class AgriBridge {
        @JavascriptInterface public void recognize() { runOnUiThread(MainActivity.this::recognize); }
        @JavascriptInterface public void speak(String text) { runOnUiThread(() -> MainActivity.this.speak(text)); }
        @JavascriptInterface public void share(String text) { runOnUiThread(() -> MainActivity.this.share(text)); }
    }

    private void recognize() {
        if (voicePending) return;
        Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "hi-IN");
        intent.putExtra(RecognizerIntent.EXTRA_PROMPT, "Apna kheti ka sawal boliye");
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
    private void speak(String text) {
        if (text == null || text.trim().isEmpty()) return;
        if (!ttsReady || tts == null) { toast("Text-to-speech service is not ready."); return; }
        int status = tts.setLanguage(Locale.forLanguageTag("hi-IN"));
        if (status == TextToSpeech.LANG_MISSING_DATA || status == TextToSpeech.LANG_NOT_SUPPORTED) {
            toast("Hindi voice is not installed. Enable Hindi in Android speech settings.");
            return;
        }
        tts.setSpeechRate(0.95f);
        int length = Math.min(text.length(), TextToSpeech.getMaxSpeechInputLength());
        tts.speak(text.substring(0, length), TextToSpeech.QUEUE_FLUSH, null, "agri-answer");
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
        if (tts != null) { tts.stop(); tts.shutdown(); tts = null; }
        if (web != null) { web.removeJavascriptInterface("AgriAndroid"); web.stopLoading(); web.destroy(); web = null; }
        super.onDestroy();
    }
}
