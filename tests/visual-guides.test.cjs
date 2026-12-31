const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const QA=require('../qa-engine.js'),data=require('../data.js'),visual=require('../visual-guides.js');
test('every checked local row has an illustrated process, with bundled accessible photos',()=>{
 for(const row of data.rows.filter(r=>r.source)){
  const result=QA.lookup(row.question,data.rows,data.adaptedQuestions);
  const guide=visual.resolve(result,QA);
  assert.ok(guide?.process,row.question);assert.ok(guide.steps.length>=2);
  for(const step of guide.steps){
   assert.ok(visual.photoNames[step.tile]?.every(Boolean));
   assert.ok([step.titleHi,step.titleEn,step.textHi,step.textEn].every(Boolean));
   assert.ok(fs.existsSync(path.join(__dirname,'..','media','farm-'+step.tile+'.webp')));
  }
 }
});
test('unsafe, uncertain and online results never inherit a procedure',()=>{
 for(const kind of ['safety','none','review','online']){
  assert.equal(visual.resolve({kind,sourceChecked:true,matchedQuestion:'Gehu ko pehla pani kab dena chahiye?'},QA),null);
 }
 assert.equal(visual.resolve({kind:'local',matchedQuestion:'PM-KISAN yojana kya hai?'},QA),null);
});
test('authored answers show context-only imagery; not unverified steps',()=>{
 const result=QA.lookup('Makka ki buwai kab karein?',data.rows,data.adaptedQuestions);
 const g=visual.resolve(result,QA);
 assert.ok(g);assert.equal(g.process,false);assert.equal(g.steps.length,1);assert.equal(g.steps[0].tile,13);
});
test('drip video is a bundled optional illustration, not a remote video',()=>{
 const result=QA.lookup('Drip irrigation ka fayda kya hai?',data.rows,data.adaptedQuestions);
 const g=visual.resolve(result,QA);assert.equal(g.video,'media/drip-guide.mp4');
 assert.ok(fs.statSync(path.join(__dirname,'..',g.video)).size>1000);
});
