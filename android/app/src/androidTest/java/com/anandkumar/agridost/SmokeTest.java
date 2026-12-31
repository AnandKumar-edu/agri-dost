package com.anandkumar.agridost;
import static org.junit.Assert.*;
import android.webkit.WebView;
import android.graphics.Insets;
import android.os.Build;
import android.view.View;
import android.view.WindowInsets;
import android.speech.tts.Voice;
import android.speech.tts.TextToSpeech;
import java.util.Arrays;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.json.JSONTokener;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;

@RunWith(AndroidJUnit4.class)
public class SmokeTest {
    private String js(ActivityScenario<MainActivity> scenario,String script) throws Exception {
        AtomicReference<String> result=new AtomicReference<>();
        CountDownLatch done=new CountDownLatch(1);
        scenario.onActivity(a -> {
            WebView web=a.findViewById(R.id.agri_webview);
            web.evaluateJavascript(script,value->{result.set(value);done.countDown();});
        });
        assertTrue("JavaScript callback timed out",done.await(10,TimeUnit.SECONDS));
        Object parsed=new JSONTokener(result.get()).nextValue();
        return String.valueOf(parsed);
    }
    private void ready(ActivityScenario<MainActivity> scenario) throws Exception {
        for(int i=0;i<60;i++){
            if("true".equals(js(scenario,"typeof AgriQA==='object' && typeof AgriData==='object' && typeof window.agriLanguage==='function' && typeof window.agriNavigate==='function' && !!document.querySelector('#askBtn')")))return;
            Thread.sleep(250);
        }
        fail("Bundled web assets did not load");
    }
    @Test public void bundledQAndAAndBridge() throws Exception {
        try(ActivityScenario<MainActivity> scenario=ActivityScenario.launch(MainActivity.class)){
            ready(scenario);
            assertEquals("83",js(scenario,"AgriData.rows.length"));
            assertEquals("300",js(scenario,"AgriData.adaptedQuestions.length"));
            assertEquals("true",js(scenario,"typeof AgriAndroid.recognize==='function' && typeof AgriAndroid.speak==='function' && typeof AgriAndroid.stopSpeaking==='function' && typeof AgriAndroid.share==='function' && typeof AgriAndroid.exportDiary==='function'"));
            js(scenario,"window.agriNavigate('ask');document.getElementById('question').value='गेहूं को पहला पानी कब देना चाहिए?';document.getElementById('askBtn').click();true");
            for(int i=0;i<40;i++){
                if(js(scenario,"document.getElementById('sourceText').textContent").contains("Gehu ko pehla pani")){
                    assertEquals("true",js(scenario,"!document.getElementById('visualGuide').hidden"));
                    assertEquals("1 / 3",js(scenario,"document.getElementById('visualCount').textContent"));
                    js(scenario,"window.mediaLoaded=false;fetch('media/farm-1.webp').then(r=>r.ok?r.blob():null).then(b=>window.mediaLoaded=!!b&&b.size>0);true");
                    boolean loaded=false;
                    for(int j=0;j<20;j++){
                        if("true".equals(js(scenario,"window.mediaLoaded"))){loaded=true;break;}
                        Thread.sleep(200);
                    }
                    assertTrue("Bundled guide image failed to load",loaded);
                    assertEquals("true",js(scenario,"!document.getElementById('watchVideo').hidden"));
                    js(scenario,"window.guideRange=false;fetch('media/wheat-guide.mp4',{headers:{Range:'bytes=0-99'}}).then(r=>window.guideRange=r.status===206);true");
                    boolean ranged=false;
                    for(int j=0;j<20;j++){
                        if("true".equals(js(scenario,"window.guideRange"))){ranged=true;break;}
                        Thread.sleep(200);
                    }
                    assertTrue("Bundled wheat video range failed",ranged);
                    return;
                }
                Thread.sleep(250);
            }
            fail("Hindi answer failed");
        }
    }
    @Test public void contentRespectsSystemBarsAndCutout() throws Exception {
        try(ActivityScenario<MainActivity> scenario=ActivityScenario.launch(MainActivity.class)){
            ready(scenario);
            if(Build.VERSION.SDK_INT >= 30) scenario.onActivity(a -> {
                View container=a.findViewById(R.id.agri_content);
                WebView web=a.findViewById(R.id.agri_webview);
                WindowInsets rootInsets=a.getWindow().getDecorView().getRootWindowInsets();
                assertNotNull(rootInsets);
                Insets safe=rootInsets.getInsetsIgnoringVisibility(
                        WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                assertTrue("Status bar must have a top inset",safe.top>0);
                int[] parent=new int[2], child=new int[2];
                container.getLocationOnScreen(parent);
                web.getLocationOnScreen(child);
                assertEquals("Top safe area",safe.top,container.getPaddingTop());
                assertTrue("WebView must start below the status bar",child[1]>=parent[1]+safe.top);
                assertTrue("WebView must end above navigation bar",
                        child[1]+web.getHeight()<=parent[1]+container.getHeight()-safe.bottom);
                assertTrue("WebView must respect side cutouts",child[0]>=parent[0]+safe.left &&
                        child[0]+web.getWidth()<=parent[0]+container.getWidth()-safe.right);
            });
        }
    }
    @Test public void ranksInstalledVoicesAndExcludesNetworkByDefault() {
        Locale hi = Locale.forLanguageTag("hi-IN");
        Voice low = new Voice("low", hi, Voice.QUALITY_LOW, Voice.LATENCY_LOW, false, Collections.emptySet());
        Voice high = new Voice("high", hi, Voice.QUALITY_HIGH, Voice.LATENCY_NORMAL, false, Collections.emptySet());
        Voice cloud = new Voice("cloud", hi, Voice.QUALITY_VERY_HIGH, Voice.LATENCY_HIGH, true, Collections.emptySet());
        Voice absent = new Voice("missing", hi, Voice.QUALITY_VERY_HIGH, Voice.LATENCY_NORMAL, false,
                Collections.singleton(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED));
        Voice english = new Voice("en", Locale.US, Voice.QUALITY_VERY_HIGH, Voice.LATENCY_NORMAL, false, Collections.emptySet());
        HashSet<Voice> voices = new HashSet<>(Arrays.asList(low, high, cloud, absent, english));
        assertEquals(Arrays.asList(high, low), SpeechVoices.ranked(voices, hi, false));
        assertEquals(Arrays.asList(cloud, high, low), SpeechVoices.ranked(voices, hi, true));
    }
    @Test public void speechPhrasesPreserveTextAndSplitLongAnswers() {
        String text = "Water according to soil moisture. Confirm with your local expert.";
        List<String> phrases=SpeechVoices.phrases(text, Locale.ENGLISH, 32);
        assertTrue(phrases.size() >= 2);
        assertEquals(text,String.join(" ",phrases));
        for(String phrase:phrases) assertTrue(phrase.length()<=32);
    }
    @Test public void farmDashboardAndOfflineNavigation() throws Exception {
        try(ActivityScenario<MainActivity> scenario=ActivityScenario.launch(MainActivity.class)){
            ready(scenario);
            assertEquals("true",js(scenario,"!document.getElementById('home').hidden"));
            js(scenario,"window.agriNavigate('profile');document.getElementById('profileCrop').value='Wheat';document.getElementById('profileArea').value='2.5';document.getElementById('farmForm').requestSubmit();window.agriNavigate('home');true");
            assertEquals("Wheat",js(scenario,"document.getElementById('farmCrop').textContent"));
            assertEquals("2.5",js(scenario,"document.getElementById('farmArea').textContent"));
            assertEquals("true",js(scenario,"JSON.parse(localStorage.getItem('agriFarmProfileV1')).crop==='Wheat'"));
            js(scenario,"document.getElementById('askFarm').click();true");
            assertEquals("true",js(scenario,"!document.getElementById('ask').hidden && document.getElementById('question').value==='Wheat '"));
        }
    }
    @Test public void invalidAcreage() throws Exception {
        try(ActivityScenario<MainActivity> scenario=ActivityScenario.launch(MainActivity.class)){
            ready(scenario);
            js(scenario,"if(window.agriLanguage()!=='hi')document.getElementById('langBtn').click();true");
            String answer=js(scenario,"window.agriNavigate('tools');document.getElementById('acreInput').value='-2';document.getElementById('nInput').value='48';document.getElementById('pInput').value='20';document.getElementById('calcBtn').click();document.getElementById('calcOut').textContent");
            assertTrue(answer,answer.contains("एकड़ 0 से बड़ा"));
            String english=js(scenario,"document.getElementById('langBtn').click();document.getElementById('calcOut').textContent");
            assertTrue(english,english.contains("Area must be above 0"));
        }
    }
}
