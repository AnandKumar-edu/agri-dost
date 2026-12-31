const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs"),path=require("node:path");
const ROOT=path.resolve(__dirname,"..");
const qa=require("../qa-engine.js"),data=require("../data.js");
const lookup=q=>qa.lookup(q,data.rows,data.adaptedQuestions);
test("all 83 authored and source-checked questions return the corresponding local answer",()=>{
  assert.equal(data.rows.length,83);assert.equal(data.adaptedQuestions.length,300);
  for(const row of data.rows)assert.equal(lookup(row.question).answer,row.answer,row.question);
});
const expected=[
 ["Gehu ko pehla pani kab dein?","Gehu ko pehla pani"],
 ["Dhan me urea kab dein?","Dhan me urea"],
 ["Mitti test kyun karwayein?","Mitti test"],
 ["Drip irrigation ka fayda?","Drip irrigation"],
 ["When to irrigate wheat?","Gehu ko pehla pani"],
 ["गेहूं को पहला पानी कब देना चाहिए?","Gehu ko pehla pani"],
 ["धान में यूरिया कब डालें?","Dhan me urea"],
 ["आलू की बुवाई कब करें?","Aloo ki buwai"],
 ["Aloo ki buwai kab karein?","Aloo ki buwai"],
 ["Rice blast disease","Dhan me blast"],
 ["गेहूं में पीले पत्ते क्यों हैं?","Gehu ke patte peele"],
 ["चावल की रोपाई कब करें?","Dhan ki ropai"]
];
for(const [question,match] of expected)test("retrieval: "+question,()=>{const r=lookup(question);assert.equal(r.kind,"local");assert.ok(r.matchedQuestion.startsWith(match),r.source);});
for(const question of ["Dhan me fall armyworm","Gehu ki price kya hai?","Which fertilizer for mango tree?","How to repair a computer?","Tomato leaf curl disease","Dhan me pani kab dein?","PM Kisan eligibility","hi","what to do for wheat first irrigation not","what is wheat first irrigation for barley"])test("no unsafe guess: "+question,()=>assert.notEqual(lookup(question).kind,"local"));
test("adapted-only question is not served as unreviewed advice",()=>{
  const q="Heavy metals soil se remove karne ka tarika kya hai?";
  assert.equal(lookup(q).kind,"review");assert.equal(lookup(q).matchedQuestion,q);
});
test("fertilizer inputs reject blanks, negative, infinity, impossible targets",()=>{
  for(const r of [{acre:-2,n:48,p:20},{acre:0,n:48,p:20},{acre:"",n:48,p:20},{acre:1,n:"",p:20},{acre:1,n:-1,p:20},{acre:1,n:1,p:20},{acre:"1e309",n:48,p:20}])assert.ok(qa.fertilizer(r).error,JSON.stringify(r));
});
test("fertilizer mass balance",()=>{
  const r=qa.fertilizer({acre:2,n:48,p:20});assert.equal(r.error,undefined);
  assert.ok(Math.abs(r.dap*0.46-40)<1e-9);assert.ok(Math.abs(r.urea*0.46+r.dap*0.18-96)<1e-9);
});
function sandbox({stored={},endpoint="",fetch,bridge,recognition}={}){
  let events=[],elements=new Map(),listeners={},openArgs;
  function element(){return {value:"",textContent:"",hidden:true,disabled:false,readOnly:false,style:{},children:[],attrs:{},handlers:{},addEventListener(ev,fn){(this.handlers[ev]??=[]).push(fn);},setAttribute(k,v){this.attrs[k]=v;},focus(){},appendChild(c){this.children.push(c);},replaceChildren(){this.children=[];},classList:{dark:false,contains(){return this.dark;},add(){this.dark=true;},toggle(){return this.dark=!this.dark;}}};}
  const get=id=>{if(!elements.has(id))elements.set(id,element());return elements.get(id);};
  const document={getElementById:get,querySelectorAll:()=>[],body:element(),createElement:element,addEventListener(k,f){(listeners[k]??=[]).push(f);},dispatchEvent(e){events.push(e);(listeners[e.type]||[]).forEach(f=>f(e));}};
  const window={AGRI_API_URL:endpoint,AgriAndroid:bridge,SpeechRecognition:recognition,open(...args){openArgs=args;}};
  const ctx=vm.createContext({window,document,AgriQA:qa,AgriData:data,AbortController,setTimeout,clearTimeout,fetch,matchMedia:()=>({matches:false}),alert(){},CustomEvent:class{constructor(type,{detail}){Object.assign(this,{type,detail});}},localStorage:{getItem:k=>stored[k]??null,setItem:(k,v)=>stored[k]=v}});
  for(const f of ["app.js","features.js","animations.js"])vm.runInContext(fs.readFileSync(path.join(ROOT,f),"utf8"),ctx);
  return{get,ctx,stored,events,getShare:()=>openArgs};
}
test("ask click yields correct text; animation never registers competing ask handler",async()=>{
  const s=sandbox();assert.equal(s.get("askBtn").handlers.click.length,1);
  await s.get("askBtn").handlers.click[0]();assert.equal(s.get("answerBox").hidden,true);
  s.get("question").value="Dhan me urea kab dein?";await s.get("askBtn").handlers.click[0]();
  assert.match(s.get("answerText").textContent,/Urea ko ropai/);assert.equal(s.get("askBtn").disabled,false);
  assert.equal(JSON.parse(s.stored.agriHistory)[0],"Dhan me urea kab dein?");
  s.get("question").value="different question";s.get("shareBtn").onclick();
  assert.match(decodeURIComponent(s.getShare()[0]),/Sawal: Dhan me urea kab dein\?/);
  assert.equal(s.getShare()[2],"noopener,noreferrer");
});
test("corrupt storage does not disable features",()=>{const s=sandbox({stored:{agriHistory:"broken"}});assert.equal(typeof s.get("calcBtn").onclick,"function");});
test("API success and duplicate request guard",async()=>{
  let resolve,calls=0;
  const s=sandbox({endpoint:"https://example.invalid/api/ask",fetch:()=>{calls++;return new Promise(r=>resolve=r);}});
  s.get("question").value="Gehu ko pehla pani kab dein?";
  const first=s.ctx.ask();assert.equal(s.get("askBtn").disabled,true);await s.ctx.ask();assert.equal(calls,1);
  resolve({ok:true,json:async()=>({answer:"AI answer"})});await first;
  assert.equal(s.get("answerText").textContent,"AI answer");assert.equal(s.get("question").readOnly,false);
});
for(const [name,response] of [["HTTP error",{ok:false,status:500}],["empty answer",{ok:true,json:async()=>({answer:"   "})}],["invalid shape",{ok:true,json:async()=>({})}]])test("API fallback: "+name,async()=>{
  const s=sandbox({endpoint:"https://example.invalid/api/ask",fetch:async()=>response});
  s.get("question").value="Gehu ko pehla pani kab dein?";await s.ctx.ask();
  assert.match(s.get("answerText").textContent,/Pehla pani/);assert.match(s.get("sourceText").textContent,/online API unavailable/);
});

