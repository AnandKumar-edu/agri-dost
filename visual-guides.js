/* Illustrative, offline media. Procedural steps are paraphrases of source-checked local rows,
 * not new agronomic recommendations, prescriptions or photographs of the user's field. */
(function(root,factory){
 const value=factory();
 if(typeof module==="object"&&module.exports)module.exports=value;
 else root.AgriVisual=value;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
 "use strict";
 const step=(tile,titleHi,titleEn,textHi,textEn)=>({tile,titleHi,titleEn,textHi,textEn});
 const photoNames=[
 ["खेत में किसान","Farmer in a field"],["गेहूं की विकसित होती जड़ें","Developing wheat roots"],["गेहूं की सिंचाई","Wheat field irrigation"],
 ["धान के पौधे","Rice plants"],["मिट्टी का नमूना","Soil sampling"],["मिट्टी जाँच प्रयोगशाला","Soil testing laboratory"],
 ["ड्रिप पाइप से गिरती बूँद","Water droplet from a drip emitter"],["हाथ में मिट्टी","Soil held in a hand"],["फसल के पत्ते देखते किसान","Farmer observing crop leaves"],
 ["धान की बाली का सामान्य चित्र","Illustrative rice panicles (not an exact stage indicator)"],["ड्रिप फिल्टर और पाइप","Drip filter and pipe fittings"],["टमाटर के स्वस्थ फल","Healthy tomato fruit"],
 ["मिट्टी ढकती हरी फसल","Green cover crop covering soil"],["मक्का की फसल","Maize crop"],["सरसों के फूल","Mustard flowers"],
 ["तैयार कम्पोस्ट","Mature compost"],["सब्ज़ियों की कतारें","Vegetable garden"],["डेयरी पशु","Dairy cattle"]
 ];
 const wheat=[
 step(1,"जड़ बनने की अवस्था","Check root development","बुवाई के लगभग 21 से 25 दिन बाद जड़ बनने की अवस्था देखें।","Around 21 to 25 days after sowing, check the crown root initiation stage."),
 step(7,"मिट्टी और मौसम देखें","Check soil and weather","मिट्टी की नमी, बारिश और स्थानीय सलाह को ध्यान में रखें।","Consider soil moisture, rainfall and local guidance."),
 step(2,"ज़रूरत के अनुसार सिंचाई","Irrigate as needed","सिंचाई का फैसला खेत की वास्तविक स्थिति देखकर लें।","Decide whether to irrigate based on actual field conditions.")
 ];
 const rice=[
 step(3,"कल्ले निकलने की अवस्था","Tillering","धान में यूरिया की मात्रा एक साथ देने की बजाय बढ़वार की अवस्थाओं पर बाँटें।","Split nitrogen applications across growth stages rather than applying all at once."),
 step(9,"बाली बनने की अवस्था","Panicle initiation","बाली बनने की अवस्था भी नाइट्रोजन की योजना में महत्त्वपूर्ण है।","Include the panicle initiation stage in the nitrogen plan."),
 step(5,"मात्रा और समय की पुष्टि","Confirm quantity and timing","किस्म, मिट्टी जाँच और स्थानीय सलाह से सही मात्रा व समय तय करें।","Confirm actual amount and timing for the variety, soil test and local recommendations.")
 ];
 const soil=[
 step(4,"मिट्टी की जाँच","Test the soil","मिट्टी की जाँच से खेत की पोषण स्थिति समझें।","Use a soil test to understand the field's nutrient status."),
 step(5,"जाँच की जानकारी समझें","Understand the results","पोषक तत्त्व, pH, लवणता और जैविक कार्बन की जानकारी देखें।","Review nutrients, pH, electrical conductivity and organic carbon."),
 step(7,"रिपोर्ट के अनुसार फैसला","Use the report","Soil Health Card की खेत-विशिष्ट सिफारिश के अनुसार खाद और सुधार तय करें।","Use field-specific Soil Health Card recommendations to decide nutrient and amendment needs.")
 ];
 const drip=[
 step(6,"जड़ों तक पानी","Water near the roots","ड्रिप से पानी धीरे-धीरे जड़ों के पास पहुँचता है।","Drip irrigation delivers water slowly near the roots."),
 step(10,"उपकरण की जाँच","Inspect equipment","फिल्टर, ड्रिपर और रिसाव की नियमित जाँच करें।","Inspect filters, emitters and leaks regularly."),
 step(7,"नमी के अनुसार सिंचाई","Adjust for soil moisture","फसल की जरूरत और मिट्टी की नमी के अनुसार सिंचाई तय करें।","Adjust irrigation to crop needs and soil moisture.")
 ];
 const tomato=[
 step(11,"टमाटर की समस्या समझें","Understand the tomato disorder","फल के निचले हिस्से का काला धब्बा ब्लॉसम एंड रॉट हो सकता है। यह चित्र स्वस्थ फल का है, रोग की पहचान नहीं।","A dark spot at the blossom end may be blossom-end rot. This illustration depicts healthy fruit, not a diagnosis."),
 step(7,"मिट्टी की नमी बनाए रखें","Keep soil moisture consistent","नमी नियमित रखें और जड़ों को नुकसान से बचाएँ।","Maintain consistent soil moisture and avoid root damage."),
 step(5,"जाँच के बिना सुधारक न डालें","Test before adding amendments","मिट्टी जाँच के बिना चूना या जिप्सम न डालें।","Do not apply lime or gypsum without a soil test.")
 ];
 const cover=[
 step(12,"मिट्टी को ढकें","Keep soil covered","कवर फसलें बारिश और हवा से मिट्टी के कटाव को कम कर सकती हैं।","Cover crops can reduce soil erosion from rain and wind."),
 step(12,"जड़ों से मिट्टी स्थिर","Roots stabilize soil","जड़ें मिट्टी को स्थिर रख सकती हैं और पानी का प्रवेश बेहतर हो सकता है।","Roots can stabilize soil and improve water infiltration."),
 step(0,"स्थानीय फसल का चुनाव","Choose for local conditions","अपने क्षेत्र और फसल चक्र के अनुसार KVK से सलाह लें।","Consult the KVK about cover crops suited to your location and rotation.")
 ];
 const guides={
 "Gehu ko pehla pani kab dena chahiye?":wheat,
 "Dhan me urea kab dein?":rice,
 "Mitti test kyun karwana chahiye?":soil,
 "Drip irrigation ka fayda kya hai?":drip,
 "Drip irrigation se paani ki bachat kaise karein?":drip,
 "Tomato mein blossom end rot kyun hota hai?":tomato,
 "Cover crops soil erosion ko kaise rokti hain?":cover
 };
 function resolve(result,qa){
  if(result?.kind!=="local"||!result.matchedQuestion)return null;
  const exact=Object.prototype.hasOwnProperty.call(guides,result.matchedQuestion)?guides[result.matchedQuestion]:null;
  if(result.sourceChecked&&exact)return {steps:exact,video:exact===drip?"media/drip-guide.mp4":null,process:true};
  // Other local rows get context-only images when the topic is recognizable.
  // Never display a crop photograph as evidence of a specific disease/deficiency.
  const t=qa.tokens(result.matchedQuestion);
  let tile=null;
  if(["disease","pest","deficiency","yellow","purple","weed","spray"].some(k=>t.has(k)))tile=8;
  else if(t.has("drip"))tile=6;
  else if(t.has("wheat"))tile=t.has("water")?2:1;
  else if(t.has("rice"))tile=3;
  else if(t.has("maize"))tile=13;
  else if(t.has("mustard"))tile=14;
  else if(t.has("tomato"))tile=11;
  else if(t.has("cow")||t.has("livestock"))tile=17;
  else if(t.has("compost")||t.has("compostworm")||t.has("organic"))tile=15;
  else if(t.has("soil"))tile=t.has("test")||t.has("sample")?4:7;
  else if(t.has("vegetables"))tile=16;
  if(tile===null)return null;
  return {steps:[step(tile,photoNames[tile][0],photoNames[tile][1],"यह विषय को समझने के लिए एक सामान्य चित्र है।","This is a general illustration of the topic.")],video:null,process:false};
 }
 return {resolve,photoNames};
});
