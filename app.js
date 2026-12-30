"use strict";
const $=id=>document.getElementById(id);
const localAnswer=question=>AgriQA.lookup(question,AgriData.rows,AgriData.adaptedQuestions);
let lastAnswer=null;
let busy=false;

async function onlineAnswer(question){
  const endpoint=window.AGRI_API_URL;
  if(!endpoint) return null;
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),10000);
  try {
    const res=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question}),signal:controller.signal});
    if(!res.ok) throw Error("API "+res.status);
    const data=await res.json();
    if(typeof data.answer!=="string"||!data.answer.trim()) throw Error("Empty answer");
    return {kind:"online",answer:data.answer.trim(),source:"Adaption AI — verify local farming advice"};
  } finally {clearTimeout(timeout);}
}
function setBusy(value){
  busy=value;
  $("askBtn").disabled=value;
  $("askBtn").textContent=value?"Soch raha hun...":"Salah lo";
  $("question").readOnly=value;
  document.querySelectorAll(".chip").forEach(chip=>chip.disabled=value);
  $("voiceBtn").disabled=value;
  $("speakBtn").disabled=value;
  $("shareBtn").disabled=value;
  $("answerBox").setAttribute("aria-busy",String(value));
}
async function ask(){
  if(busy) return;
  const q=$("question").value.trim();
  if(!q){$("question").focus();return;}
  if(q.length>500){$("question").focus();return;}
  setBusy(true);
  $("answerBox").hidden=false;
  $("answerText").textContent="Soch raha hun...";
  $("sourceText").textContent="";
  let result;
  try {
    result=await onlineAnswer(q);
    if(!result) result=localAnswer(q);
  } catch(e) {
    result=localAnswer(q);
    result.source+=" — online API unavailable";
  } finally {
    if(!result) result={answer:"Jawab nahi mil saka. Phir try karein.",source:"Error"};
    lastAnswer={question:q,answer:result.answer,source:result.source};
    $("answerText").textContent=result.answer;
    $("sourceText").textContent=result.source;
    setBusy(false);
    document.dispatchEvent(new CustomEvent("agri:answered",{detail:lastAnswer}));
  }
}
$("askBtn").addEventListener("click",ask);
$("question").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();ask();}});
document.querySelectorAll(".chip").forEach(chip=>chip.addEventListener("click",()=>{if(!busy){$("question").value=chip.textContent.trim();ask();}}));
