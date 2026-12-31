// Conservative multilingual retrieval. The UMD interface also enables offline tests.
(function(root, factory) {
  const engine = factory();
  if (typeof module === "object" && module.exports) module.exports = engine;
  else root.AgriQA = engine;
})(typeof globalThis !== "undefined" ? globalThis : this, function() {
  "use strict";
  const groups = {
    wheat:"gehu gehun gehoo wheat गेहूं गेहूँ गेहु गेहू गेंहू",
    rice:"dhan rice paddy धान चावल", maize:"makka maize corn मक्का मकई",
    mustard:"sarson sarso mustard सरसों सरसो", chickpea:"chana chickpea gram चना",
    potato:"aloo alu potato आलू", tomato:"tamatar tomato टमाटर",
    chilli:"mirch chili chilli मिर्च", onion:"pyaaz pyaz onion प्याज़ प्याज",
    sugarcane:"ganna sugarcane गन्ना", cotton:"kapas cotton कपास",
    pigeonpea:"arhar tur pigeonpea अरहर तूर", mango:"aam mango आम",
    soybean:"soybean soyabean सोयाबीन", banana:"banana kela केला", barley:"barley jau जौ", sorghum:"sorghum jowar jwar ज्वार", millet:"millet bajra बाजरा", groundnut:"groundnut peanut moongfali मूंगफली", pea:"pea peas matar मटर",
    cow:"gaay gai cow गाय", livestock:"pashu cattle livestock पशु मवेशी",
    vegetables:"sabzi vegetable vegetables सब्जी सब्ज़ी",
    water:"pani paani water irrigation irrigate irrigating sinchai पानी सिंचाई",
    soil:"mitti soil मृदा मिट्टी", fertilizer:"khad khaad fertilizer fertiliser खाद उर्वरक",
    urea:"urea यूरिया", dap:"dap डीएपी", zinc:"zinc jasta जिंक जस्ता",
    nitrogen:"nitrogen नाइट्रोजन", phosphorus:"phosphorus phosphate फास्फोरस फॉस्फोरस",
    potash:"potash potassium पोटाश पोटैशियम",
    sow:"buwai bovai boai sow sowing planting sowed बुवाई बुआई बोआई बोना बोएं बोयें बोएँ",
    transplant:"ropai transplant transplanting रोपाई", nursery:"nursery नर्सरी",
    harvest:"katai harvest harvesting कटाई", seed:"beej seed seeds बीज",
    first:"pehla pehli first पहला पहली प्रथम", time:"kab samay when timing time कब समय",
    amount:"kitna kitni kitne amount quantity dose कितनी कितना कितने मात्रा",
    test:"test testing parikshan जांच जाँच परीक्षण टेस्ट",
    leaf:"patte patto patta leaves leaf पत्ते पत्तों पत्ता",
    yellow:"peele peela yellow पीले पीला", purple:"baingani purple बैंगनी",
    disease:"bimari beemari disease रोग बीमारी", pest:"keeda keede insect insects pest कीड़ा कीड़े कीट",
    weed:"kharpatwar weeds weed खरपतवार", remove:"nikalein nikalna rokein control eliminate remove निकालें निकालना रोकें",
    drip:"drip ड्रिप", blast:"blast ब्लास्ट", fall:"fall फॉल फाल", armyworm:"armyworm आर्मीवर्म आर्मीवॉर्म", save:"save saving savings bachat bachayein बचत बचाएं", mulch:"mulching mulch मल्चिंग", npk:"npk एनपीके", sprinkler:"sprinkler स्प्रिंकलर", benefit:"fayda faydemand benefits benefit लाभ फायदा फायदेमंद",
    deficiency:"kami deficiency कमी", growth:"badhwar growth बढ़वार वृद्धि",
    identify:"pehchanein pehchan identify symptoms signs पहचान पहचानें लक्षण",
    price:"price prices rate rates bhav daam mandi market भाव दाम कीमत मंडी मूल्य",
    safety:"suraksha safety safe सुरक्षा", treatment:"upchar treatment उपचार",
    spray:"spray छिड़काव स्प्रे", neem:"neem नीम", compost:"compost कम्पोस्ट कंपोस्ट",
    organic:"organic jeevansh जैविक जीवांश", rain:"barish rain बारिश वर्षा",
    weather:"mausam weather मौसम", scheme:"yojana scheme योजना",
    insurance:"bima insurance बीमा", vaccine:"tika vaccine vaccination टीका",
    fodder:"chara fodder चारा", green:"hara hari green हरा हरी",
    moisture:"nami moisture नमी", salt:"namak salt saline नमक लवण",
    spacing:"doori distance spacing दूरी", sample:"sample नमूना",
    ph:"ph पीएच", rotation:"chakra rotation चक्र", report:"report रिपोर्ट",
    fruit:"phal fruit फल", rotting:"sadna sadan rot rotting सड़ना सड़न",
    blossom:"phool flower flowering फूल", compostworm:"vermi vermicompost वर्मी",
    method:"tarika method तरीका", reduce:"kam reduce घटाएं कम",
    choose:"sahi best right सही", improve:"sudharein sudhar improve सुधार सुधारें",
    tooMuch:"zyada adhik excess ज्यादा अधिक ज़्यादा", stagnant:"khada standing waterlogging waterlogged खड़ा जलभराव", field:"kheth khet field fields खेत",
    farmer:"kisan kisaan farmer किसान"
  };
  const aliases = new Map();
  for (const [canonical, words] of Object.entries(groups)) {
    aliases.set(canonical.toLowerCase(),canonical);
    for (const word of words.split(/\s+/)) aliases.set(word.normalize("NFC").toLowerCase(),canonical);
  }
  const stop = new Set(("kya hai hain ka ki ke ko me mein se par aur ya to bhi karo kare karein karna karwayein karwana do does karen karna ho hota hoti hote chahiye dein dena dalein dalna dalo use for the is are in of how what why should i a an on my can please tell me about it and or need want which kya kaise kyun kyon क्या है हैं का की के को में से पर और या तो भी करें करना कैसे क्यों क्‍यों चाहिए दें देना डालें डालना डालें बताओ बताइए लिए होती होता हों कराएं करवाएं").split(/\s+/));
  const crops = new Set(["wheat","rice","maize","mustard","chickpea","potato","tomato","chilli","onion","sugarcane","cotton","pigeonpea","mango","soybean","banana","barley","sorghum","millet","groundnut","pea","cow","livestock","vegetables"]);
  const intents = new Set(["sow","transplant","nursery","harvest","water","fertilizer","urea","dap","zinc","seed","price","disease","pest","weed","test","vaccine","insurance","weather","scheme","fodder","spacing","spray","benefit","deficiency","sample","ph"]);
  const modifiers = new Set(["first","amount","time","identify","benefit"]);
  const normalize = value => String(value || "").normalize("NFC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu," ").trim();
  function tokens(value) {
    return new Set(normalize(value).split(/\s+/).filter(Boolean).filter(t=>!stop.has(t)).map(t=>aliases.get(t)||t));
  }
  const intersection = (a,b) => [...a].filter(x=>b.has(x));
  function lookup(question, rows, adaptedQuestions=[]) {
    const fallback = {kind:"none",answer:"Is sawal ka bharosemand jawab mere local dataset me nahi mila. Fasal, samasya aur apna ilaka batayein; zarurat par KVK ya krishi adhikari se salah lein.",answerHi:"इस सवाल का विश्वसनीय उत्तर स्थानीय डेटासेट में नहीं मिला। फसल, समस्या और अपना क्षेत्र बताएं; ज़रूरत पर KVK या कृषि अधिकारी से सलाह लें।",answerEn:"No reliable local answer was found. Describe the crop, problem and your location; consult your KVK or agriculture officer if needed.",source:"Local dataset — match nahi mila"};
    // Explicitly decline unsafe chemical mixing, dosage or diagnosis requests.
    const normalized=String(question).normalize("NFC").toLowerCase();
    const chemical=/(?:\b(?:pesticides?|insecticides?|fungicides?|herbicides?|weedicides?|poison|daw[aei]|davai|dawai|medicine|spray|spraying|imidacloprid|chlorpyrifos|dichlorvos|glyphosate)\b|कीटनाशक|फफूंदनाशक|फफूंदीनाशक|कवकनाशी|खरपतवारनाशक|दवा|दवाई|छिड़काव|छिड़काव|स्प्रे)/u;
    const quantity=/(?:\b(?:dose|dosage|quantity|amount|rate|rates|how much|how many|kitn[aei]|mix|mixing|milana|milayein|milayen|milao|per acre|per hectare)\b|\b\d+(?:[.,]\d+)?\s*(?:ml|mg|g|kg|l|litres?|liters?|grams?|millilitres?|milliliters?)\b|मात्रा|कितन[ाीे]|मिलाना|मिलाने|मिलाएँ|मिलाएं|मिलाकर|मिलाए|मिलायें|मिलीलीटर|मिलीलिटर|लीटर|ग्राम|प्रति एकड़|प्रति हेक्टेयर)/u;
    if(chemical.test(normalized)&&quantity.test(normalized)) return {kind:"safety",answer:"Bina fasal, keede ki sahi pehchan, registered product label aur local expert ki salah ke dawa ki matra ya mix batana surakshit nahi. Label aur KVK se pushti karein.",answerHi:"फसल, कीट की सही पहचान, पंजीकृत उत्पाद के लेबल और स्थानीय विशेषज्ञ की सलाह के बिना दवा की मात्रा या मिश्रण बताना सुरक्षित नहीं है। लेबल और KVK से पुष्टि करें।",answerEn:"It is not safe to specify a pesticide dose or mixture without identifying the crop and pest, checking the registered product label and consulting a local expert. Confirm with the label and your KVK.",source:"Safety guard — pesticide rate/mix withheld"};
    const exact = rows.find(r=>normalize(r.question)===normalize(question)||(Array.isArray(r.aliases)&&r.aliases.some(a=>normalize(a)===normalize(question))));
    const result = r=>({kind:"local",answer:r.answer,source:(r.source?"Source-checked summary — "+r.source+" — ":"Local dataset — ")+r.question,matchedQuestion:r.question,sourceChecked:!!r.source,sourceUrl:r.source?.match(/https:\/\/[^\s]+/)?.[0],answerHi:r.answerHi,answerEn:r.answerEn,contextOnly:r.contextOnly===true});
    if(exact) return result(exact);
    if(/(?:\b(?:not|never|without|except|nahi|nahin|mat)\b|नहीं|बिना)/iu.test(normalized)) return fallback;
    const q=tokens(question);
    if(q.size===1){
      const definitions={mulch:"Mulching kya hoti hai?",npk:"NPK ka matlab kya hai?"};
      const definition=definitions[[...q][0]];
      const row=definition&&rows.find(r=>r.question===definition);
      return row?result(row):fallback;
    }
    if(q.size<2) return fallback;
    const qc=new Set(intersection(q,crops));
    const qi=new Set(intersection(q,intents));
    const qm=new Set(intersection(q,modifiers));
    // Do not substitute a different crop, intent, or quantity/timing question.
    function score(candidate) {
      const t=tokens(candidate);
      const tc=new Set(intersection(t,crops));
      if(tc.size!==qc.size || [...qc].some(x=>!tc.has(x))) return 0;
      const ti=new Set(intersection(t,intents));
      if(qi.size && [...qi].some(x=>!ti.has(x))) return 0;
      const tm=new Set(intersection(t,modifiers));
      if(qm.size && [...qm].some(x=>!tm.has(x))) return 0;
      const same=intersection(q,t);
      const meaningful=same.filter(x=>!modifiers.has(x)&&x!=="choose"&&x!=="reduce");
      if(meaningful.length<2 || same.length/q.size<0.75) return 0;
      return 2*same.length/(q.size+t.size);
    }
    // A weak or ambiguous match must not become farming instructions.
    const ranked=rows.map(r=>({r,s:score(r.question)})).filter(x=>x.s>=0.58).sort((a,b)=>b.s-a.s);
    if(ranked.length && (!ranked[1]||ranked[0].s-ranked[1].s>=0.055||ranked[0].s===1)) return result(ranked[0].r);
    // Adapted questions are indexed for coverage; generated completions require validation first.
    const related=adaptedQuestions.map(qn=>({qn,s:score(qn)})).filter(x=>x.s>=0.65).sort((a,b)=>b.s-a.s)[0];
    if(related) return {...fallback,kind:"review",source:"Adaption training dataset — sambandhit sawal, jawab ki jaanch baaki",matchedQuestion:related.qn};
    return fallback;
  }
  function fertilizer({acre,n,p}) {
    if([acre,n,p].some(x=>String(x).trim()==="")) return {error:"Kheth aur mitti-test ke N aur P₂O₅ target bharein."};
    const [a,N,P]=[acre,n,p].map(Number);
    if(!Number.isFinite(a)||a<=0||![N,P].every(x=>Number.isFinite(x)&&x>=0)) return {error:"Acre 0 se bada aur nutrient targets 0 ya usse zyada hone chahiye."};
    const dap=P*a/0.46, needed=N*a-dap*0.18;
    if(!Number.isFinite(dap)||!Number.isFinite(needed)) return {error:"Bahut badi value hai; input dobara check karein."};
    if(needed < -1e-8) return {error:"DAP se hi nitrogen target se zyada ho raha hai. Alag phosphorus source ke liye KVK se salah lein."};
    const urea=Math.max(0,needed/0.46);
    if(!Number.isFinite(urea)) return {error:"Bahut badi value hai; input dobara check karein."};
    return {urea,dap,nTotal:N*a,pTotal:P*a};
  }
  return {lookup,tokens,normalize,fertilizer};
});
