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
  let recognition=null;
  const bridge=window.AgriAndroid;
  window.agriNativeVoiceResult=transcript=>{
    $("voiceBtn").textContent=tr("voice","🎤 Bol kar poochho");
    if(typeof transcript==="string" && transcript && !$("question").readOnly) $("question").value=transcript.slice(0,500);
  };
  $("voiceBtn").onclick=()=>{
    if(bridge && typeof bridge.recognize==="function"){
      $("voiceBtn").textContent=tr("listening","🎙️ Sun raha hun...");
      try {bridge.recognize();} catch {window.agriNativeVoiceResult("");alert("Voice input shuru nahi hua.");}
      return;
    }
    if(!SR){$("voiceStatus").textContent=tr("voiceUnavailable","Is browser me voice input nahi hai. Chrome try karein.");return;}
    if(recognition) return;
    const r=new SR();recognition=r;r.lang=window.agriLanguage?.()==="en"?"en-IN":"hi-IN";r.interimResults=false;
    const reset=()=>{recognition=null;$("voiceBtn").textContent=tr("voice","🎤 Bol kar poochho");};
    r.onresult=e=>{if(!$("question").readOnly)$("question").value=e.results[0][0].transcript.slice(0,500);};
    r.onerror=()=>{reset();$("voiceStatus").textContent=tr("voiceError","Awaaz samajh nahi aayi, phir try karein.");};
    r.onend=reset;
    try {r.start();$("voiceBtn").textContent=tr("listening","🎙️ Sun raha hun...");} catch {reset();alert("Voice input shuru nahi hua.");}
  };
  let latest=null;
  $("speakBtn").onclick=()=>{
    if(!latest)return;
    if(bridge && typeof bridge.speak==="function"){try{bridge.speak(latest.answer);}catch{alert("Jawab sunane mein dikkat hui.");}return;}
    if(!("speechSynthesis" in window)||!("SpeechSynthesisUtterance" in window)){alert("Is browser me jawab sunne ki suvidha nahi hai.");return;}
    const u=new SpeechSynthesisUtterance(latest.answer);u.lang=window.agriLanguage?.()==="en"&&latest.result?.answerEn?"en-IN":"hi-IN";u.rate=0.95;
    speechSynthesis.cancel();speechSynthesis.speak(u);
  };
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
      if(hist.length){const b=document.createElement("button");b.type="button";b.textContent=item;b.onclick=()=>{if(!$("question").readOnly){$("question").value=item;$("question").focus();ask();}};li.appendChild(b);}else{li.textContent=tr("noHistory","Abhi koi sawal nahi");}list.appendChild(li);
    }
  }
  renderHist();
  $("clearHistory").onclick=()=>{hist=[];put("agriHistory","[]");renderHist();};
  document.addEventListener("agri:answerLanguage",event=>{latest=event.detail;});
  document.addEventListener("agri:language",()=>{renderHist();show();});
  document.addEventListener("agri:answered",event=>{
    latest=event.detail;
    const q=latest.question;
    hist=[q,...hist.filter(x=>x!==q)].slice(0,20);put("agriHistory",JSON.stringify(hist));renderHist();
  });
  $("calcBtn").onclick=()=>{
    const r=AgriQA.fertilizer({acre:$("acreInput").value,n:$("nInput").value,p:$("pInput").value});
    $("calcOut").textContent=r.error||"Estimate: Urea "+r.urea.toFixed(1)+" kg ("+(r.urea/45).toFixed(1)+" 45-kg bori); DAP "+r.dap.toFixed(1)+" kg. DAP ke nitrogen ko total N me gina gaya hai. Product label, mitti test aur KVK se final matra confirm karein.";
  };
  const cal={"Gehu":"Buwai: Nov-Dec • Pehla pani: 20-25 din • Katai: April","Dhan":"Nursery: June • Ropai: June-July • Katai: Oct-Nov","Makka":"Kharif buwai: June-July • Rabi: Oct-Nov • Katai: 90-110 din","Sarson":"Buwai: Oct-Nov • Katai: Feb-March","Chana":"Buwai: Oct-Nov • Ek pani phool se pehle • Katai: March-April","Aloo":"Buwai: Oct-Nov • Katai: Jan-Feb","Tamatar":"Nursery: Aug-Sep / Dec-Jan • Ropai 25-30 din baad","Ganna":"Lagana: Feb-March ya Oct • Katai: 10-12 mahine"};
  const show=()=>{$("calOut").textContent=(cal[$("calSelect").value]||"")+" • Samay area, variety aur mausam par nirbhar hai.";};
  $("calSelect").onchange=show;show();
})();
