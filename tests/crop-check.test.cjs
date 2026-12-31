const test=require("node:test"),assert=require("node:assert/strict"),core=require("../crop-check"),QA=require("../qa-engine"),data=require("../data"),visual=require("../visual-guides");
test("photo validation rejects unsupported, oversized and empty files",()=>{
 assert.ok(core.validFile({type:"image/jpeg",size:10}));
 for(const file of [null,{type:"image/svg+xml",size:10},{type:"image/png",size:0},{type:"image/webp",size:core.MAX_BYTES+1},{type:"image/png",size:NaN}])assert.equal(core.validFile(file),false);
 assert.ok(core.validDimensions(720,540));assert.equal(core.validDimensions(15000,15000),false);assert.equal(core.validDimensions(0,20),false);
});
test("real RGB analysis gives colors rather than disease probabilities",()=>{
 const pixels=Uint8ClampedArray.from([40,175,50,255,220,205,20,255,125,65,25,255,105,105,105,255]);
 const m=core.analyzePixels(pixels,2,2);
 assert.deepEqual(m.colors,{green:25,yellow:25,brown:25,other:25});
 assert.equal(m.sampled,4);assert.equal(m.lighting,"usable");assert.equal(m.disease,undefined);
});
test("exposure checks and transparent pixels are handled without diagnosis",()=>{
 const mono=(r,g,b,a=255)=>new Uint8ClampedArray([r,g,b,a]);
 assert.equal(core.analyzePixels(mono(5,5,5),1,1).lighting,"dark");
 assert.equal(core.analyzePixels(mono(255,255,255),1,1).lighting,"bright");
 assert.equal(core.analyzePixels(mono(125,125,125),1,1).lighting,"contrast");
 assert.equal(core.analyzePixels(mono(0,0,0,0),1,1),null);
 assert.throws(()=>core.analyzePixels(mono(0,0,0),2,2));
});
test("all supported crop/symptom combinations resolve to source-checked guidance or explicit fallback",()=>{
 let specific=0;
 for(const crop of core.cropKeys)for(const symptom of core.symptomKeys){
  const g=core.guidance(crop,symptom);
  const result=QA.lookup(g.question,data.rows,data.adaptedQuestions);
  assert.equal(result.kind,"local");assert.equal(result.sourceChecked,true);
  assert.ok(result.answerHi&&result.answerEn);
  if(g.specific)specific++;else assert.match(g.question,/photo/);
 }
 assert.equal(specific,8);
 assert.equal(core.guidance("","brown"),null);assert.equal(core.guidance("rice","unknown"),null);
});
test("the nine new rows have unique Hindi and English exact aliases and context-only pictures",()=>{
 const rows=data.rows.filter(r=>r.contextOnly);assert.equal(rows.length,9);
 for(const row of rows)for(const q of [row.question,...row.aliases]){
  const result=QA.lookup(q,data.rows,data.adaptedQuestions);assert.equal(result.matchedQuestion,row.question);
  assert.equal(result.contextOnly,true);assert.equal(result.sourceChecked,true);
  const guide=visual.resolve(result,QA);
  assert.equal(guide.summary,true);assert.equal(guide.video,null);assert.equal(guide.steps.length,1);
  assert.equal(guide.steps[0].textHi,row.answerHi);assert.equal(guide.steps[0].textEn,row.answerEn);
 }
});
