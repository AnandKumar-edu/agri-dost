/* Private, offline UI state. No telemetry, account, geolocation or farm data uploads. */
(function(){
  "use strict";
  const $=id=>document.getElementById(id);
  const get=(k,d)=>{try{return localStorage.getItem(k)??d;}catch{return d;}};
  const set=(k,v)=>{try{localStorage.setItem(k,v);return true;}catch{return false;}};
  const en={
    askNav:"Ask",toolsNav:"Farm tools",fieldNav:"Field diary",aboutNav:"About",heroTitle:"Better questions. Better farming.",heroText:"Ask about your farm — in your language.",start:"Ask a question ↓",install:"Install app",localStat:"Local Q&A entries (7 source-checked)",adaptedStat:"Adaption training questions",statNote:"Local advice and training data are kept separate.",assistant:"Farm assistant",askTitle:"What would you like to know?",questionLabel:"Ask in Hindi, Hinglish or English",voice:"🎙 Speak a question",submit:"Get advice →",examples:"Popular questions",chipWheat:"Wheat irrigation",chipRice:"Rice nitrogen",chipSoil:"Soil testing",chipDrip:"Drip irrigation",answer:"Your answer",sourceLink:"Read original source ↗",speak:"🔊 Listen",share:"↗ Share",saveAnswer:"＋ Save to diary",guideLabel:"Safety first",guideTitle:"How to ask a useful question",guide1:"Name your crop",guide1Text:"Wheat, rice, maize, vegetables…",guide2:"Describe the issue or task",guide2Text:"Yellow leaves, irrigation, soil testing…",guide3:"Confirm locally",guide3Text:"Consult KVK for pesticides, quantities and diagnosis.",trustTitle:"Clear limits, no guesswork",trustText:"If a reliable local match is unavailable, the app says so. Unreviewed generated training answers are not shown as advice.",toolsTitle:"Plan your field",calcTitle:"Fertilizer calculator",calcDesc:"Convert N and P₂O₅ targets from a soil test or expert into urea and DAP estimates. No default fertilizer dose.",area:"Field area (acres)",nTarget:"N (kg/acre)",pTarget:"P₂O₅ (kg/acre)",calculate:"Calculate",calendarTitle:"Crop calendar",calendarDesc:"Indicative North Indian crop windows. Timing changes by location and variety.",cropSelect:"Choose crop",fieldTitle:"Keep a field record",noteTitle:"Today's field diary",noteDesc:"Record irrigation, nutrients, pests and observations on this device. No sign-in.",noteCrop:"Crop",noteDate:"Date",noteText:"Observation / work",saveNote:"Add record",records:"My records",export:"Export ↓",localOnly:"Only on this device. Clearing browser data may delete records.",history:"Recent questions",clear:"Clear",aboutTitle:"Small data, local usefulness",pipeline1:"Training questions expanded with Adaptive Data (run documented in README).",pipeline2:"Source-checked Q&A entries. Other local answers are authored, not independently validated.",offlineLabel:"Offline",pipeline3:"Local retrieval, safe fallback and optional server-side AI.",repo:"Code, tests and implementation ↗",disclaimer:"General farming information, not diagnosis or pesticide dosage. Confirm field-specific guidance with local KVK or an agriculture officer.",
    homeNav:"Home",profileNav:"My profile",homeAsk:"What would you like to know?",homeAskHint:"Ask by voice or text. Learn with pictures, too.",homeVoice:"Speak a question",homeType:"⌨ Type a question",myFarm:"My farm",editFarm:"Add / edit farm",farmEmpty:"Add your crop and sowing date.",daysSince:"Days since sowing",askFarm:"Ask about this crop",favorites:"Saved questions",tasks:"Farm tasks",taskHint:"Choose your own dates. Tasks are shown in the app, not as phone notifications.",taskTitle:"Task",addTask:"Add task",profileHint:"No account. Details stay on this device.",sowingDate:"Sowing date (optional)",farmPlace:"Village / district (optional)",irrigation:"Irrigation method",optional:"Not selected",irRain:"Rain-fed",irDrip:"Drip",irSprinkler:"Sprinkler",irSurface:"Surface irrigation",irOther:"Other",saveFarm:"Save farm",removeFarm:"Remove farm details",displaySettings:"Reading settings",largeText:"Larger text",tasksDue:"Due",tasksUpcoming:"Upcoming",noTasksHome:"Add a farm task",invalidFarm:"Check crop, area and sowing date (not in the future).",confirmRemoveFarm:"Remove your farm profile? Diary and saved questions will remain.",noFavorites:"No saved questions yet.",openAnswer:"Open answer",favoriteAdd:"☆ Save",favoriteSaved:"★ Saved",favoritesFull:"50 saved questions maximum. Remove one first.",emptyTasks:"No tasks yet.",taskDone:"Done",taskDue:"Due",taskUpcoming:"Upcoming",undoTask:"Undo",completeTask:"Mark done",tasksFull:"100 tasks maximum. Remove an old task first.",
    loading:"Finding an answer…",voiceSettings:"Voice settings",visualTitle:"Understand with pictures",visualSummary:"Illustrated answer",seePictures:"▧ Pictures",watchVideo:"▶ Watch video",visualModeNote:"These are the original local answer words. The picture is context, not verification.",visualPrev:"‹ Previous",visualNext:"Next ›",visualPlay:"▶ Play",visualPause:"⏸ Pause",visualDisclaimer:"Illustrations for learning, not photos of your field or a diagnosis.",sourceDetails:"Source and details",videoTitle:"▶ Short illustrated video",videoNote:"Silent illustrated video. The captions change with the pictures.",voiceAuto:"Speak a question, hear the answer automatically.",enhancedVoice:"Enhanced online voice (optional)",enhancedVoiceHint:"Uses a higher-quality voice when available. Answer text may be sent to your device speech provider. Offline voice is the default.",stopSpeech:"⏹ Stop",speechFallback:"Using the installed offline voice.",speechError:"Speech unavailable. Install a voice in your device speech settings.",listening:"🎙 Listening…",voiceUnavailable:"Speech recognition is not available here. You can type your question.",voiceError:"Speech recognition failed. Try again or type.",checked:"Source-checked",authored:"Local authored",online:"AI-generated",safety:"Safety limit",review:"Training-only",unknown:"No local match",nextLocal:"Confirm field-specific decisions with local KVK; not every local answer has independent validation.",nextOnline:"Generated response — verify before acting.",nextUnknown:"Describe the crop, issue and growth stage; ask local KVK for support.",noHistory:"No questions yet",emptyNotes:"No field records yet",saved:"Saved on this device.",storageError:"Could not save to this device. Check browser storage.",deleted:"Record removed.",remove:"Remove",offline:"Offline — local answers ready",ready:"Offline-ready — local knowledge",onlineState:"Local knowledge available",native:"Offline-ready — bundled Android app",modelOff:"The project reports completed AutoScientist training; a deployed model has not been verified. This demo uses local retrieval.",modelConfigured:"Optional AI backend configured. Responses are labelled; local fallback remains available.",maxNotes:"Diary is full (100 records). Export or remove older records first.",noNotes:"No records to export.",savedAnswer:"Answer saved to field diary.",languageNotice:"The interface is English; answers without reviewed English translations remain in Hindi/Hinglish."
  };
  const hi={
    tasksDue:"देय",tasksUpcoming:"आने वाले",noTasksHome:"खेती का काम जोड़ें",invalidFarm:"फसल, क्षेत्रफल और बुवाई की तारीख जाँचें (भविष्य की तारीख नहीं)।",confirmRemoveFarm:"खेत की प्रोफ़ाइल हटाएं? डायरी और सहेजे सवाल रहेंगे।",noFavorites:"अभी कोई सहेजा सवाल नहीं।",openAnswer:"जवाब खोलें",favoriteAdd:"☆ सेव करें",favoriteSaved:"★ सेव है",favoritesFull:"अधिकतम 50 सवाल। पहले कोई हटाएं।",emptyTasks:"अभी कोई काम नहीं।",taskDone:"पूरा",taskDue:"देय",taskUpcoming:"आने वाला",undoTask:"वापस करें",completeTask:"पूरा करें",tasksFull:"अधिकतम 100 काम। पहले पुराना काम हटाएं।",
    loading:"जवाब खोज रहे हैं…",visualPause:"⏸ रोकें",visualSummary:"तस्वीरों के साथ जवाब",stopSpeech:"⏹ रोकें",speechFallback:"डिवाइस की ऑफलाइन आवाज़ इस्तेमाल हो रही है।",speechError:"आवाज़ उपलब्ध नहीं है। डिवाइस की स्पीच सेटिंग में आवाज़ इंस्टॉल करें।",listening:"🎙 सुन रहे हैं…",voiceUnavailable:"यहाँ बोलकर पूछने की सुविधा नहीं है। सवाल लिखें।",voiceError:"आवाज़ समझ नहीं आई। फिर कोशिश करें या लिखें।",checked:"स्रोत से जाँचा",authored:"स्थानीय लिखा उत्तर",online:"AI से बना जवाब",safety:"सुरक्षा सीमा",review:"केवल प्रशिक्षण डेटा",unknown:"स्थानीय जवाब नहीं",nextLocal:"खेत के लिए निर्णय लेने से पहले KVK से पुष्टि करें। सभी स्थानीय जवाब स्वतंत्र रूप से जाँचे नहीं गए हैं।",nextOnline:"AI से बना जवाब — अमल करने से पहले पुष्टि करें।",nextUnknown:"फसल, समस्या और अवस्था बताएं; स्थानीय KVK से सहायता लें।",noHistory:"अभी कोई सवाल नहीं",emptyNotes:"अभी कोई रिकॉर्ड नहीं",saved:"इस डिवाइस पर सेव हुआ।",storageError:"रिकॉर्ड सेव नहीं हुआ। डिवाइस स्टोरेज जाँचें।",deleted:"रिकॉर्ड हटाया।",remove:"हटाएं",offline:"ऑफलाइन — स्थानीय जवाब उपलब्ध",ready:"ऑफलाइन तैयार — स्थानीय ज्ञान",onlineState:"स्थानीय ज्ञान उपलब्ध",native:"ऑफलाइन तैयार — Android ऐप",modelOff:"परियोजना के अनुसार AutoScientist प्रशिक्षण पूरा हुआ है; तैनात मॉडल अभी सत्यापित नहीं है। यह डेमो स्थानीय जानकारी का उपयोग करता है।",modelConfigured:"वैकल्पिक AI backend सेट है। AI जवाब अलग से चिह्नित हैं; स्थानीय जवाब उपलब्ध हैं।",maxNotes:"डायरी भर गई है (100 रिकॉर्ड)। पहले निर्यात करें या रिकॉर्ड हटाएं।",noNotes:"निर्यात के लिए रिकॉर्ड नहीं हैं।",savedAnswer:"जवाब खेत डायरी में सेव है।",languageNotice:"कुछ स्थानीय जवाब हिंदी/Hinglish में हैं।"
  };
  document.querySelectorAll("[data-i18n]").forEach(el=>{hi[el.dataset.i18n]=el.textContent;});
  let lang=get("agriLanguage","hi")==="en"?"en":"hi";
  window.agriT=key=>(lang==="en"?en:hi)[key]||"";
  window.agriLanguage=()=>lang;
  const t=key=>window.agriT(key);
  let cacheReady=false;
  function status(){
    $("connectionStatus").textContent=t(window.AgriAndroid?"native":navigator.onLine===false?"offline":cacheReady?"ready":"onlineState");
    $("modelStatus").textContent=t(window.AGRI_API_URL&&!window.AgriAndroid?"modelConfigured":"modelOff");
  }
  function language(){
    document.documentElement.lang=lang;
    document.querySelectorAll("[data-i18n]").forEach(el=>{if(t(el.dataset.i18n))el.textContent=t(el.dataset.i18n);});
    $("langBtn").textContent=lang==="hi"?"EN":"हिंदी";
    $("question").placeholder=lang==="hi"?"जैसे: गेहूं को पहला पानी कब देना चाहिए?":"e.g. When to irrigate wheat?";
    $("noteCrop").placeholder=lang==="hi"?"गेहूं":"Wheat";
    $("noteText").placeholder=lang==="hi"?"आज खेत में क्या देखा या किया?":"What did you observe or do today?";
    status();renderNotes();
    window.agriRefreshAnswer?.();
    document.dispatchEvent(new CustomEvent("agri:language"));
  }
  $("langBtn").onclick=()=>{if($("question").readOnly)return;lang=lang==="hi"?"en":"hi";set("agriLanguage",lang);language();};
  $("localCount").textContent=String(AgriData.rows.length);
  $("adaptedCount").textContent=String(AgriData.adaptedQuestions.length);
  $("reviewCount").textContent=String(AgriData.rows.filter(x=>x.source).length);
  function dateNow(){const n=new Date();return [n.getFullYear(),String(n.getMonth()+1).padStart(2,"0"),String(n.getDate()).padStart(2,"0")].join("-");}
  $("noteDate").value=dateNow();
  let notes=[];
  try{const v=JSON.parse(get("agriFieldNotes","[]"));if(Array.isArray(v))notes=v.filter(n=>n&&typeof n.id==="string"&&typeof n.crop==="string"&&typeof n.date==="string"&&typeof n.text==="string").slice(0,100);}catch{}
  function renderNotes(){
    const list=$("notesList");list.replaceChildren();
    if(!notes.length){const li=document.createElement("li");li.textContent=t("emptyNotes");list.appendChild(li);return;}
    for(const note of notes){
      const li=document.createElement("li"),heading=document.createElement("strong"),date=document.createElement("small"),txt=document.createElement("p"),del=document.createElement("button");
      heading.textContent=note.crop;date.textContent=note.date;txt.textContent=note.text;del.type="button";del.className="tool";del.textContent=t("remove");del.setAttribute("aria-label",t("remove")+" "+note.crop+" "+note.date);
      del.onclick=()=>{const next=notes.filter(n=>n.id!==note.id);if(set("agriFieldNotes",JSON.stringify(next))){notes=next;renderNotes();$("noteStatus").textContent=t("deleted");}else $("noteStatus").textContent=t("storageError");};
      li.append(heading,date,txt,del);list.appendChild(li);
    }
  }
  function add(crop,date,text,notice){
    if(notes.length>=100){notice.textContent=t("maxNotes");return false;}
    const next=[{id:globalThis.crypto?.randomUUID?.()||String(Date.now())+"-"+Math.random(),crop:crop.slice(0,50),date,text:text.slice(0,1500)},...notes];
    if(!set("agriFieldNotes",JSON.stringify(next))){notice.textContent=t("storageError");return false;}
    notes=next;renderNotes();notice.textContent=t("saved");return true;
  }
  $("noteForm").addEventListener("submit",e=>{e.preventDefault();const crop=$("noteCrop").value.trim(),date=$("noteDate").value,text=$("noteText").value.trim();if(!crop||!date||!text)return;if(add(crop,date,text,$("noteStatus")))$("noteText").value="";});
  let answer=null;
  document.addEventListener("agri:answered",e=>{answer=e.detail;});
  document.addEventListener("agri:answerLanguage",e=>{answer=e.detail;});
  $("saveAnswerBtn").onclick=()=>{if(!answer)return;if(add(answer.question,dateNow(),answer.answer+"\n"+answer.source,$("answerNotice")))$("answerNotice").textContent=t("savedAnswer");};
  $("exportNotes").onclick=()=>{
    if(!notes.length){$("noteStatus").textContent=t("noNotes");return;}
    const content=JSON.stringify({version:1,exportedAt:new Date().toISOString(),notes},null,2);
    if(window.AgriAndroid){
      try{if(typeof window.AgriAndroid.exportDiary!=="function")throw Error("File export unsupported");window.AgriAndroid.exportDiary(content,"Agri_Dost_Field_Diary_"+dateNow()+".json");}
      catch{$("noteStatus").textContent=t("storageError");}
      return;
    }
    const url=URL.createObjectURL(new Blob([content],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="Agri_Dost_Field_Diary_"+dateNow()+".json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  let prompt=null;
  window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();prompt=e;$("installBtn").hidden=false;});
  $("installBtn").onclick=async()=>{if(!prompt)return;try{await prompt.prompt();await prompt.userChoice;}finally{prompt=null;$("installBtn").hidden=true;}};
  window.addEventListener("appinstalled",()=>{$("installBtn").hidden=true;});
  window.addEventListener("online",status);window.addEventListener("offline",status);
  // Android bundles these assets and never registers a browser worker.
  if(!window.AgriAndroid&&"serviceWorker" in navigator){navigator.serviceWorker.register("./sw.js").then(()=>navigator.serviceWorker.ready).then(()=>{cacheReady=true;status();}).catch(()=>{});}
  if(window.AgriAndroid)document.querySelectorAll('a[target="_blank"]').forEach(a=>a.removeAttribute("target"));
  language();
})();
