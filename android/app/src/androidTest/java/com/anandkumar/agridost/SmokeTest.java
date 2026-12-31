package com.anandkumar.agridost;
import static org.junit.Assert.*;
import android.webkit.WebView;
import android.graphics.Insets;
import android.os.Build;
import android.view.View;
import android.view.WindowInsets;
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
            if("true".equals(js(scenario,"typeof AgriQA==='object' && typeof AgriData==='object' && typeof window.agriLanguage==='function' && !!document.querySelector('#askBtn')")))return;
            Thread.sleep(250);
        }
        fail("Bundled web assets did not load");
    }
    @Test public void bundledQAndAAndBridge() throws Exception {
        try(ActivityScenario<MainActivity> scenario=ActivityScenario.launch(MainActivity.class)){
            ready(scenario);
            assertEquals("83",js(scenario,"AgriData.rows.length"));
            assertEquals("300",js(scenario,"AgriData.adaptedQuestions.length"));
            assertEquals("true",js(scenario,"typeof AgriAndroid.recognize==='function' && typeof AgriAndroid.speak==='function' && typeof AgriAndroid.share==='function' && typeof AgriAndroid.exportDiary==='function'"));
            js(scenario,"document.getElementById('question').value='गेहूं को पहला पानी कब देना चाहिए?';document.getElementById('askBtn').click();true");
            for(int i=0;i<40;i++){
                if(js(scenario,"document.getElementById('sourceText').textContent").contains("Gehu ko pehla pani"))return;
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
    @Test public void invalidAcreage() throws Exception {
        try(ActivityScenario<MainActivity> scenario=ActivityScenario.launch(MainActivity.class)){
            ready(scenario);
            js(scenario,"if(window.agriLanguage()!=='hi')document.getElementById('langBtn').click();true");
            String answer=js(scenario,"document.getElementById('acreInput').value='-2';document.getElementById('nInput').value='48';document.getElementById('pInput').value='20';document.getElementById('calcBtn').click();document.getElementById('calcOut').textContent");
            assertTrue(answer,answer.contains("एकड़ 0 से बड़ा"));
            String english=js(scenario,"document.getElementById('langBtn').click();document.getElementById('calcOut').textContent");
            assertTrue(english,english.contains("Area must be above 0"));
        }
    }
}
