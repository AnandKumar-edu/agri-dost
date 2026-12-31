/* Offline photo observations and explicit symptom lookup.
 * There is no trained image disease classifier and no crop/disease inferred from pixels. */
(function(root,factory){
 const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.AgriCropCheck=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
 "use strict";
 const MAX_BYTES=12*1024*1024,MAX_PIXELS=40000000;
 const cropKeys=["wheat","rice","maize","tomato","potato","other"];
 const symptomKeys=["yellow","brown","orange","curl","wilt","holes","fruit","other"];
 const generic="Fasal ki bimari ki photo kaise lein?";
 const matches=Object.freeze({
  "rice:brown":"Dhan ke patte par bhure dhabbe kyun hain?",
  "maize:yellow":"Makka ke niche ke patte peele kyun hain?",
  "maize:holes":"Makka ke patto me chhed kaise jaanchein?",
  "wheat:orange":"Gehu ke patte par narangi dhariyan kyun hain?",
  "tomato:curl":"Tamatar ke patte mud kyun rahe hain?",
  "tomato:wilt":"Tamatar ka poudha murjha kyun raha hai?",
  "potato:brown":"Aloo ke patte par bhure dhabbe kyun hain?",
  "tomato:fruit":"Tamatar ke phal par safed dhabbe kyun hain?"
 });
 function guidance(crop,symptom){
  if(!cropKeys.includes(crop)||!symptomKeys.includes(symptom))return null;
  const key=crop+":"+symptom;return {question:matches[key]||generic,specific:Object.prototype.hasOwnProperty.call(matches,key)};
 }
 function validFile(file){
  return !!file&&["image/jpeg","image/png","image/webp"].includes(file.type)&&Number.isFinite(file.size)&&file.size>0&&file.size<=MAX_BYTES;
 }
 function validDimensions(width,height){
  return Number.isInteger(width)&&Number.isInteger(height)&&width>0&&height>0&&width*height<=MAX_PIXELS;
 }
 function analyzePixels(data,width,height){
  if(!validDimensions(width,height)||!data||data.length!==width*height*4)throw new TypeError("Invalid image data");
  const counts={green:0,yellow:0,brown:0,other:0};
  let n=0,sum=0,sq=0,dark=0,bright=0;
  for(let i=0;i<data.length;i+=4){
   if(data[i+3]<128)continue;
   const r=data[i]/255,g=data[i+1]/255,b=data[i+2]/255;
   const v=Math.max(r,g,b),min=Math.min(r,g,b),d=v-min;
   const l=0.2126*r+0.7152*g+0.0722*b;
   n++;sum+=l;sq+=l*l;if(l<.13)dark++;if(l>.94)bright++;
   const sat=v===0?0:d/v;
   let h=0;if(d){h=v===r?60*((g-b)/d%6):v===g?60*((b-r)/d+2):60*((r-g)/d+4);if(h<0)h+=360;}
   let color="other";
   if(sat>=.22&&v>=.17){
    if(h>=65&&h<=165)color="green";
    else if(h>=42&&h<65&&v>=.52)color="yellow";
    else if(h>=12&&h<65)color="brown";
   }
   counts[color]++;
  }
  if(n===0)return null;
  const mean=sum/n,contrast=Math.sqrt(Math.max(0,sq/n-mean*mean));
  const lighting=mean<.22||dark/n>.65?"dark":mean>.85||bright/n>.65?"bright":contrast<.055?"contrast":"usable";
  return {lighting,colors:Object.fromEntries(Object.entries(counts).map(([k,v])=>[k,v/n*100])),sampled:n};
 }
 return {MAX_BYTES,MAX_PIXELS,cropKeys,symptomKeys,guidance,validFile,validDimensions,analyzePixels};
});
