package com.anandkumar.agridost;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.ClipData;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Matrix;
import android.provider.MediaStore;
import android.util.Base64;
import android.media.ExifInterface;
import androidx.core.content.FileProvider;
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
    private static final int VOICE = 41, EXPORT_DIARY = 42, CROP_CAMERA = 43, CROP_GALLERY = 44;
    private static final int MAX_PHOTO_BYTES = 12 * 1024 * 1024;
    private static final long MAX_PHOTO_PIXELS = 40_000_000L;
    private static final int MAX_DIARY_BYTES = 2_000_000;
    private WebView web;
    private TextToSpeech tts;
    private boolean ttsReady, voicePending, exportPending;
    private SpeechJob speechJob;
    private boolean photoPending;
    private String photoToken;
    private File captureFile;
    private Uri captureUri;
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
        // A killed process cannot resume its WebView callback. Purge old private captures.
        File captureDir = new File(getCacheDir(), "crop-captures");
        File[] oldCaptures = captureDir.listFiles();
        if (oldCaptures != null) for (File old : oldCaptures) old.delete();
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
                "extension.umn.edu", "apps.extension.umn.edu", "blog-crop-news.extension.umn.edu",
                "www.knowledgebank.irri.org", "www.nrcs.usda.gov", "github.com").contains(host)) return;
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
        @JavascriptInterface public void selectCropPhoto(boolean camera, String token) { runOnUiThread(() -> MainActivity.this.selectCropPhoto(camera, token)); }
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
        if (request == CROP_CAMERA || request == CROP_GALLERY) {
            completeCropPhoto(request, result, data);
            return;
        }
        if (request != VOICE) return;
        voicePending = false;
        ArrayList<String> results = result == RESULT_OK && data != null
                ? data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS) : null;
        finishVoice(results == null || results.isEmpty() ? "" : results.get(0));
    }
    // Only user-selected images are read. No storage, camera, Internet or broad
    // WebView content access permission is needed. A tiny preview is sent to JS.
    static boolean supportedCropImage(String mime) {
        return "image/jpeg".equals(mime) || "image/png".equals(mime) || "image/webp".equals(mime);
    }
    static boolean validCropDimensions(int width, int height) {
        return width > 0 && height > 0 && (long) width * height <= MAX_PHOTO_PIXELS;
    }
    private void selectCropPhoto(boolean camera, String token) {
        if (token == null || !token.matches("[0-9]{1,16}")) return;
        if (photoPending) { notifyCropPhoto(token, "", "scanBusy"); return; }
        photoPending = true;
        photoToken = token;
        try {
            Intent intent;
            if (camera) {
                File dir = new File(getCacheDir(), "crop-captures");
                if (!dir.exists() && !dir.mkdirs()) throw new IOException("capture folder");
                captureFile = File.createTempFile("crop-", ".jpg", dir);
                captureUri = FileProvider.getUriForFile(this, getPackageName() + ".crop-photo", captureFile);
                intent = new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
                intent.putExtra(MediaStore.EXTRA_OUTPUT, captureUri);
                intent.setClipData(ClipData.newRawUri("Crop photo", captureUri));
                intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
            } else {
                intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType("image/*");
                intent.putExtra(Intent.EXTRA_MIME_TYPES, new String[]{"image/jpeg","image/png","image/webp"});
                intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            }
            startActivityForResult(intent, camera ? CROP_CAMERA : CROP_GALLERY);
        } catch (IOException | ActivityNotFoundException | SecurityException | IllegalArgumentException e) {
            clearCapture();
            photoPending = false; photoToken = null;
            notifyCropPhoto(token, "", "scanNativeUnavailable");
        }
    }
    private void clearCapture() {
        if (captureUri != null) {
            try { revokeUriPermission(captureUri, Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION); }
            catch (RuntimeException ignored) {}
        }
        if (captureFile != null) captureFile.delete();
        captureFile = null; captureUri = null;
    }
    private void completeCropPhoto(int request, int result, Intent data) {
        if (!photoPending || photoToken == null) { clearCapture(); return; }
        final String token = photoToken;
        final Uri uri = request == CROP_CAMERA ? captureUri : (data == null ? null : data.getData());
        if (result != RESULT_OK || uri == null || !"content".equals(uri.getScheme())) {
            clearCapture(); photoPending = false; photoToken = null;
            notifyCropPhoto(token, "", "scanCancelled"); return;
        }
        // A provider may not report a trustworthy size. Bound the stream ourselves.
        new Thread(() -> {
            String preview = "", error = "";
            try (InputStream input = getContentResolver().openInputStream(uri);
                 ByteArrayOutputStream bytes = new ByteArrayOutputStream()) {
                if (input == null || (request == CROP_GALLERY && !supportedCropImage(getContentResolver().getType(uri))))
                    throw new IOException("unsupported image");
                byte[] buffer = new byte[8192]; int count;
                while ((count = input.read(buffer)) != -1) {
                    if (bytes.size() + count > MAX_PHOTO_BYTES) throw new IOException("photo too large");
                    bytes.write(buffer, 0, count);
                }
                byte[] raw = bytes.toByteArray();
                BitmapFactory.Options bounds = new BitmapFactory.Options();
                bounds.inJustDecodeBounds = true;
                BitmapFactory.decodeByteArray(raw, 0, raw.length, bounds);
                if (!supportedCropImage(bounds.outMimeType) || !validCropDimensions(bounds.outWidth, bounds.outHeight)) {
                    error = bounds.outWidth<=0||bounds.outHeight<=0||!supportedCropImage(bounds.outMimeType) ? "scanBadImage" : "scanTooLarge";
                } else {
                    BitmapFactory.Options opts = new BitmapFactory.Options();
                    opts.inSampleSize = 1;
                    while (Math.max(bounds.outWidth,bounds.outHeight) / opts.inSampleSize > 1400) opts.inSampleSize *= 2;
                    Bitmap image = BitmapFactory.decodeByteArray(raw,0,raw.length,opts);
                    if (image == null) throw new IOException("decode");
                    Bitmap rotated = image;
                    try {
                        if (Build.VERSION.SDK_INT >= 24 && "image/jpeg".equals(bounds.outMimeType)) {
                            int orientation = new ExifInterface(new ByteArrayInputStream(raw))
                                    .getAttributeInt(ExifInterface.TAG_ORIENTATION, ExifInterface.ORIENTATION_NORMAL);
                            Matrix matrix = new Matrix();
                            switch (orientation) {
                                case 2: matrix.setScale(-1,1); break;
                                case 3: matrix.setRotate(180); break;
                                case 4: matrix.setScale(1,-1); break;
                                case 5: matrix.setRotate(90); matrix.postScale(-1,1); break;
                                case 6: matrix.setRotate(90); break;
                                case 7: matrix.setRotate(-90); matrix.postScale(-1,1); break;
                                case 8: matrix.setRotate(-90); break;
                            }
                            if (!matrix.isIdentity()) rotated=Bitmap.createBitmap(image,0,0,image.getWidth(),image.getHeight(),matrix,true);
                        }
                    } catch (IOException | RuntimeException ignored) {}
                    Bitmap scaled = rotated;
                    try {
                        float ratio = Math.min(1f,720f/Math.max(rotated.getWidth(),rotated.getHeight()));
                        scaled = Bitmap.createScaledBitmap(rotated, Math.max(1,Math.round(rotated.getWidth()*ratio)), Math.max(1,Math.round(rotated.getHeight()*ratio)),true);
                        ByteArrayOutputStream output = new ByteArrayOutputStream();
                        // Cap the PNG preview well below Android's Binder transaction limit.
                        // Resize further only if the photo is too complex to encode in 220 KiB.
                        for (int attempt=0; attempt<10; attempt++) {
                            output.reset();
                            if (!scaled.compress(Bitmap.CompressFormat.PNG,100,output)) throw new IOException("encode");
                            if (output.size()<=220*1024) break;
                            Bitmap smaller=Bitmap.createScaledBitmap(scaled,Math.max(1,(int)(scaled.getWidth()*.75)),Math.max(1,(int)(scaled.getHeight()*.75)),true);
                            if (scaled!=rotated && scaled!=smaller) scaled.recycle();
                            scaled=smaller;
                        }
                        if(output.size()>220*1024)throw new IOException("preview too large");
                        preview = Base64.encodeToString(output.toByteArray(), Base64.NO_WRAP);
                    } finally {
                        if (scaled != rotated) scaled.recycle();
                        if (rotated != image) rotated.recycle();
                        image.recycle();
                    }
                }
            } catch (IOException | RuntimeException e) { error = "scanBadFile"; }
            catch (OutOfMemoryError e) { error = "scanTooLarge"; }
            final String value = preview, status = error;
            runOnUiThread(() -> {
                clearCapture(); photoPending = false; photoToken = null;
                notifyCropPhoto(token, value, status);
            });
        }, "AgriCropPhoto").start();
    }
    private void notifyCropPhoto(String token, String image, String error) {
        if (web == null) return;
        web.evaluateJavascript("window.agriNativePhotoResult && window.agriNativePhotoResult(" +
                JSONObject.quote(token) + "," + JSONObject.quote(image) + "," + JSONObject.quote(error) + ")", null);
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
        clearCapture(); photoPending = false; photoToken = null;
        if (tts != null) { stopSpeech(); tts.shutdown(); tts = null; }
        if (web != null) { web.removeJavascriptInterface("AgriAndroid"); web.stopLoading(); web.destroy(); web = null; }
        super.onDestroy();
    }
}
