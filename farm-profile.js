/* Pure, offline validation and date helpers shared by the UI and tests. */
(function(root,factory){
 const api=factory();
 if(typeof module==="object"&&module.exports)module.exports=api;else root.AgriFarm=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
 "use strict";
 const trim=(v,n)=>typeof v==="string"?v.trim().slice(0,n):"";
 const isoDate=d=>typeof d==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&!isNaN(Date.parse(d+"T00:00:00Z"))&&new Date(d+"T00:00:00Z").toISOString().slice(0,10)===d;
 const today=(n=new Date())=>[n.getFullYear(),String(n.getMonth()+1).padStart(2,"0"),String(n.getDate()).padStart(2,"0")].join("-");
 const days=(from,to)=>isoDate(from)&&isoDate(to)?Math.round((Date.parse(to)-Date.parse(from))/86400000):null;
 function profile(value,date=today()){
  if(!value||typeof value!=="object")return null;
  const crop=trim(value.crop,50),sown=trim(value.sown,10),place=trim(value.place,80),irrigation=trim(value.irrigation,15);
  const raw=value.area==null?"":String(value.area).trim(),area=raw===""?null:Number(raw);
  if(!crop||(sown&&(!isoDate(sown)||sown>date))||(raw!==""&&(!Number.isFinite(area)||area<0.01||area>100000))||!["","rain","drip","sprinkler","surface","other"].includes(irrigation))return null;
  return {crop,sown,area,place,irrigation};
 }
 function favorites(value){
  if(!Array.isArray(value))return [];
  const result=[];
  for(const item of value){
   if(!item||typeof item!=="object")continue;
   const key=trim(item.key,500),question=trim(item.question,500);
   if(key&&question&&!result.some(x=>x.key===key))result.push({key,question});
   if(result.length>=50)break;
  }
  return result;
 }
 function tasks(value){
  if(!Array.isArray(value))return [];
  const result=[];
  for(const item of value){
   if(!item||typeof item!=="object")continue;
   const id=trim(item.id,100),title=trim(item.title,100),date=item.date;
   if(id&&title&&isoDate(date)&&!result.some(x=>x.id===id))result.push({id,title,date,done:item.done===true});
   if(result.length>=100)break;
  }
  return result.sort((a,b)=>Number(a.done)-Number(b.done)||a.date.localeCompare(b.date));
 }
 function counts(list,date=today()){
  const pending=tasks(list).filter(x=>!x.done);
  return {due:pending.filter(x=>x.date<=date).length,upcoming:pending.filter(x=>x.date>date).length};
 }
 return {isoDate,today,days,profile,favorites,tasks,counts};
});
