const test=require("node:test");
const assert=require("node:assert/strict");
const origin="https://anandkumar-edu.github.io";
async function withServer(opts,fn){
  const {createAgriServer}=await import("../server/api.mjs");
  const server=createAgriServer({key:"mock-key-never-real",model:"test-model",upstream:"https://example.invalid/api/v1/chat/completions",origin,...opts});
  await new Promise((r,j)=>server.listen(0,"127.0.0.1",r).on("error",j));
  const url="http://127.0.0.1:"+server.address().port;
  const ask=(question,from=origin)=>fetch(url+"/api/ask",{method:"POST",headers:{origin:from,"content-type":"application/json"},body:JSON.stringify({question})});
  try{await fn(url,ask);}finally{server.closeAllConnections();await new Promise(r=>server.close(r));}
}
test("server forwards only to configured upstream, retains secret and grounds model",async()=>{
  let call;
  await withServer({fetchImpl:async(url,init)=>{call={url,init};return {ok:true,json:async()=>({choices:[{message:{content:"Test model answer"}}]})};}},async(url,ask)=>{
    assert.equal((await fetch(url+"/health")).status,200);
    const res=await ask("धान में यूरिया कब डालें?");
    assert.equal(res.status,200);
    const body=await res.json();assert.deepEqual(body,{answer:"Test model answer"});
    assert.equal(call.init.headers.Authorization,"Bearer mock-key-never-real");
    assert.equal(call.init.redirect,"error");
    const payload=JSON.parse(call.init.body);
    assert.equal(payload.model,"test-model");
    assert.match(payload.messages[1].content,/Urea ko ropai/);
    assert.equal(res.headers.get("access-control-allow-origin"),origin);
    assert.ok(!JSON.stringify(body).includes("mock-key"));
  });
});
test("server rejects wrong origin and empty query without spending credits",async()=>{
  let calls=0;
  await withServer({fetchImpl:async()=>{calls++;throw Error("must not execute");}},async(url,ask)=>{
    assert.equal((await ask("test","https://invalid.example")).status,403);
    assert.equal((await ask("   ")).status,400);
    assert.equal(calls,0);
  });
});
test("server handles upstream failure without exposing details",async()=>{
  await withServer({fetchImpl:async()=>({ok:false,status:503})},async(url,ask)=>{
    const res=await ask("Kheti");assert.equal(res.status,502);assert.deepEqual(await res.json(),{error:"AI service unavailable"});
  });
});
test("server request limit stops further provider calls",async()=>{
  let calls=0;
  await withServer({requestsPerMinute:10,requestsPerDay:1,fetchImpl:async()=>{calls++;return {ok:true,json:async()=>({choices:[{message:{content:"test"}}]})};}},async(url,ask)=>{
    assert.equal((await ask("Kheti")).status,200);assert.equal((await ask("Kheti")).status,429);assert.equal(calls,1);
  });
});

test("server blocks multilingual pesticide quantity requests before using credits",async()=>{
  let calls=0;
  await withServer({fetchImpl:async()=>{calls++;throw Error("unexpected upstream");}},async(url,ask)=>{
    for(const q of ["कितना कीटनाशक डालें?","how much pesticide should I use?","दवा मिलाएँ कैसे?"]){
      const res=await ask(q);assert.equal(res.status,200);
      const body=await res.json();assert.equal(body.kind,"safety");
      assert.match(body.answerEn,/not safe/);assert.match(body.answerHi,/सुरक्षित नहीं/);
    }
    assert.equal(calls,0);
  });
});
