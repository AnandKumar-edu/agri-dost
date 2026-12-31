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
 ["तैयार कम्पोस्ट","Mature compost"],["सब्ज़ियों की कतारें","Vegetable garden"],["डेयरी पशु","Dairy cattle"],
 ["चना के पौधे","Chickpea plants"],["आलू की फसल","Potato crop"],["मिर्च के पौधे","Chilli plants"],["प्याज की फसल","Onion crop"],
 ["गन्ने की फसल","Sugarcane crop"],["कपास की फसल","Cotton crop"],["अरहर की फलियाँ","Pigeon pea pods"],["फसलों के बीज","Assorted crop seeds"],
 ["स्प्रिंकलर सिंचाई","Sprinkler irrigation"],["पराली की मल्चिंग","Straw mulch"],["हाथ से निराई","Hand weeding"],["मोबाइल देखते किसान","Farmer using a phone (not an actual service screen)"],
 ["खाद के दाने (सामान्य चित्र)","Generic fertilizer granules (not product identification)"],["पकी गेहूं की फसल","Mature golden wheat"],["धान की रोपाई","Rice transplanting"],["खेत में जलभराव","Standing water in a field"],
 ["खेत का जल संचय तालाब","Farm water storage pond"],["खेत के किनारे पेड़","Trees along a field"],["लेडीबर्ड कीट","Ladybird beetle"],["केंचुआ और वर्मी कम्पोस्ट","Earthworms and vermicompost"],["बीज की दुकान (सामान्य चित्र)","Illustrative seed supply shop"]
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
 step(7,"जड़ों से मिट्टी स्थिर","Roots stabilize soil","जड़ें मिट्टी को स्थिर रख सकती हैं और पानी का प्रवेश बेहतर हो सकता है।","Roots can stabilize soil and improve water infiltration."),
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
 const topicPhotos={
  "Gehu ki buwai ka sahi samay kya hai?":[1,25],
  "Gehu me beej kitna lagega ek acre me?":[25,1],
  "Gehu ko pehla pani kab dena chahiye?":[1,7,2],
  "Gehu me urea kab dalein?":[30,5],
  "Gehu ke patte peele kyun ho rahe hain?":[8,33],
  "Gehu me kharpatwar kab nikalein?":[28],
  "Gehu ki katai kab karein?":[31,25],
  "Gehu ke liye mitti kaisi achhi hai?":[7,33],
  "Dhan ki ropai ka sahi samay kya hai?":[32],
  "Dhan ki nursery kitne din ki honi chahiye?":[3,32],
  "Dhan me pani kitna rakhein?":[3,33],
  "Dhan me zinc ki kami kaise pehchanein?":[8,5],
  "Dhan me urea kab dein?":[3,9,5],
  "Dhan me kharpatwar kaise rokein?":[28,3],
  "Dhan ki katai kab karein?":[9,33],
  "Dhan me blast bimari kya hai?":[8],
  "Makka ki buwai kab karein?":[13],
  "Makka me line se line ki doori kitni rakhein?":[13],
  "Makka ko pani kab sabse zyada chahiye?":[13,7],
  "Makka ke patte baingani kyun hote hain?":[8,5],
  "Makka me mitti chadhana kyun zaroori hai?":[13,7],
  "Makka me fall armyworm kaise pehchanein?":[8],
  "Makka ki katai kab karein?":[13],
  "Makka ke liye khad kaise dein?":[30,5],
  "Mitti test kyun karwana chahiye?":[4,5,7],
  "Mitti ka sample kaise lein?":[4,5],
  "Mitti ka pH kya hota hai?":[5,7],
  "Tezabi mitti kaise sudharein?":[5],
  "Kshariya mitti kaise sudharein?":[5,7],
  "Jeevansh (organic carbon) kaise badhayein?":[15,12],
  "Domat mitti fasal ke liye kyun achhi hai?":[7,1],
  "Mitti me namak zyada ho to kya karein?":[5,33,7],
  "Drip irrigation ka fayda kya hai?":[6,10,7],
  "Sprinkler kab use karna chahiye?":[26],
  "Fasal ko pani subah dein ya shaam?":[26,7],
  "Zyada pani dene se kya nuksan hai?":[33],
  "Pani ki kami me kya karein?":[27,6,7],
  "Kheth me pani khada ho to kya karein?":[33,1],
  "Mulching kya hoti hai?":[27,28],
  "Barish ka pani kaise bachayein?":[34],
  "NPK ka matlab kya hai?":[30],
  "Urea me nitrogen kitna hota hai?":[30],
  "DAP kab dalna chahiye?":[30],
  "Potash ka kaam kya hai?":[30],
  "Gobar khad kab dalein?":[15],
  "Khad zyada dalne se kya hota hai?":[30,7],
  "Neem coated urea ka fayda kya hai?":[30],
  "Hari khad kya hoti hai?":[12,15],
  "Kharpatwar fasal ko nuksan kyun karta hai?":[28],
  "Nirai kab karni chahiye?":[28],
  "Weedicide use karte samay kya dhyan dein?":[8],
  "Gehu me gulli danda kaise rokein?":[28,25],
  "Fasal chakra (crop rotation) kya hai?":[25,12],
  "Kharpatwar ke beej kheth me kaise aate hain?":[25,15],
  "Keeda lage to sabse pehle kya karein?":[8],
  "Neem ka spray kab kaam karta hai?":[8],
  "Dawa spray karte samay suraksha kaise rakhein?":[8],
  "Mitra keede kya hote hain?":[36],
  "Bimari wala poudha kya karein?":[8],
  "Beej upchar (seed treatment) kyun karein?":[25],
  "Tamatar me phal sadna kyun hota hai?":[11,7],
  "Mirch ki buwai kab karein?":[20],
  "Aloo ki buwai ka sahi samay kya hai?":[19],
  "Pyaaz ki nursery kitne din ki ho?":[21],
  "Sabzi me drip kyun faydemand hai?":[6,16],
  "Gaay ko hara chara kitna dein?":[17],
  "Pashu ko tika kab lagwayein?":[17],
  "Mausam ki jaankari kahan se milegi?":[29],
  "PM-KISAN yojana kya hai?":[29],
  "Fasal bima kyun karwayein?":[29],
  "Sarson ki buwai kab karein?":[14],
  "Chana me pani kab dein?":[18,7],
  "Arhar ki katai kab karein?":[24],
  "Ganna lagane ka sahi samay kya hai?":[22],
  "Kapas me gulabi keeda kaise pehchanein?":[23,8],
  "Beej kahan se kharidein?":[38,25],
  "Kheth ki medh par ped kyun lagayein?":[35],
  "Vermi compost kaise banayein?":[37,15],
  "Jeevamrit kya hai?":[15,5],
  "Mobile se mitti test report kaise dekhein?":[29,5],
  "Drip irrigation se paani ki bachat kaise karein?":[6,10,7],
  "Tomato mein blossom end rot kyun hota hai?":[11,7,5],
  "Cover crops soil erosion ko kaise rokti hain?":[12,7,0],
  "Fasal ki bimari ki photo kaise lein?":[8],
  "Dhan ke patte par bhure dhabbe kyun hain?":[3],
  "Makka ke niche ke patte peele kyun hain?":[13],
  "Gehu ke patte par narangi dhariyan kyun hain?":[8],
  "Tamatar ke patte mud kyun rahe hain?":[11],
  "Tamatar ka poudha murjha kyun raha hai?":[11],
  "Aloo ke patte par bhure dhabbe kyun hain?":[19],
  "Tamatar ke phal par safed dhabbe kyun hain?":[11],
  "Makka ke patto me chhed kaise jaanchein?":[13]
 };
 const checkedVideoNames=new Map([[wheat,"wheat"],[rice,"rice"],[soil,"soil"],[drip,"drip"],[tomato,"tomato"],[cover,"cover"]]);
 function segments(text){
  // Split at sentence boundaries, retaining punctuation and decimal values.
  const parts=String(text||"").trim().replace(/([.!?।])\s+/g,"$1\u0000").split("\u0000").filter(Boolean);
  if(parts.length>3) return [...parts.slice(0,2),parts.slice(2).join(" ")];
  return parts;
 }
 function resolve(result,qa){
  if(result?.kind!=="local"||!result.matchedQuestion||typeof result.answer!=="string"||!result.answer.trim())return null;
  const exact=Object.prototype.hasOwnProperty.call(guides,result.matchedQuestion)?guides[result.matchedQuestion]:null;
  if(result.sourceChecked&&exact)return {steps:exact,video:"media/"+checkedVideoNames.get(exact)+"-guide.mp4",videoStepSeconds:5,process:true,summary:false};
  const photos=Object.prototype.hasOwnProperty.call(topicPhotos,result.matchedQuestion)?topicPhotos[result.matchedQuestion]:null;
  if(!photos)return null;
  // Only re-display the original matched answer; do not manufacture a procedure.
  // Diagnostic, chemical and veterinary answers remain one context-only card.
  const tokens=qa.tokens(result.matchedQuestion);
  const sensitive=result.contextOnly===true||["disease","pest","deficiency","yellow","purple","spray","vaccine","treatment","weedicide","armyworm","blast","rot"]
    .some(k=>tokens.has(k)) || /(?:dawa|weedicide|gulabi keeda|keeda|upchar|tika|dawai|beemari|bimari|phal sadna|patte peele)/i.test(result.matchedQuestion);
  const hi=result.answerHi||result.answer,en=result.answerEn||result.answer;
  const hp=sensitive?[hi]:segments(hi),ep=sensitive?[en]:segments(en);
  const count=sensitive||hp.length!==ep.length?1:hp.length;
  const card=(i)=>{
   const tile=photos[Math.min(i,photos.length-1)];
   const choose=(chunks,full)=>count===1?full:chunks[i];
   return step(tile,photoNames[tile][0],photoNames[tile][1],choose(hp,hi),choose(ep,en));
  };
  const steps=Array.from({length:count},(_,i)=>card(i));
  return {steps,video:null,process:false,summary:true};
 }
 return {resolve,photoNames};
});
