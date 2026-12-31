(function(){
 "use strict";
 const $=id=>document.getElementById(id),t=k=>window.agriT(k)||k,core=AgriCropCheck;
 const canvas=$("scanCanvas"),ctx=canvas.getContext("2d",{willReadFrequently:true});
 let session=0,photo=null,assessment=null,photoStatus="",nativeToken=null,nativeSerial=0;
 const colorKeys={green:"scanGreen",yellow:"scanGolden",brown:"scanBrownColor",other:"scanOtherColor"};
 const lightKeys={dark:"scanDark",bright:"scanBright",contrast:"scanContrast",usable:"scanLightOK"};
 function setStatus(key){photoStatus=key;$("scanStatus").textContent=key?t(key):"";}
 function clearPhoto(){
  session++;nativeToken=null;photo=null;canvas.hidden=true;canvas.width=canvas.height=1;ctx.clearRect(0,0,1,1);
  $("scanPlaceholder").hidden=false;$("scanPixels").hidden=true;$("scanRemove").hidden=true;
  $("scanCamera").value=$("scanGallery").value="";setStatus("");
 }
 function renderPixels(){
  const section=$("scanPixels");section.hidden=!photo;if(!photo)return;
  $("scanLighting").textContent=t(lightKeys[photo.lighting]);
  const bars=$("scanColorBars");bars.replaceChildren();
  for(const [key,percent] of Object.entries(photo.colors)){
   const row=document.createElement("div");row.className="scan-color-row";
   const label=document.createElement("span");label.textContent=t(colorKeys[key])+" "+Math.round(percent)+"%";
   const track=document.createElement("span");track.className="scan-track";
   const bar=document.createElement("span");bar.className="scan-color-fill "+key;bar.style.width=percent+"%";track.append(bar);row.append(label,track);bars.append(row);
  }
 }
 async function loadPhoto(file){
  clearPhoto();const token=session;
  if(!core.validFile(file)){setStatus("scanBadFile");return;}
  setStatus("scanLoading");
  const url=URL.createObjectURL(file);
  try{
   const img=new Image();img.decoding="async";
   await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;img.src=url;});
   if(token!==session)return;
   if(!core.validDimensions(img.naturalWidth,img.naturalHeight)){setStatus("scanTooLarge");return;}
   const ratio=Math.min(1,720/Math.max(img.naturalWidth,img.naturalHeight));
   canvas.width=Math.max(1,Math.round(img.naturalWidth*ratio));canvas.height=Math.max(1,Math.round(img.naturalHeight*ratio));
   ctx.drawImage(img,0,0,canvas.width,canvas.height);
   // Sample a bounded copy for color measurements, retaining a larger preview.
   const sample=document.createElement("canvas"),scale=Math.min(1,180/Math.max(canvas.width,canvas.height));
   sample.width=Math.max(1,Math.round(canvas.width*scale));sample.height=Math.max(1,Math.round(canvas.height*scale));
   const sampleCtx=sample.getContext("2d",{willReadFrequently:true});sampleCtx.drawImage(canvas,0,0,sample.width,sample.height);
   photo=core.analyzePixels(sampleCtx.getImageData(0,0,sample.width,sample.height).data,sample.width,sample.height);
   if(!photo){clearPhoto();setStatus("scanBadImage");return;}
   canvas.hidden=false;$("scanPlaceholder").hidden=true;$("scanRemove").hidden=false;
   renderPixels();setStatus("scanDone");
  }catch{if(token===session){clearPhoto();setStatus("scanBadImage");}}
  finally{URL.revokeObjectURL(url);}
 }
 for(const id of ["scanCamera","scanGallery"]){
  $(id).addEventListener("change",e=>{const file=e.target.files?.[0];if(file)loadPhoto(file);});
  $(id).addEventListener("click",e=>{
   const bridge=window.AgriAndroid;if(typeof bridge?.selectCropPhoto!=="function")return;
   e.preventDefault();if(nativeToken!==null)return;
   nativeToken=String(++nativeSerial);setStatus("scanLoading");
   try{bridge.selectCropPhoto(id==="scanCamera",nativeToken);}
   catch{nativeToken=null;setStatus("scanNativeUnavailable");}
  });
 }
 window.agriNativePhotoResult=(token,base64,error)=>{
  if(token!==nativeToken||$("scan").hidden)return;
  nativeToken=null;if(error){setStatus(error);return;}
  if(typeof base64!=="string"||!base64||base64.length>16000000){setStatus("scanBadFile");return;}
  try{
   const decoded=atob(base64),bytes=Uint8Array.from(decoded,c=>c.charCodeAt(0));
   loadPhoto(new File([bytes],"crop-preview.png",{type:"image/png"}));
  }catch{setStatus("scanBadImage");}
 };
 $("scanRemove").onclick=()=>{clearPhoto();};
 function renderGuidance(){
  $("scanResult").hidden=!assessment;if(!assessment)return;
  const result=AgriQA.lookup(assessment.question,AgriData.rows,AgriData.adaptedQuestions);
  if(result.kind!=="local"||!result.sourceChecked){assessment=null;$("scanResult").hidden=true;return;}
  const answer=window.agriLanguage()==="en"?result.answerEn:result.answerHi;
  $("scanAdvice").textContent=(assessment.specific?"":t("scanFallback")+" ")+answer;
  $("scanSource").textContent=result.source.split(" — https://")[0].replace(/^Source-checked summary — /,"");
  const link=$("scanSourceLink");link.hidden=!result.sourceUrl;
  if(result.sourceUrl)link.href=result.sourceUrl;
 }
 $("scanCheck").onclick=()=>{
  assessment=core.guidance($("scanCrop").value,$("scanSymptom").value);
  $("scanSelectStatus").textContent=assessment?"":t("scanSelect");
  renderGuidance();
  if(assessment)$("scanResult").scrollIntoView({block:"start",behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
 };
 for(const id of ["scanCrop","scanSymptom"])$(id).onchange=()=>{assessment=null;renderGuidance();$("scanSelectStatus").textContent="";};
 $("scanOpenAnswer").onclick=()=>{
  if(!assessment||$("question").readOnly)return;
  const question=assessment.question;window.agriNavigate("ask");$("question").value=question;ask({localOnly:true});
 };
 $("scanDiary").onclick=()=>{
  if(!assessment)return;
  const crop=$("scanCrop").selectedOptions[0].textContent,symptom=$("scanSymptom").selectedOptions[0].textContent;
  const text=t("scanDiaryText")+": "+crop+" — "+symptom+".";
  if($("noteText").value.trim()){$("noteText").value=($("noteText").value+"\n"+text).slice(0,600);}else{$("noteCrop").value=crop;$("noteText").value=text;}
  window.agriNavigate("field");$("noteText").focus();
 };
 document.addEventListener("agri:language",()=>{setStatus(photoStatus);renderPixels();renderGuidance();$("scanSelectStatus").textContent="";});
 document.addEventListener("agri:view",e=>{if(e.detail.previous==="scan"&&e.detail.view!=="scan"){clearPhoto();assessment=null;renderGuidance();$("scanSelectStatus").textContent="";}});
})();
