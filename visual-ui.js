(function(){
 "use strict";
 const $=id=>document.getElementById(id),tr=(key,fallback)=>window.agriT?.(key)||fallback;
 const guide=$("visualGuide"),photo=$("visualPhoto"),video=$("guideVideo"),videoDetails=$("visualVideo");
 let current=null,index=0,timer=null;
 const reduced=()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 function playLabel(){$("visualPlay").textContent=timer?tr("visualPause","Pause"):tr("visualPlay","Play");$("visualPlay").setAttribute("aria-pressed",String(!!timer));}
 function stop(){if(timer!==null)window.clearInterval(timer);timer=null;playLabel();}
 function render(){
  if(!current){guide.hidden=true;return;}
  const hi=window.agriLanguage?.()!=="en",s=current.steps[index],length=current.steps.length;
  guide.hidden=false;
  photo.className="farm-photo guide-photo tile-"+s.tile;
  photo.setAttribute("aria-label",AgriVisual.photoNames[s.tile][hi?0:1]);
  $("visualStepTitle").textContent=hi?s.titleHi:s.titleEn;
  $("visualStepText").textContent=hi?s.textHi:s.textEn;
  $("visualCount").textContent=current.process?(index+1)+" / "+length:"";
  $("visualControls").hidden=length<=1;
  $("visualPrev").disabled=index===0;
  $("visualNext").disabled=index>=length-1;
  playLabel();
  if(!reduced()&&typeof photo.animate==="function")photo.animate([{opacity:.55,transform:"scale(.985)"},{opacity:1,transform:"scale(1)"}],{duration:240,easing:"ease-out"});
 }
 function clear(){
  stop();current=null;index=0;guide.hidden=true;
  video.pause();
  if(video.hasAttribute("src")){video.removeAttribute("src");video.load();}
  video.preload="none";videoDetails.open=false;videoDetails.hidden=true;
 }
 $("visualPrev").onclick=()=>{if(current&&index>0){stop();index--;render();}};
 $("visualNext").onclick=()=>{if(current&&index<current.steps.length-1){stop();index++;render();}};
 $("visualPlay").onclick=()=>{
  if(!current||current.steps.length<=1)return;
  if(timer!==null){stop();return;}
  if(index===current.steps.length-1)index=0;
  timer=window.setInterval(()=>{if(index<current.steps.length-1){index++;render();}else stop();},4000);
  render();
 };
 videoDetails.addEventListener("toggle",()=>{
  if(!videoDetails.open){video.pause();return;}
  stop();
  if(current?.video&&!video.hasAttribute("src")){
   video.preload="metadata";
   const canMP4=video.canPlayType('video/mp4; codecs="avc1.42E01E"');
   video.src=canMP4?current.video:current.video.replace(/\.mp4$/,".webm");
  }
 });
 video.addEventListener("error",()=>{
  if(current?.video&&video.getAttribute("src")===current.video)video.src=current.video.replace(/\.mp4$/,".webm");
 });
 video.addEventListener("play",stop);
 document.addEventListener("visibilitychange",()=>{if(document.hidden){stop();video.pause();}});
 document.addEventListener("agri:asking",clear);
 document.addEventListener("agri:answered",e=>{
  current=AgriVisual.resolve(e.detail.result,AgriQA);index=0;
  if(current){videoDetails.hidden=!current.video;render();}
  // The answer is immediately after the question, not below unrelated sections.
  if(window.innerWidth<=800)$("answerBox").scrollIntoView({behavior:reduced()?"instant":"smooth",block:"start"});
 });
 document.addEventListener("agri:answerLanguage",()=>{if(current){stop();render();}});
 document.addEventListener("agri:language",playLabel);
})();
