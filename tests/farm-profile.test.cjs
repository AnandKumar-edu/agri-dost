const test=require("node:test"),assert=require("node:assert/strict"),F=require("../farm-profile.js");
test("farm dates validate real calendar dates and calculate without DST",()=>{
 assert.equal(F.isoDate("2024-02-29"),true);
 for(const input of ["2025-02-29","2025-04-31","2025-13-01","2025-2-01",null])assert.equal(F.isoDate(input),false);
 assert.equal(F.days("2024-03-09","2024-03-11"),2);assert.equal(F.days("bad","2024-03-11"),null);
});
test("farm validates local profile and optional fields",()=>{
 const valid={crop:" Wheat ",sown:"2025-11-01",place:"Field",area:"2.5",irrigation:"drip"};
 assert.deepEqual(F.profile(valid,"2026-01-01"),{crop:"Wheat",sown:"2025-11-01",place:"Field",area:2.5,irrigation:"drip"});
 assert.deepEqual(F.profile({crop:"rice"},"2026-01-01"),{crop:"rice",sown:"",place:"",area:null,irrigation:""});
 for(const patch of [{crop:" "},{sown:"2026-01-02"},{sown:"2025-02-31"},{area:"0"},{area:"-1"},{area:"Infinity"},{area:"100001"},{irrigation:"unknown"}])assert.equal(F.profile({...valid,...patch},"2026-01-01"),null);
 assert.equal(F.profile(null),null);
});
test("favorites are limited, deduplicated and malformed records ignored",()=>{
 const fav=F.favorites([null,{key:"wheat",question:"water?"},{key:"wheat",question:"duplicate"},{key:"",question:"missing"},...Array.from({length:70},(_,i)=>({key:String(i),question:"Q"+i}))]);
 assert.equal(fav.length,50);assert.deepEqual(fav[0],{key:"wheat",question:"water?"});assert.deepEqual(F.favorites({}),[]);
});
test("only pending valid tasks count; overdue and due today included",()=>{
 const tasks=F.tasks([{id:"1",title:"check",date:"2025-12-31",done:false},{id:"2",title:"today",date:"2026-01-01",done:false},{id:"3",title:"plan",date:"2026-01-02",done:false},{id:"4",title:"done",date:"2025-12-01",done:true},{id:"5",title:"bad",date:"2025-02-30"},null]);
 assert.equal(tasks.length,4);assert.deepEqual(F.counts(tasks,"2026-01-01"),{due:2,upcoming:1});assert.equal(tasks.at(-1).done,true);
 assert.deepEqual(F.tasks("bad"),[]);
});
