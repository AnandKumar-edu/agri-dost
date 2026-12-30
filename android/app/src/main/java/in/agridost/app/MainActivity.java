package in.agridost.app;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Insets;
import android.os.Build;
import android.os.Bundle;
import android.speech.RecognizerIntent;
import android.speech.tts.TextToSpeech;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import org.json.JSONObject;
import java.io.ByteArrayInputStream;
import java.util.ArrayList;
import java.util.Locale;

/** Offline Android shell for the existing Agri Dost website. */
public final class MainActivity extends Activity {
    private static final String HOME = "file:///android_asset/index.html";
    private static final String ASSET_ROOT = "file:///android_asset/";
    private static final int SPEECH_REQUEST = 101;
    private WebView web;
    private TextToSpeech tts;
    private boolean ttsReady;
    private boolean speechPending;

    @Override
    public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(Color.rgb(234, 244, 232));
        getWindow().setNavigationBarColor(Color.rgb(234, 244, 232));
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.rgb(234, 244, 232));
        web = new WebView(this);
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        setContentView(root);

        if (Build.VERSION.SDK_INT >= 35) {
            root.setOnApplyWindowInsetsListener((view, windowInsets) -> {
                Insets bars = windowInsets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                Insets ime = windowInsets.getInsets(WindowInsets.Type.ime());
                view.setPadding(bars.left, bars.top, bars.right, Math.max(bars.bottom, ime.bottom));
                return WindowInsets.CONSUMED;
            });
            root.requestApplyInsets();
        }

        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false); // packaged android_asset URI is still supported
        settings.setAllowContentAccess(false);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setSupportMultipleWindows(false);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setBlockNetworkLoads(true); // this APK intentionally has no client API keys
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        web.addJavascriptInterface(new NativeBridge(), "AgriAndroid");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return !HOME.equals(request.getUrl().toString());
            }
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return !HOME.equals(url);
            }
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return restrict(request.getUrl().toString());
            }
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, String url) {
                return restrict(url);
            }
            @Override
            public void onPageFinished(WebView view, String url) {
                if (HOME.equals(url)) {
                    // Bind native controls after the original website's handlers are installed.
                    view.evaluateJavascript(
                        "(function() {"
                        + "var byId = function(id) { return document.getElementById(id); };"
                        + "byId('voiceBtn').onclick = function(){AgriAndroid.recognize();};"
                        + "byId('speakBtn').onclick = function(){AgriAndroid.speak(byId('answerText').textContent);};"
                        + "byId('shareBtn').onclick = function(){AgriAndroid.share(byId('question').value,byId('answerText').textContent);};"
                        + "})();", null);
                }
            }
        });
        tts = new TextToSpeech(this, status -> runOnUiThread(() -> {
            if (status == TextToSpeech.SUCCESS && tts != null) {
                int result = tts.setLanguage(new Locale("hi", "IN"));
                ttsReady = result != TextToSpeech.LANG_MISSING_DATA && result != TextToSpeech.LANG_NOT_SUPPORTED;
                tts.setSpeechRate(0.95f);
            }
        }));
        web.loadUrl(HOME);
    }

    // No remote resources or arbitrary local paths may access the JS bridge.
    private WebResourceResponse restrict(String url) {
        if (url.startsWith(ASSET_ROOT)) {
            String file = url.substring(ASSET_ROOT.length());
            if (file.equals("index.html") || file.equals("app.js") || file.equals("features.js")
                    || file.equals("style.css") || file.equals("config.js")) return null;
        }
        return new WebResourceResponse("text/plain", "utf-8", new ByteArrayInputStream(new byte[0]));
    }

    private void message(String text) {
        Toast.makeText(this, text, Toast.LENGTH_LONG).show();
    }

    public final class NativeBridge {
        @JavascriptInterface
        public void recognize() {
            runOnUiThread(() -> {
                if (speechPending) return;
                Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
                intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
                intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "hi-IN");
                intent.putExtra(RecognizerIntent.EXTRA_PROMPT, "Apna kheti ka sawal boliye");
                intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
                try {
                    speechPending = true;
                    startActivityForResult(intent, SPEECH_REQUEST);
                } catch (ActivityNotFoundException ex) {
                    speechPending = false;
                    message("Voice recognition available nahi hai. Sawal type karein.");
                }
            });
        }

        @JavascriptInterface
        public void speak(String answer) {
            if (answer == null || answer.trim().isEmpty()) return;
            final String text = limit(answer, 3500);
            runOnUiThread(() -> {
                if (!ttsReady || tts == null) {
                    message("Hindi voice unavailable hai. Android text-to-speech settings me Hindi voice install karein.");
                    return;
                }
                tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "agri-answer");
            });
        }

        @JavascriptInterface
        public void share(String question, String answer) {
            if (answer == null || answer.trim().isEmpty()) return;
            final String text = "🌾 Agri Dost salah\nSawal: " + limit(question, 1200)
                    + "\nJawab: " + limit(answer, 3500)
                    + "\nhttps://anandkumar-edu.github.io/agri-dost/";
            runOnUiThread(() -> {
                Intent intent = new Intent(Intent.ACTION_SEND);
                intent.setType("text/plain");
                intent.putExtra(Intent.EXTRA_TEXT, text);
                startActivity(Intent.createChooser(intent, "Agri Dost salah share karein"));
            });
        }
    }

    private static String limit(String text, int max) {
        return text == null ? "" : text.substring(0, Math.min(text.length(), max));
    }

    @Override
    protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (request != SPEECH_REQUEST) return;
        speechPending = false;
        if (result == RESULT_OK && data != null && web != null) {
            ArrayList<String> phrases = data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
            if (phrases != null && !phrases.isEmpty()) {
                String quoted = JSONObject.quote(limit(phrases.get(0), 1200));
                web.evaluateJavascript("document.getElementById('question').value=" + quoted + ";", null);
            }
        }
    }

    @Override
    protected void onDestroy() {
        if (tts != null) {
            tts.stop();
            tts.shutdown();
            tts = null;
        }
        if (web != null) {
            web.removeJavascriptInterface("AgriAndroid");
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }
}
