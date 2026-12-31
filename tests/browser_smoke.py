from playwright.sync_api import sync_playwright
import json,os
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,args=['--no-sandbox'],executable_path=os.getenv('CHROMIUM_PATH'))
 context=browser.new_context(viewport={"width":1440,"height":1000},accept_downloads=True)
 page=context.new_page()
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto('http://127.0.0.1:8765/index.html')
 page.wait_for_function("navigator.serviceWorker.controller !== null")
 page.screenshot(path='agri-desktop.png',full_page=True)
 assert page.locator('#connectionStatus').inner_text().find('ऑफलाइन')>=0
 page.locator('#question').fill('गेहूं को पहला पानी कब देना चाहिए?')
 page.locator('#askBtn').click()
 assert '21–25' in page.locator('#answerText').inner_text()
 assert page.locator('#sourceLink').is_visible()
 assert page.locator('#answerKind').inner_text()=='स्रोत से जाँचा'
 assert page.locator('#visualGuide').is_visible()
 assert page.locator('#visualCount').inner_text()=='1 / 3'
 assert 'जड़' in page.locator('#visualStepTitle').inner_text()
 page.locator('#visualNext').click()
 assert page.locator('#visualCount').inner_text()=='2 / 3'
 page.locator('#visualPrev').click()
 assert page.locator('#visualCount').inner_text()=='1 / 3'
 page.locator('#langBtn').click()
 assert 'Better questions' in page.locator('h1').inner_text()
 assert '21–25 days' in page.locator('#answerText').inner_text()
 assert 'root' in page.locator('#visualStepTitle').inner_text().lower()
 page.locator('#saveAnswerBtn').click()
 assert 'wheat' in page.locator('#notesList').inner_text().lower()
 page.locator('#noteCrop').fill('Wheat')
 page.locator('#noteText').fill('Irrigation observed; no application performed.')
 page.locator('#noteForm button').click()
 assert page.locator('#notesList li').count()==2
 with page.expect_download() as download:
  page.locator('#exportNotes').click()
 d=download.value
 assert 'Field_Diary' in d.suggested_filename
 data=json.load(open(d.path()))
 assert len(data['notes'])==2
 page.locator('#acreInput').fill('2');page.locator('#nInput').fill('48');page.locator('#pInput').fill('20');page.locator('#calcBtn').click()
 assert 'Urea 174.7' in page.locator('#calcOut').inner_text(),page.locator('#calcOut').inner_text()
 page.locator('#acreInput').fill('-2');page.locator('#calcBtn').click()
 assert 'Area must be above 0' in page.locator('#calcOut').inner_text()
 page.locator('#langBtn').click()
 assert 'एकड़ 0 से बड़ा' in page.locator('#calcOut').inner_text()
 page.locator('#langBtn').click()
 page.locator('#question').fill('How much pesticide dose to mix?');page.locator('#askBtn').click()
 assert page.locator('#answerKind').inner_text()=='Safety limit'
 assert not page.locator('#visualGuide').is_visible()
 page.locator('#question').fill('कितना कीटनाशक डालें?');page.locator('#askBtn').click()
 assert page.locator('#answerKind').inner_text()=='Safety limit'
 assert not page.locator('#visualGuide').is_visible()
 assert 'not safe' in page.locator('#answerText').inner_text()
 page.locator('#question').fill('Dhan me fall armyworm');page.locator('#askBtn').click()
 assert page.locator('#answerKind').inner_text() not in ['Source-checked','Local authored']
 page.locator('#darkBtn').click()
 assert page.locator('body').evaluate("e=>e.classList.contains('dark')")
 page.screenshot(path='agri-dark.png',full_page=True)
 context.set_offline(True)
 page.reload()
 page.wait_for_selector('#notesList li')
 assert page.locator('#notesList li').count()==2
 page.locator('#question').fill('Mitti test kyun karwayein?')
 page.locator('#askBtn').click()
 assert 'soil test' in page.locator('#answerText').inner_text().lower()
 assert page.locator('#visualGuide').is_visible()
 assert page.evaluate("caches.match('./media/farm-4.webp').then(r=>!!r)")
 assert page.locator('#watchVideo').is_visible()
 page.locator('#watchVideo').click()
 page.wait_for_function("['media/soil-guide.mp4','media/soil-guide.webm'].includes(document.getElementById('guideVideo').getAttribute('src'))")
 page.wait_for_function("document.getElementById('guideVideo').readyState>=1")
 assert page.locator('#guideVideo').evaluate('v=>v.duration')>=14
 page.locator('#guideVideo').evaluate('v=>{v.currentTime=5.5}')
 page.wait_for_function("document.getElementById('videoCaptionCount').textContent==='2 / 3'")
 assert 'results' in page.locator('#videoCaptionTitle').inner_text().lower()
 assert page.evaluate("fetch('./media/soil-guide.mp4',{headers:{Range:'bytes=0-99'}}).then(r=>r.status)") == 206
 page.locator('#question').fill('Aloo ki buwai ka sahi samay kya hai?')
 page.locator('#askBtn').click()
 assert page.locator('#visualGuide').is_visible()
 assert page.locator('#visualPhoto').evaluate("e=>e.classList.contains('tile-19')")
 assert 'October' in page.locator('#visualStepText').inner_text()
 assert not page.locator('#watchVideo').is_visible()
 page.locator('#question').fill('Drip irrigation ka fayda kya hai?')
 page.locator('#askBtn').click()
 assert page.locator('#visualVideo').is_visible()
 page.locator('#visualVideo summary').click()
 # The HTML details toggle event is asynchronous. Wait for the real player source.
 page.wait_for_function("['media/drip-guide.mp4','media/drip-guide.webm'].includes(document.getElementById('guideVideo').getAttribute('src'))")
 page.wait_for_function("document.getElementById('guideVideo').readyState>=1")
 assert page.locator('#guideVideo').evaluate('v=>v.duration')>=14
 assert page.evaluate("fetch('./media/drip-guide.mp4',{headers:{Range:'bytes=0-99'}}).then(r=>r.status)") == 206
 assert 'offline' in page.locator('#connectionStatus').inner_text().lower()
 page.locator('#notesList li').first.locator('button').click()
 assert page.locator('#notesList li').count()==1
 assert not errors,errors
 mobile=browser.new_context(viewport={"width":390,"height":844},is_mobile=True,has_touch=True,device_scale_factor=1)
 m=mobile.new_page()
 m.goto('http://127.0.0.1:8765/index.html')
 m.screenshot(path='agri-mobile.png',full_page=True)
 m.locator('.topic-card').first.click()
 assert m.locator('#visualGuide').is_visible()
 m.locator('#visualNext').click()
 assert m.locator('#visualCount').inner_text()=='2 / 3'
 m.screenshot(path='agri-visual-mobile.png',full_page=True)
 assert m.evaluate('document.documentElement.scrollWidth <= innerWidth')
 # Simulate the Android JS bridge; large diary exports must be complete JSON, not truncated share text.
 native=browser.new_context()
 native.add_init_script("""window.AgriAndroid={exportDiary:(content,name)=>window.exportedDiary={content,name},recognize:()=>{},speak:(text,language,enhanced,token)=>window.spokenAnswer={text,language,enhanced,token},stopSpeaking:()=>{}};
 localStorage.setItem('agriFieldNotes',JSON.stringify(Array.from({length:100},(_,i)=>({id:String(i),crop:'Wheat',date:'2026-12-30',text:'Observation '.repeat(100)}))));""")
 n=native.new_page()
 n.goto('http://127.0.0.1:8765/index.html')
 n.locator('#exportNotes').click()
 exported=n.evaluate('window.exportedDiary')
 assert len(exported['content'])>8000 and len(json.loads(exported['content'])['notes'])==100
 assert exported['name'].endswith('.json')
 n.locator('#voiceBtn').click()
 n.evaluate("window.agriNativeVoiceResult('गेहूं को पहला पानी कब देना चाहिए?')")
 n.wait_for_function('window.spokenAnswer !== undefined')
 assert '21 से 25 दिन' in n.evaluate('window.spokenAnswer.text')
 assert '21–25 दिन' in n.locator('#answerText').inner_text()
 assert n.locator('#visualGuide').is_visible()
 assert n.locator('#watchVideo').is_visible()
 assert n.evaluate('window.spokenAnswer.enhanced') is False
 n.locator('#speakBtn').click()
 assert n.locator('#speakBtn').get_attribute('aria-pressed')=='false'
 print('PASS: offline reload, mobile layout, Hindi→English translation, 2 diary records, export, persistence, deletion, calculator, safety, unknown questions, sources, dark mode, no page errors.')
 browser.close()
