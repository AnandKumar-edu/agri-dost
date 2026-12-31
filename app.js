"use strict";
const $=id=>document.getElementById(id);
const localAnswer=question=>AgriQA.lookup(question,AgriData.rows,AgriData.adaptedQuestions);
const tr=(key,fallback)=>window.agriT?.(key)||fallback;
let lastAnswer=null;
let busy=false;

async function onlineAnswer(question){
  const endpoint=window.AGRI_API_URL;
  if(!endpoint||window.AgriAndroid) return null;
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),10000);
  try {
    const res=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question}),signal:controller.signal});
    if(!res.ok) throw Error("API "+res.status);
    const data=await res.json();
    if(typeof data.answer!=="string"||!data.answer.trim()) throw Error("Empty answer");
    if(data.kind==="safety") return {kind:"safety",answer:data.answer.trim(),answerHi:data.answerHi,answerEn:data.answerEn,source:"Safety guard — pesticide rate/mix withheld"};
    return {kind:"online",answer:data.answer.trim(),source:"Adaption AI — verify local farming advice"};
  } finally {clearTimeout(timeout);}
}
function setBusy(value){
  busy=value;
  $("askBtn").disabled=value;
  $("askBtn").textContent=value?tr("loading","Soch raha hun..."):tr("submit","Salah lo");
  $("question").readOnly=value;
  document.querySelectorAll(".chip").forEach(chip=>chip.disabled=value);
  ["voiceBtn","speakBtn","shareBtn","saveAnswerBtn"].forEach(id=>$(id).disabled=value);
  $("answerBox").setAttribute("aria-busy",String(value));
}
function renderAnswer(result){
  const lang=window.agriLanguage?.();
  const text=(lang==="hi"&&result.answerHi)||(lang==="en"&&result.answerEn)||result.answer;
  $("answerText").textContent=text;
  $("sourceText").textContent=result.source;
  $("answerKind").textContent=tr(result.kind==="local"?(result.sourceChecked?"checked":"authored"):result.kind==="online"?"online":result.kind==="safety"?"safety":result.kind==="review"?"review":"unknown",result.kind);
  const link=$("sourceLink");
  link.hidden=!result.sourceUrl;
  if(result.sourceUrl)link.setAttribute("href",result.sourceUrl);
  $("answerNext").textContent=tr(result.kind==="local"?"nextLocal":result.kind==="online"?"nextOnline":"nextUnknown","Confirm with local KVK before applying recommendations.");
  $("answerNotice").textContent="";
  return text;
}
window.agriRefreshAnswer=()=>{
  if(!lastAnswer||busy)return;
  const text=renderAnswer(lastAnswer.result);
  lastAnswer.answer=text;
  document.dispatchEvent(new CustomEvent("agri:answerLanguage",{detail:lastAnswer}));
};
async function ask(options={}){
  if(busy) return;
  const q=$("question").value.trim();
  if(!q||q.length>500){$("question").focus();return;}
  const voice=options?.voice===true;
  document.dispatchEvent(new CustomEvent("agri:asking",{detail:{voice}}));
  setBusy(true);
  $("answerBox").hidden=false;
  $("answerText").textContent=tr("loading","Soch raha hun...");
  $("sourceText").textContent="";
  $("answerKind").textContent="";
  $("sourceLink").hidden=true;
  $("answerNext").textContent="";
  $("answerNotice").textContent="";
  let result;
  let local;
  try {
    local=localAnswer(q);
    // Never send blocked pesticide-dose/mix prompts to an optional online model.
    result=local.kind==="safety"||options.localOnly===true?local:await onlineAnswer(q);
    if(!result) result=local;
  } catch(e) {
    if(local) result={...local,source:local.source+" — online API unavailable"};
  } finally {
    if(!result) result={kind:"none",answer:"Jawab nahi mil saka. Phir try karein.",source:"Error"};
    lastAnswer={question:q,answer:renderAnswer(result),source:result.source,result,voice};
    setBusy(false);
    document.dispatchEvent(new CustomEvent("agri:answered",{detail:lastAnswer}));
  }
}
$("askBtn").addEventListener("click",ask);
$("question").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();ask();}});
document.querySelectorAll(".chip").forEach(chip=>chip.addEventListener("click",()=>{if(!busy){$("question").value=chip.dataset.question||chip.textContent.trim();ask();}}));
