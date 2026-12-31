const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const QA=require('../qa-engine.js'),data=require('../data.js'),visual=require('../visual-guides.js');
const exists=p=>fs.existsSync(path.join(__dirname,'..',p));
const normalized=s=>s.trim().replace(/\s+/g,' ');
test('all current 92 matched local questions have appropriate bundled illustrations and accessible captions',()=>{
 assert.equal(data.rows.length,92);
 for(const row of data.rows){
  const result=QA.lookup(row.question,data.rows,data.adaptedQuestions);
  assert.equal(result.kind,'local',row.question);
  const g=visual.resolve(result,QA);assert.ok(g,row.question);assert.ok(g.steps.length>0);
  for(const step of g.steps){
   assert.ok(visual.photoNames[step.tile]?.every(Boolean),row.question);
   assert.ok([step.titleHi,step.titleEn,step.textHi,step.textEn].every(Boolean),row.question);
   assert.ok(exists('media/farm-'+step.tile+'.webp'),row.question);
  }
 }
 assert.equal(visual.photoNames.length,39);
});
test('the seven source-checked questions have curated three-picture guidance and six bilingual-caption video choices',()=>{
 const vids=new Set();
 for(const row of data.rows.filter(r=>r.source&&!r.contextOnly)){
  const result=QA.lookup(row.question,data.rows,data.adaptedQuestions);
  const guide=visual.resolve(result,QA);
  assert.ok(guide?.process,row.question);assert.equal(guide.steps.length,3);
  assert.equal(guide.summary,false);assert.equal(guide.videoStepSeconds,5);
  assert.ok(exists(guide.video));assert.ok(exists(guide.video.replace(/\.mp4$/,'.webm')));
  vids.add(guide.video);
 }
 assert.equal(vids.size,6);
});
test('unsafe, uncertain and online results never receive instructional media',()=>{
 for(const kind of ['safety','none','review','online']){
  assert.equal(visual.resolve({kind,sourceChecked:true,answer:'Untrusted',matchedQuestion:'Gehu ko pehla pani kab dena chahiye?'},QA),null);
 }
 assert.equal(visual.resolve({kind:'local',answer:'Unmatched',matchedQuestion:'Unknown example?'},QA),null);
});
test('authored answer captions preserve the exact answer, without procedural video or extra guidance',()=>{
 for(const row of data.rows.filter(r=>!r.source||r.contextOnly)){
  const result=QA.lookup(row.question,data.rows,data.adaptedQuestions);
  const g=visual.resolve(result,QA);
  assert.ok(g);assert.equal(g.process,false);assert.equal(g.summary,true);assert.equal(g.video,null);
  assert.equal(normalized(g.steps.map(s=>s.textHi).join(' ')),normalized(result.answerHi||result.answer));
  assert.equal(normalized(g.steps.map(s=>s.textEn).join(' ')),normalized(result.answerEn||result.answer));
 }
});
test('new exact crop and process questions display topic-specific assets',()=>{
 for(const [q,tile] of [
  ['Chana me pani kab dein?',18],['Aloo ki buwai ka sahi samay kya hai?',19],['Ganna lagane ka sahi samay kya hai?',22],
  ['Mulching kya hoti hai?',27],['Sprinkler kab use karna chahiye?',26],['Vermi compost kaise banayein?',37],
  ['Gehu ki katai kab karein?',31],['Mitti ka sample kaise lein?',4],['PM-KISAN yojana kya hai?',29]]){
  assert.equal(visual.resolve(QA.lookup(q,data.rows,data.adaptedQuestions),QA).steps[0].tile,tile,q);
 }
});
test('diagnostic or chemical questions receive a context card, not staged diagnosis or footage',()=>{
 for(const q of ['Makka me fall armyworm kaise pehchanein?','Weedicide use karte samay kya dhyan dein?','Tamatar me phal sadna kyun hota hai?']){
  const g=visual.resolve(QA.lookup(q,data.rows,data.adaptedQuestions),QA);
  assert.ok(g?.summary);assert.equal(g.steps.length,1);assert.equal(g.video,null);
 }
});