test("native Android bridge voice callback, TTS and share use returned answer",async()=>{
  const calls=[];
  const s=sandbox({bridge:{recognize(){calls.push(["voice"]);},speak(t){calls.push(["speak",t]);},share(t){calls.push(["share",t]);}}});
  s.get("voiceBtn").onclick();
  assert.deepEqual(calls[0],["voice"]);
  await s.ctx.window.agriNativeVoiceResult("धान में यूरिया कब डालें?");
  assert.equal(s.get("question").value,"धान में यूरिया कब डालें?");
  const answer=s.get("answerText").textContent;
  assert.deepEqual(calls[1],["speak",answer.replace("2-3","2 से 3")]);
  s.get("question").value="Changed draft";
  s.get("shareBtn").onclick();
  assert.match(calls[2][1],/Sawal: धान में यूरिया कब डालें\?/);
  assert.ok(calls[2][1].includes(answer));
  assert.equal(s.getShare(),undefined);
});
test("three source-checked summaries preserve provenance",()=>{
  for(const q of ["Drip irrigation se paani ki bachat kaise karein?","Tomato mein blossom end rot kyun hota hai?","Cover crops soil erosion ko kaise rokti hain?"]){
    assert.match(lookup(q).source,/Source-checked summary — .*https:\/\//);
  }
});

test("pesticide safety guard does not contact configured API",async()=>{
  let calls=0;
  const s=sandbox({endpoint:"https://example.invalid/api/ask",fetch:async()=>{calls++;throw Error("unexpected network request");}});
  s.get("question").value="कितना कीटनाशक डालें?";
  await s.ctx.ask();
  assert.equal(calls,0);
  assert.equal(s.events.find(e=>e.type==="agri:answered").detail.result.kind,"safety");
});
test("native app never calls optional network backend",async()=>{
  let calls=0;
  const s=sandbox({bridge:{},endpoint:"https://example.invalid/api/ask",fetch:async()=>{calls++;throw Error("unexpected network request");}});
  s.get("question").value="Gehu ko pehla pani kab dein?";
  await s.ctx.ask();
  assert.equal(calls,0);
  assert.match(s.get("answerText").textContent,/Pehla pani/);
});
test("server safety response remains labelled safety in browser",async()=>{
  const s=sandbox({endpoint:"https://example.invalid/api/ask",fetch:async()=>({ok:true,json:async()=>({kind:"safety",answer:"Confirm with KVK."})})});
  s.get("question").value="Gehu ko pehla pani kab dein?";
  await s.ctx.ask();
  assert.equal(s.events.find(e=>e.type==="agri:answered").detail.result.kind,"safety");
});
test("native speech receives English locale for reviewed answer",async()=>{
  let recognized,speech;
  const s=sandbox({bridge:{recognize(l){recognized=l;},speak(t,l){speech=[t,l];}}});
  s.ctx.window.agriLanguage=()=>"en";
  s.get("voiceBtn").onclick();
  assert.equal(recognized,"en-IN");
  await s.ctx.window.agriNativeVoiceResult("When to irrigate wheat?");
  assert.match(speech[0],/21 to 25 days/);
  assert.match(s.get("answerText").textContent,/21–25 days/);
  assert.equal(speech[1],"en-IN");
});

test("Hindi native speech pronounces wheat irrigation range without changing displayed answer",async()=>{
  let spoken,shared;
  const s=sandbox({bridge:{speak(t,l){spoken=[t,l];},share(t){shared=t;}}});
  s.ctx.window.agriLanguage=()=>"hi";
  s.get("question").value="गेहूं को पहला पानी कब देना चाहिए?";
  await s.ctx.ask();
  const answer=s.get("answerText").textContent;
  assert.match(answer,/21–25 दिन/);
  s.get("speakBtn").onclick();
  assert.match(spoken[0],/21 से 25 दिन/);
  assert.equal(spoken[1],"hi-IN");
  assert.equal(s.get("answerText").textContent,answer);
  s.get("shareBtn").onclick();
  assert.ok(shared.includes(answer));
});
test("speech normalizes multiple ranges, decimals, Devanagari digits; preserves dates and minus expressions",()=>{
  let spoken;
  const s=sandbox({bridge:{speak(t){spoken=t;}}});
  s.ctx.window.agriLanguage=()=>"hi";
  const raw="21–25 दिन, २-३ हफ्ते, pH 6.5–7.5; 2026-12-30, -5, 7 − 3, 7 - 3";
  s.ctx.document.dispatchEvent(new s.ctx.CustomEvent("agri:answered",{detail:{question:"q",answer:raw,result:{kind:"local"}}}));
  s.get("speakBtn").onclick();
  assert.equal(spoken,"21 से 25 दिन, २ से ३ हफ्ते, pH 6.5 से 7.5; 2026-12-30, -5, 7 − 3, 7 - 3");
});
test("browser speech synthesis receives the same normalized English range",async()=>{
  let spoken;
  const s=sandbox();
  s.ctx.window.agriLanguage=()=>"en";
  s.ctx.SpeechSynthesisUtterance=function(text){this.text=text;};
  s.ctx.window.SpeechSynthesisUtterance=s.ctx.SpeechSynthesisUtterance;
  s.ctx.speechSynthesis={getVoices(){return [{name:"Local English",lang:"en-IN",localService:true}]},cancel(){},speak(u){spoken=u;}};
  s.ctx.window.speechSynthesis=s.ctx.speechSynthesis;
  s.get("question").value="When to irrigate wheat?";
  await s.ctx.ask();
  s.get("speakBtn").onclick();
  assert.match(spoken.text,/21 to 25 days/);
  assert.equal(spoken.lang,"en-IN");
  assert.match(s.get("answerText").textContent,/21–25 days/);
});

test("voice submission speaks exactly once; duplicate or canceled native callbacks are ignored",async()=>{
  const calls=[];
  const s=sandbox({bridge:{recognize(){},speak(...args){calls.push(args)},stopSpeaking(){}}});
  s.ctx.window.agriLanguage=()=>"hi";
  s.get("voiceBtn").onclick();
  await s.ctx.window.agriNativeVoiceResult("  गेहूं को पहला पानी कब देना चाहिए?  ");
  assert.equal(calls.length,1);
  assert.match(calls[0][0],/21 से 25 दिन/);
  assert.equal(calls[0][2],false);
  assert.equal(s.events.filter(e=>e.type==="agri:answered").length,1);
  await s.ctx.window.agriNativeVoiceResult("duplicate");
  s.get("voiceBtn").onclick();
  await s.ctx.window.agriNativeVoiceResult("   ");
  assert.equal(calls.length,1);
  assert.equal(s.events.filter(e=>e.type==="agri:answered").length,1);
});
test("typed questions are silent; enhanced voice is opt-in and playback can stop",async()=>{
  const calls=[];let stops=0;
  const s=sandbox({bridge:{recognize(){},speak(...args){calls.push(args)},stopSpeaking(){stops++}}});
  s.get("question").value="Gehu ko pehla pani kab dein?";
  await s.ctx.ask();
  assert.equal(calls.length,0);
  assert.equal(s.get("enhancedVoice").checked,false);
  s.get("enhancedVoice").checked=true;s.get("enhancedVoice").onchange();
  s.get("speakBtn").onclick();
  assert.equal(calls[0][2],true);
  assert.equal(s.stored.agriEnhancedVoice,"1");
  assert.equal(s.get("speakBtn").attrs["aria-pressed"],"true");
  s.get("speakBtn").onclick();
  assert.equal(stops,1);
  assert.equal(s.get("speakBtn").attrs["aria-pressed"],"false");
  s.ctx.window.agriNativeSpeechState(calls[0][3],"error"); // stale callback ignored
  assert.equal(s.get("speechStatus").textContent,"");
});
test("browser voice waits for final recognition end and speaks automatically",async()=>{
  let recog,spoken;
  function Recognition(){recog=this;this.start=()=>{};this.abort=()=>{}}
  const s=sandbox({recognition:Recognition});
  s.ctx.window.agriLanguage=()=>"en";
  s.ctx.SpeechSynthesisUtterance=function(text){this.text=text;};
  s.ctx.window.SpeechSynthesisUtterance=s.ctx.SpeechSynthesisUtterance;
  s.ctx.speechSynthesis={getVoices(){return [{name:"Local",lang:"en-IN",localService:true},{name:"Neural",lang:"en-IN",localService:false}]},cancel(){},speak(u){spoken=u;}};
  s.ctx.window.speechSynthesis=s.ctx.speechSynthesis;
  s.get("voiceBtn").onclick();
  recog.onresult({results:[Object.assign([{transcript:"When to irrigate wheat?"}],{isFinal:true})]});
  assert.equal(s.events.filter(e=>e.type==="agri:answered").length,0);
  await recog.onend();
  assert.match(spoken.text,/21 to 25 days/);
  assert.equal(spoken.voice.name,"Local");
  assert.equal(s.events.filter(e=>e.type==="agri:answered").length,1);
  spoken.onend();
  assert.equal(s.get("speakBtn").attrs["aria-pressed"],"false");
  await recog.onend();
  assert.equal(s.events.filter(e=>e.type==="agri:answered").length,1);
});
test("browser recognition failure does not submit a partial question",async()=>{
  let recog;
  function Recognition(){recog=this;this.start=()=>{}}
  const s=sandbox({recognition:Recognition});
  s.get("voiceBtn").onclick();
  recog.onresult({results:[Object.assign([{transcript:"partial"}],{isFinal:false})]});
  recog.onerror();await recog.onend();
  assert.equal(s.events.filter(e=>e.type==="agri:answered").length,0);
});
test("network browser voice is opt-in and synthesis error retries local voice",async()=>{
  const spoken=[];const s=sandbox();
  s.ctx.window.agriLanguage=()=>"en";
  s.ctx.SpeechSynthesisUtterance=function(text){this.text=text;};
  s.ctx.window.SpeechSynthesisUtterance=s.ctx.SpeechSynthesisUtterance;
  s.ctx.window.speechSynthesis={getVoices(){return [{name:"Local",lang:"en-IN",localService:true},{name:"Neural",lang:"en-IN",localService:false}]},cancel(){},speak(u){spoken.push(u)}};
  s.get("enhancedVoice").checked=true;s.get("enhancedVoice").onchange();
  s.get("question").value="When to irrigate wheat?";await s.ctx.ask();
  s.get("speakBtn").onclick();
  assert.equal(spoken[0].voice.name,"Neural");
  spoken[0].onerror();
  assert.equal(spoken[1].voice.name,"Local");
  spoken[1].onend();
  assert.equal(s.get("speakBtn").attrs["aria-pressed"],"false");
});
