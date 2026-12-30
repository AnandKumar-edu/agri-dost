// Agri Dost v2 features: voice input, speak answer, fertilizer calculator,
// crop calendar, history/favorites, dark mode, WhatsApp share.
(function(){
  const $=id=>document.getElementById(id);
  // Dark mode
  const darkBtn=$("darkBtn");
  if(localStorage.getItem("agriDark")==="1")document.body.classList.add("dark");
  darkBtn.onclick=()=>{document.body.classList.toggle("dark");localStorage.setItem("agriDark",document.body.classList.contains("dark")?"1":"0");};
  // Voice input (Hindi)
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  $("voiceBtn").onclick=()=>{
    if(!SR){alert("Is browser me voice input nahi hai. Chrome try karein.");return;}
    const r=new SR();r.lang="hi-IN";r.interimResults=false;
    r.onresult=e=>{$("question").value=e.results[0][0].transcript;};
    r.onerror=()=>alert("Awaaz samajh nahi aayi, phir try karein.");
    r.start();$("voiceBtn").textContent="🎙️ Sun raha hun...";
    r.onend=()=>$("voiceBtn").textContent="🎤 Bol kar poochho";
  };
  // Speak answer
  $("speakBtn").onclick=()=>{
    const t=$("answerText").textContent;if(!t)return;
    const u=new SpeechSynthesisUtterance(t);u.lang="hi-IN";u.rate=0.95;
    speechSynthesis.cancel();speechSynthesis.speak(u);
  };
  // WhatsApp share
  $("shareBtn").onclick=()=>{
    const q=$("question").value,a=$("answerText").textContent;
    const text=encodeURIComponent("🌾 Agri Dost salah\nSawal: "+q+"\nJawab: "+a+"\nhttps://anandkumar-edu.github.io/agri-dost/");
    window.open("https://wa.me/?text="+text,"_blank");
  };
  // History: save each answer shown
  const hist=JSON.parse(localStorage.getItem("agriHistory")||"[]");
  function renderHist(){
    $("historyList").innerHTML=hist.slice(0,8).map(h=>"<li>"+h.replace(/</g,"&lt;")+"</li>").join("")||"<li>Abhi koi sawal nahi</li>";
  }
  renderHist();
  new MutationObserver(()=>{
    const a=$("answerText").textContent,q=$("question").value.trim();
    if(a&&q&&hist[0]!==q){hist.unshift(q);localStorage.setItem("agriHistory",JSON.stringify(hist.slice(0,20)));renderHist();}
  }).observe($("answerText"),{childList:true,characterData:true,subtree:true});
  // Fertilizer calculator: urea bags for nitrogen target
  $("calcBtn").onclick=()=>{
    const acre=parseFloat($("acreInput").value)||0;
    const nPerAcre=parseFloat($("cropSelect").value)||0;
    if(!acre){$("calcOut").textContent="Pehle kheth ka size (acre) likho.";return;}
    const ureaKg=(nPerAcre*acre)/0.46;
    const dapKg=(nPerAcre*acre*0.5)/0.18;
    $("calcOut").textContent="Lagbhag urea: "+ureaKg.toFixed(0)+" kg ("+(ureaKg/45).toFixed(1)+" bori) hisson me dein. DAP (aadha phosphorus hisaab): lagbhag "+dapKg.toFixed(0)+" kg buwai par. Asli matra mitti test report se rakhein.";
  };
  // Crop calendar
  const cal={"Gehu":"Buwai: Nov-Dec • Pehla pani: 20-25 din • Katai: April","Dhan":"Nursery: June • Ropai: June-July • Katai: Oct-Nov","Makka":"Kharif buwai: June-July • Rabi: Oct-Nov • Katai: 90-110 din","Sarson":"Buwai: Oct-Nov • Katai: Feb-March","Chana":"Buwai: Oct-Nov • Ek pani phool se pehle • Katai: March-April","Aloo":"Buwai: Oct-Nov • Katai: Jan-Feb","Tamatar":"Nursery: Aug-Sep / Dec-Jan • Ropai 25-30 din baad","Ganna":"Lagana: Feb-March ya Oct • Katai: 10-12 mahine"};
  $("calSelect").onchange=e=>{$("calOut").textContent=cal[e.target.value]||"";};
  $("calOut").textContent=cal["Gehu"];
})();
