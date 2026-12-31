const test=require("node:test"),assert=require("node:assert/strict"),qa=require("../qa-engine"),data=require("../data"),fs=require("node:fs");
const lookup=q=>qa.lookup(q,data.rows,data.adaptedQuestions);
for(const q of ["How much pesticide dose to mix?", "दवा कितनी मात्रा में डालें?", "kitna insecticide spray karu", "fungicide mix kaise karein", "कितना कीटनाशक डालें?", "कीटनाशक कितने मिलीलीटर डालें?", "how much pesticide should I use?", "pesticide कितना डालें?", "दवा मिलाएँ कैसे?", "दवा कितनी डालें?", "spray 2 l per acre?", "glyphosate dose?"]){
  test("chemical guard: "+q,()=>assert.equal(lookup(q).kind,"safety"));
}
test("source-checked answers carry actual source links and reviewed Hindi/English variants where available",()=>{
 const rows=data.rows.filter(r=>r.source);assert.equal(rows.length,16);
 for(const row of rows){let r=lookup(row.question);assert.equal(r.sourceChecked,true);assert.match(r.sourceUrl,/^https:\/\//);}
 const r=lookup("गेहूं को पहला पानी कब देना चाहिए?");assert.match(r.answerHi,/21–25/);assert.match(r.answerEn,/21–25 days/);
});
test("manifest and offline shell reference existing public assets only",()=>{
 const manifest=JSON.parse(fs.readFileSync("manifest.webmanifest","utf8"));assert.equal(manifest.display,"standalone");assert.equal(manifest.scope,"./");
 for(const icon of manifest.icons)assert.ok(fs.existsSync(icon.src));
 const sw=fs.readFileSync("sw.js","utf8");
 const shell=JSON.parse(sw.match(/const SHELL=(\[[^\n]+\])/)[1]);
 for(const asset of shell){assert.ok(fs.existsSync(asset),asset);assert.ok(!/dataset\/|server\/|\.env/.test(asset));}
 assert.ok(sw.includes('event.request.method!=="GET"'));
});
for(const [prompt,kind,matched] of require("./demo-benchmark.json")){
 test("demo benchmark: "+prompt,()=>{
   const r=lookup(prompt);
   assert.equal(r.kind,kind,r.source);
   if(matched)assert.ok(r.matchedQuestion.startsWith(matched),r.matchedQuestion);
 });
}
