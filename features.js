// Optional browser capabilities and persistent settings.
(function(){
  const $=id=>document.getElementById(id);
  const get=(key,fallback)=>{try{return localStorage.getItem(key)??fallback;}catch{return fallback;}};
  const put=(key,value)=>{try{localStorage.setItem(key,value);}catch{}};
  const tr=(key,fallback)=>window.agriT?.(key)||fallback;
  const darkBtn=$("darkBtn");
  if(get("agriDark","0")==="1")document.body.classList.add("dark");
  darkBtn.setAttribute("aria-pressed",String(document.body.classList.contains("dark")));
  darkBtn.onclick=()=>{
    const dark=document.body.classList.toggle("dark");
    darkBtn.setAttribute("aria-pressed",String(dark));
    put("agriDark",dark?"1":"0");
  };
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  let recognition=null,nativePending=false,latest=null,speaking=false,speechSession=0;
  const bridge=window.AgriAndroid;
  // Prime the browser voice list while the app loads.
  try{window.speechSynthesis?.getVoices?.();}catch{}
  const enhanced=$("enhancedVoice");
  enhanced.checked=get("agriEnhancedVoice","0")==="1";
  enhanced.onchange=()=>{put("agriEnhancedVoice",enhanced.checked?"1":"0");stopPlayback();};
  const resetVoice=()=>{$("voiceBtn").textContent=tr("voice","🎤 Bol kar poochho");$("voiceBtn").setAttribute("aria-pressed","false");};
  function submitVoice(transcript){
    if(typeof transcript!=="string"||$("question").readOnly)return;
    const question=transcript.trim().slice(0,500);
    if(!question)return;
    $("question").value=question;
    return ask({voice:true});
  }
  window.agriNativeVoiceResult=transcript=>{
    if(!nativePending)return;
    nativePending=false;resetVoice();
    return submitVoice(transcript);
  };
  $("voiceBtn").onclick=()=>{
    if(nativePending||recognition||$("question").readOnly)return;
    stopPlayback();
    $("voiceStatus").textContent="";
    if(bridge && typeof bridge.recognize==="function"){
      nativePending=true;
      $("voiceBtn").setAttribute("aria-pressed","true");
      $("voiceBtn").textContent=tr("listening","🎙️ Sun raha hun...");
      try {bridge.recognize(window.agriLanguage?.()==="en"?"en-IN":"hi-IN");}
      catch {nativePending=false;resetVoice();$("voiceStatus").textContent=tr("voiceError","Voice input could not start.");}
      return;
    }
    if(!SR){$("voiceStatus").textContent=tr("voiceUnavailable","Is browser me voice input nahi hai. Chrome try karein.");return;}
    const r=new SR();recognition=r;r.lang=window.agriLanguage?.()==="en"?"en-IN":"hi-IN";r.interimResults=false;
    let transcript="";
    const reset=()=>{recognition=null;resetVoice();};
    // Wait until recognition really ends; never submit interim or canceled speech.
    r.onresult=e=>{
      if(recognition!==r)return;
      const finals=Array.from(e.results).filter(result=>result.isFinal!==false);
      transcript=finals.map(result=>result[0]?.transcript||"").join(" ");
    };
    r.onerror=()=>{if(recognition!==r)return;reset();$("voiceStatus").textContent=tr("voiceError","Awaaz samajh nahi aayi, phir try karein.");};
    r.onend=()=>{if(recognition!==r)return;reset();return submitVoice(transcript);};
    try {r.start();$("voiceBtn").setAttribute("aria-pressed","true");$("voiceBtn").textContent=tr("listening","🎙️ Sun raha hun...");}
    catch {reset();$("voiceStatus").textContent=tr("voiceError","Voice input could not start.");}
  };
  // Convert only numeric ranges in speech. Keep the displayed/shared answer intact.
  const speechText=(text,language)=>text.replace(
    /(^|[^\p{L}\p{N}.,+\-–—−])([0-9०-९]+(?:[.,][0-9०-९]+)?)(?:[ \t]*[–—][ \t]*|-)([0-9०-९]+(?:[.,][0-9०-९]+)?)(?![\p{L}\p{N}]|[.,][0-9०-९]|[-–—−][0-9०-९])/gu,
    (_match,prefix,start,end)=>prefix+start+(language==="en-IN"?" to ":" से ")+end
  );
  function setSpeaking(value){
    speaking=value;
    $("speakBtn").textContent=value?tr("stopSpeech","⏹ Stop"):tr("speak","🔊 Listen");
    $("speakBtn").setAttribute("aria-pressed",String(value));
  }
  function stopPlayback(){
    speechSession++;
    try{if(speaking&&bridge?.stopSpeaking)bridge.stopSpeaking();}catch{}
    try{if(speaking&&window.speechSynthesis)window.speechSynthesis.cancel();}catch{}
    setSpeaking(false);$("speechStatus").textContent="";
  }
  window.agriNativeSpeechState=(token,state)=>{
    if(String(token)!==String(speechSession))return;
    if(state==="fallback"){$("speechStatus").textContent=tr("speechFallback","Using the installed offline voice.");return;}
    setSpeaking(false);
    if(state==="error")$("speechStatus").textContent=tr("speechError","Speech unavailable. Install a voice in device speech settings.");
  };
  function bestBrowserVoice(speechLang,online){
    const lang=speechLang.toLowerCase();
    const voices=(window.speechSynthesis.getVoices?.()||[]).filter(v=>
      v.lang?.toLowerCase().split(/[-_]/)[0]===lang.split("-")[0]&&(online||v.localService===true));
    const score=v=>(v.lang.toLowerCase().replace("_","-")===lang?100:0)+
      (/natural|enhanced|premium|neural/i.test(v.name)?20:0)+
      (online&&!v.localService?5:0)+(v.default?1:0);
    return voices.sort((a,b)=>score(b)-score(a))[0];
  }
  function speakAnswer(answer){
    if(!answer?.answer)return;
    stopPlayback();
    const speechLang=window.agriLanguage?.()==="en"&&(answer.result?.answerEn||answer.result?.kind==="online")&&!/\p{Script=Devanagari}/u.test(answer.answer)?"en-IN":"hi-IN";
    const spoken=speechText(answer.answer,speechLang);
    const token=String(speechSession);
    const online=enhanced.checked===true;
    if(bridge && typeof bridge.speak==="function"){
      setSpeaking(true);
      try{bridge.speak(spoken,speechLang,online,token);}
      catch{window.agriNativeSpeechState(token,"error");}
      return;
    }
    if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){window.agriNativeSpeechState(token,"error");return;}
    const useOnline=online&&window.navigator?.onLine!==false;
    const voice=bestBrowserVoice(speechLang,useOnline);
    if(!voice){window.agriNativeSpeechState(token,"error");return;}
    const utterance=new SpeechSynthesisUtterance(spoken);
    utterance.voice=voice;utterance.lang=speechLang;utterance.rate=0.91;utterance.pitch=1.0;
    utterance.onend=()=>window.agriNativeSpeechState(token,"done");
    utterance.onerror=()=>{
      if(String(speechSession)!==token)return;
      // If a chosen network voice fails, retry using an installed local voice.
      const local=!voice.localService&&bestBrowserVoice(speechLang,false);
      if(local){
        $("speechStatus").textContent=tr("speechFallback","Using the installed offline voice.");
        const fallback=new SpeechSynthesisUtterance(spoken);
        fallback.voice=local;fallback.lang=speechLang;fallback.rate=0.91;fallback.pitch=1.0;
        fallback.onend=()=>window.agriNativeSpeechState(token,"done");
        fallback.onerror=()=>window.agriNativeSpeechState(token,"error");
        window.speechSynthesis.speak(fallback);
      }else window.agriNativeSpeechState(token,"error");
    };
    setSpeaking(true);
    try{window.speechSynthesis.speak(utterance);}catch{window.agriNativeSpeechState(token,"error");}
  }
  $("speakBtn").onclick=()=>{if(speaking)stopPlayback();else speakAnswer(latest);};
  document.addEventListener("agri:asking",event=>{
    stopPlayback();
    if(!event.detail.voice){
      nativePending=false;
      if(recognition){const active=recognition;recognition=null;try{active.abort();}catch{}}
      resetVoice();
    }
  });
  document.addEventListener("agri:view",event=>{
    if(event.detail.previous!=="ask"||event.detail.view==="ask")return;
    stopPlayback();nativePending=false;
    if(recognition){const active=recognition;recognition=null;try{active.abort();}catch{}}
    resetVoice();
  });
  $("shareBtn").onclick=()=>{
    if(!latest)return;
    const msg="🌾 Agri Dost salah\nSawal: "+latest.question+"\nJawab: "+latest.answer+"\nSource: "+latest.source+"\nhttps://anandkumar-edu.github.io/agri-dost/";
    if(bridge && typeof bridge.share==="function"){try{bridge.share(msg);}catch{alert("Share nahi hua.");}return;}
    if(window.navigator?.share){window.navigator.share({title:"Agri Dost",text:msg}).catch(()=>{});return;}
    window.open("https://wa.me/?text="+encodeURIComponent(msg),"_blank","noopener,noreferrer");
  };
  let hist=[];
  try {const saved=JSON.parse(get("agriHistory","[]"));if(Array.isArray(saved))hist=saved.filter(v=>typeof v==="string").slice(0,20);}catch{}
  function renderHist(){
    const list=$("historyList");list.replaceChildren();
    for(const item of hist.length?hist.slice(0,8):["Abhi koi sawal nahi"]){
      const li=document.createElement("li");
      if(hist.length){const b=document.createElement("button");b.type="button";b.textContent=item;b.onclick=()=>{if(!$("question").readOnly){window.agriNavigate?.("ask");$("question").value=item;$("question").focus();ask();}};li.appendChild(b);}else{li.textContent=tr("noHistory","Abhi koi sawal nahi");}list.appendChild(li);
    }
  }
  renderHist();
  $("clearHistory").onclick=()=>{hist=[];put("agriHistory","[]");renderHist();};
  document.addEventListener("agri:answerLanguage",event=>{latest=event.detail;});
  document.addEventListener("agri:language",()=>{renderHist();show();setSpeaking(speaking);});
  document.addEventListener("agri:answered",event=>{
    $("voiceStatus").textContent="";
    latest=event.detail;
    const q=latest.question;
    hist=[q,...hist.filter(x=>x!==q)].slice(0,20);put("agriHistory",JSON.stringify(hist));renderHist();
    if(latest.voice===true&&(!window.agriNavigate||!document.getElementById("ask")?.hidden))speakAnswer(latest);
  });
  const calcErrors={
    "Kheth aur mitti-test ke N aur P₂O₅ target bharein.":{hi:"खेत का आकार और मिट्टी जाँच के N व P₂O₅ लक्ष्य भरें।",en:"Enter field area and soil-test N and P₂O₅ targets."},
    "Acre 0 se bada aur nutrient targets 0 ya usse zyada hone chahiye.":{hi:"एकड़ 0 से बड़ा और पोषक लक्ष्य 0 या उससे अधिक होने चाहिए।",en:"Area must be above 0 and nutrient targets must be 0 or more."},
    "Bahut badi value hai; input dobara check karein.":{hi:"मान बहुत बड़ा है; इनपुट फिर जाँचें।",en:"Value is too large; please check the input."},
    "DAP se hi nitrogen target se zyada ho raha hai. Alag phosphorus source ke liye KVK se salah lein.":{hi:"DAP से ही नाइट्रोजन लक्ष्य से अधिक हो रहा है। दूसरे फॉस्फोरस स्रोत के लिए KVK से सलाह लें।",en:"DAP alone exceeds the nitrogen target. Ask KVK about another phosphorus source."}
  };
  let lastCalc=null;
  function renderCalc(){
    if(!lastCalc)return;
    const lang=window.agriLanguage?.()==="en"?"en":"hi",r=lastCalc;
    $("calcOut").textContent=r.error?(calcErrors[r.error]?.[lang]||r.error):
      lang==="en"
      ?"Estimate: Urea "+r.urea.toFixed(1)+" kg ("+(r.urea/45).toFixed(1)+" × 45-kg bags); DAP "+r.dap.toFixed(1)+" kg. Nitrogen from DAP is counted in total N. Confirm final quantity from product label, soil test and KVK."
      :"अनुमान: यूरिया "+r.urea.toFixed(1)+" kg ("+(r.urea/45).toFixed(1)+" × 45-kg बोरी); DAP "+r.dap.toFixed(1)+" kg। DAP की नाइट्रोजन कुल N में गिनी गई है। अंतिम मात्रा उत्पाद लेबल, मिट्टी जाँच और KVK से पुष्टि करें।";
  }
  $("calcBtn").onclick=()=>{
    lastCalc=AgriQA.fertilizer({acre:$("acreInput").value,n:$("nInput").value,p:$("pInput").value});
    renderCalc();
  };
  const cal={
    hi:{"Gehu":"बुवाई: नवंबर–दिसंबर • पहला पानी: 21–25 दिन • कटाई: अप्रैल","Dhan":"नर्सरी: जून • रोपाई: जून–जुलाई • कटाई: अक्टूबर–नवंबर","Makka":"खरीफ बुवाई: जून–जुलाई • रबी: अक्टूबर–नवंबर • कटाई: 90–110 दिन","Sarson":"बुवाई: अक्टूबर–नवंबर • कटाई: फरवरी–मार्च","Chana":"बुवाई: अक्टूबर–नवंबर • फूल से पहले एक पानी • कटाई: मार्च–अप्रैल","Aloo":"बुवाई: अक्टूबर–नवंबर • कटाई: जनवरी–फरवरी","Tamatar":"नर्सरी: अगस्त–सितंबर / दिसंबर–जनवरी • रोपाई 25–30 दिन बाद","Ganna":"लगाना: फरवरी–मार्च या अक्टूबर • कटाई: 10–12 महीने"},
    en:{"Gehu":"Sowing: Nov–Dec • First irrigation: 21–25 days • Harvest: April","Dhan":"Nursery: June • Transplanting: June–July • Harvest: Oct–Nov","Makka":"Kharif sowing: June–July • Rabi: Oct–Nov • Harvest: 90–110 days","Sarson":"Sowing: Oct–Nov • Harvest: Feb–March","Chana":"Sowing: Oct–Nov • One irrigation before flowering • Harvest: March–April","Aloo":"Sowing: Oct–Nov • Harvest: Jan–Feb","Tamatar":"Nursery: Aug–Sep / Dec–Jan • Transplant after 25–30 days","Ganna":"Planting: Feb–March or Oct • Harvest: 10–12 months"}
  };
  const savedCrop=get("agriCalendarCrop","");
  if(cal.hi[savedCrop])$("calSelect").value=savedCrop;
  const show=()=>{
    const lang=window.agriLanguage?.()==="en"?"en":"hi";
    $("calOut").textContent=(cal[lang][$("calSelect").value]||"")+(lang==="en"?" • Timing depends on area, variety and weather.":" • समय क्षेत्र, किस्म और मौसम पर निर्भर है।");
    renderCalc();
  };
  $("calSelect").onchange=()=>{put("agriCalendarCrop",$("calSelect").value);show();};show();
})();
