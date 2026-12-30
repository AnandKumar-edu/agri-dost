// Agri Dost — Hindi me kheti salah
// ---------------------------------------------------------------
// How Adaption is used in this project:
// 1) Adaptive Data: dataset/agri_qa.jsonl (60 Hindi/Hinglish farming Q&A)
//    is prepared in instruction format to upload into Adaption Adaptive
//    Data, where it can be cleaned/expanded into a training dataset and
//    used with AutoScientist to fine-tune a small agriculture model.
// 2) Adaption API: when window.ADAPTION_API_KEY + window.ADAPTION_API_URL
//    are set in config.js (see config.example.js), the app sends the
//    farmer's question to the Adaption API (OpenAI-compatible chat
//    completions request) with a Hindi-first system prompt, grounded with
//    the closest local Q&A as context.
// 3) Offline fallback: with no key, keyword matching over the embedded
//    dataset answers instantly — so the demo always works.
// Why Adaption: it turns a small, domain dataset (Hindi farming Q&A that
// general models answer poorly) into a usable custom model/API quickly,
// which is exactly what a small farmer-facing tool needs.
// ---------------------------------------------------------------

const DATASET = [{"question": "Gehu ki buwai ka sahi samay kya hai?", "answer": "North India me gehu ki buwai aam taur par November ke dusre hafte se December ke pehle hafte tak achhi hoti hai. Bahut der karne se paidawar kam hoti hai."}, {"question": "Gehu me beej kitna lagega ek acre me?", "answer": "Samanya buwai me lagbhag 40 kg beej per acre lagta hai. Der se buwai ho to thoda zyada beej lag sakta hai."}, {"question": "Gehu ko pehla pani kab dena chahiye?", "answer": "Pehla pani buwai ke lagbhag 20-25 din baad, crown root initiation stage par dena sabse zaroori hai."}, {"question": "Gehu me urea kab dalein?", "answer": "Urea ko ek saath na dekar 2-3 hisson me dein — pehle pani ke saath aur baad ki stages par. Mitti test ke hisaab se matra rakhein."}, {"question": "Gehu ke patte peele kyun ho rahe hain?", "answer": "Peele patte nitrogen ki kami, zyada pani ya bimari se ho sakte hain. Pehle kheth me pani khada hai ya nahi dekhein, phir khad aur bimari check karein."}, {"question": "Gehu me kharpatwar kab nikalein?", "answer": "Kharpatwar shuru ke 30-35 din me nikalna sabse faydemand hai, kyunki is samay fasal se competition sabse zyada hota hai."}, {"question": "Gehu ki katai kab karein?", "answer": "Jab daana sakht ho jaye aur poudha sunahra ho jaye, tab katai karein. Zyada der karne se daana gir sakta hai."}, {"question": "Gehu ke liye mitti kaisi achhi hai?", "answer": "Gehu ke liye achhi nikasi wali domat mitti best hai. Pani khada rehne wali mitti me jad kharab ho sakti hai."}, {"question": "Dhan ki ropai ka sahi samay kya hai?", "answer": "Kharif dhan ki ropai aam taur par June ke aakhir se July tak hoti hai, jab barish ka pani milna shuru ho jaye."}, {"question": "Dhan ki nursery kitne din ki honi chahiye?", "answer": "Aam taur par 21-25 din ki nursery ropai ke liye achhi hoti hai. Bahut purani nursery se tillering kam hoti hai."}, {"question": "Dhan me pani kitna rakhein?", "answer": "Dhan me halka pani, lagbhag 2-5 cm, banaye rakhein. Har samay gehra pani bharna zaroori nahi hai."}, {"question": "Dhan me zinc ki kami kaise pehchanein?", "answer": "Zinc ki kami me patto par bhoore dhabbe aur badhwar rukna dikh sakta hai. Confirm karne ke liye mitti test best hai."}, {"question": "Dhan me urea kab dein?", "answer": "Urea ko ropai ke baad tillering aur panicle stage par hisson me dein. Ek saath zyada urea dene se fasal gir sakti hai."}, {"question": "Dhan me kharpatwar kaise rokein?", "answer": "Ropai ke shuru ke 40 din kheth saaf rakhein. Haath se nirai ya label ke hisaab se sahi dawa use karein."}, {"question": "Dhan ki katai kab karein?", "answer": "Jab 80-85% daane sunahre aur sakht ho jayein, tab katai karein. Katai se pehle kheth ka pani nikal dein."}, {"question": "Dhan me blast bimari kya hai?", "answer": "Blast me patto par aankh jaise dhabbe bante hain aur gardan sad sakti hai. Saaf beej, sahi doori aur santulit khad se risk kam hota hai."}, {"question": "Makka ki buwai kab karein?", "answer": "Kharif makka June-July me aur rabi makka October-November me boya jata hai, area ke mausam ke hisaab se."}, {"question": "Makka me line se line ki doori kitni rakhein?", "answer": "Aam taur par line se line 60 cm aur poudhe se poudha 20-25 cm doori rakhi jati hai."}, {"question": "Makka ko pani kab sabse zyada chahiye?", "answer": "Phool aane aur daana bharne ke samay pani ki kami paidawar bahut kam kar deti hai, is stage par nami banaye rakhein."}, {"question": "Makka ke patte baingani kyun hote hain?", "answer": "Thand ya phosphorus ki kami se patte baingani ho sakte hain. Mitti test karke khad ka faisla lein."}, {"question": "Makka me mitti chadhana kyun zaroori hai?", "answer": "Mitti chadhane se poudha girta kam hai aur jadein mazboot hoti hain. Ye kaam ghutne tak ki unchai par karein."}, {"question": "Makka me fall armyworm kaise pehchanein?", "answer": "Patto me chhed, kata hua hissa aur poudhe ke beech me keeda ya uski gandagi dikhe to fall armyworm ho sakta hai. Shuru me hi check karein."}, {"question": "Makka ki katai kab karein?", "answer": "Jab bhutta ke daane sakht ho jayein aur chilka sookhne lage, tab katai karein."}, {"question": "Makka ke liye khad kaise dein?", "answer": "Buwai par basal khad dein aur urea ko ghutne ki stage aur phool se pehle hisson me dein. Matra mitti test se rakhein."}, {"question": "Mitti test kyun karwana chahiye?", "answer": "Mitti test se pata chalta hai ki kheth me kaun si khad kitni chahiye. Isse paisa bachta hai aur fasal bhi achhi hoti hai."}, {"question": "Mitti ka sample kaise lein?", "answer": "Kheth ke 8-10 jagah se upar ki 15 cm mitti lekar mix karein, phir usme se lagbhag 500 gram lab bhejein."}, {"question": "Mitti ka pH kya hota hai?", "answer": "pH batata hai mitti tezabi hai ya kshariya. Zyadatar fasalon ke liye pH 6 se 7.5 ke beech achha hota hai."}, {"question": "Tezabi mitti kaise sudharein?", "answer": "Tezabi mitti me choona (lime) dala jata hai, lekin matra mitti test ki report se hi tay karein."}, {"question": "Kshariya mitti kaise sudharein?", "answer": "Kshariya mitti me gypsum aur hari khad fayda karti hai. Matra ke liye mitti test zaroor karwayein."}, {"question": "Jeevansh (organic carbon) kaise badhayein?", "answer": "Gobar khad, compost, hari khad aur fasal ke avashesh kheth me milane se organic carbon badhta hai."}, {"question": "Domat mitti fasal ke liye kyun achhi hai?", "answer": "Domat mitti me pani aur hawa dono ka santulan achha hota hai, isliye jadein aasani se badhti hain."}, {"question": "Mitti me namak zyada ho to kya karein?", "answer": "Achhi nikasi, saaf pani se dhulai aur gypsum (test ke hisaab se) se namak kam ho sakta hai."}, {"question": "Drip irrigation ka fayda kya hai?", "answer": "Drip se pani seedha jad ke paas jata hai, isliye pani bachta hai aur kharpatwar bhi kam hota hai."}, {"question": "Sprinkler kab use karna chahiye?", "answer": "Sprinkler gehu, chana, moongphali jaisi fasalon me achha hai, khaaskar jahan pani kam ho."}, {"question": "Fasal ko pani subah dein ya shaam?", "answer": "Subah ya shaam pani dena best hai. Dopahar ki tez dhoop me pani zyada ud jata hai."}, {"question": "Zyada pani dene se kya nuksan hai?", "answer": "Zyada pani se jadein sadti hain, khad beh jati hai aur bimari badhti hai."}, {"question": "Pani ki kami me kya karein?", "answer": "Mulching karein, drip use karein aur fasal ki nazuk stage par pani pehle dein."}, {"question": "Kheth me pani khada ho to kya karein?", "answer": "Turant nikasi ka rasta banayein. Pani khada rehne se jad ko hawa nahi milti."}, {"question": "Mulching kya hoti hai?", "answer": "Mitti ke upar parali ya plastic ki parat bichhana mulching hai. Isse nami banti hai aur kharpatwar kam hota hai."}, {"question": "Barish ka pani kaise bachayein?", "answer": "Kheth ke kinare medh bandhein aur chhota talab ya recharge pit banayein, taaki pani kheth me hi ruke."}, {"question": "NPK ka matlab kya hai?", "answer": "NPK matlab Nitrogen, Phosphorus aur Potash — ye teen fasal ke mukhya poshak tatva hain."}, {"question": "Urea me nitrogen kitna hota hai?", "answer": "Urea me lagbhag 46% nitrogen hota hai."}, {"question": "DAP kab dalna chahiye?", "answer": "DAP aam taur par buwai ke samay basal khad ke roop me dala jata hai, kyunki phosphorus dheere milta hai."}, {"question": "Potash ka kaam kya hai?", "answer": "Potash poudhe ko mazboot banata hai, bimari se ladne me madad karta hai aur daane ki quality sudharta hai."}, {"question": "Gobar khad kab dalein?", "answer": "Sadi hui gobar khad buwai se 2-3 hafte pehle kheth me milayein."}, {"question": "Khad zyada dalne se kya hota hai?", "answer": "Zyada khad se paisa barbaad hota hai, fasal gir sakti hai aur mitti-pani kharab hota hai."}, {"question": "Neem coated urea ka fayda kya hai?", "answer": "Neem coating se nitrogen dheere milta hai, isliye khad ka nuksan kam hota hai."}, {"question": "Hari khad kya hoti hai?", "answer": "Dhaincha ya moong jaisi fasal uga kar mitti me mila dena hari khad hai. Isse nitrogen aur jeevansh badhta hai."}, {"question": "Kharpatwar fasal ko nuksan kyun karta hai?", "answer": "Kharpatwar pani, khad aur roshni ke liye fasal se competition karta hai, isliye paidawar kam hoti hai."}, {"question": "Nirai kab karni chahiye?", "answer": "Fasal ke shuru ke 30-40 din me nirai sabse zyada fayda deti hai."}, {"question": "Weedicide use karte samay kya dhyan dein?", "answer": "Hamesha label padhein, sahi matra aur sahi samay par spray karein, aur hawa tez ho to spray na karein."}, {"question": "Gehu me gulli danda kaise rokein?", "answer": "Saaf beej use karein, fasal chakra badlein aur shuru me haath se ukhad dein. Dawa label ke hisaab se hi lein."}, {"question": "Fasal chakra (crop rotation) kya hai?", "answer": "Har season alag fasal lagana crop rotation hai. Isse kharpatwar, keede aur bimari kam hoti hai."}, {"question": "Kharpatwar ke beej kheth me kaise aate hain?", "answer": "Gande beej, kachhi gobar khad, pani aur hawa se kharpatwar ke beej kheth me aate hain."}, {"question": "Keeda lage to sabse pehle kya karein?", "answer": "Pehle keede ko pehchanein aur nuksan dekhein. Bina pehchan dawa spray karna paisa barbaad karta hai."}, {"question": "Neem ka spray kab kaam karta hai?", "answer": "Neem ka tel shuru ke chhote keedo par asar karta hai. Shaam ko spray karna behtar hota hai."}, {"question": "Dawa spray karte samay suraksha kaise rakhein?", "answer": "Mask, dastane aur poore kapde pehnein. Spray ke baad haath-muh dhoyein aur dawa bachcho se door rakhein."}, {"question": "Mitra keede kya hote hain?", "answer": "Ladybird beetle jaise keede nuksan wale keedo ko khate hain, isliye inhe bachana chahiye."}, {"question": "Bimari wala poudha kya karein?", "answer": "Bimari wala hissa kaat kar kheth se bahar nasht karein, taaki bimari na faile."}, {"question": "Beej upchar (seed treatment) kyun karein?", "answer": "Beej upchar se shuru ki bimari aur keedo se fasal bachi rehti hai aur ankur achha hota hai."}];

const STOP = new Set(["kya","hai","hain","kab","kaise","kyun","me","mein","ko","ka","ki","ke","se","par","aur","ya","to","bhi","karo","karein","dein","dena","chahiye","the","is","in","of","to","how","when","what","why","should","i","a","an"]);
const SYNONYMS = { gehu:["wheat","gehun"], wheat:["gehu"], dhan:["rice","paddy"], rice:["dhan"], makka:["maize","corn"], maize:["makka"], pani:["irrigation","water","sinchai"], khad:["fertilizer","urea","dap"], mitti:["soil"], keeda:["pest","insect"], kharpatwar:["weed"], irrigate:["pani"], irrigation:["pani"], water:["pani"], fertilizer:["khad"], soil:["mitti"], weed:["kharpatwar"], pest:["keeda"] };

function tokens(text){
  return text.toLowerCase().replace(/[^a-z0-9\u0900-\u097F\s]/g," ").split(/\s+/).filter(w=>w && !STOP.has(w));
}

function localAnswer(question){
  const qTokens = tokens(question);
  const expanded = new Set(qTokens);
  qTokens.forEach(t => (SYNONYMS[t]||[]).forEach(s=>expanded.add(s)));
  let best=null, bestScore=0;
  for(const item of DATASET){
    const qSet = new Set(tokens(item.question));
    const aSet = new Set(tokens(item.answer));
    let score=0;
    expanded.forEach(t=>{ if(qSet.has(t)) score+=3; else if(aSet.has(t)) score+=1; });
    if(score>bestScore){ bestScore=score; best=item; }
  }
  if(!best || bestScore===0){
    return { answer:"Maaf karo, is sawal ka jawab abhi mere dataset me nahi hai. Gehu, dhan, makka, mitti, pani, khad, kharpatwar ya keede par sawal poochho — jaise: 'Gehu ko pehla pani kab dein?'", source:"Offline dataset (koi match nahi mila)" };
  }
  return { answer:best.answer, source:"Offline dataset — milta-julta sawal: " + best.question };
}

// --- Adaption API integration -----------------------------------
// Requires config.js with window.ADAPTION_API_KEY and
// window.ADAPTION_API_URL (from the Adaption dashboard). The request
// follows the OpenAI-compatible chat completions shape; adjust the
// URL/model to what your Adaption workspace shows.
async function adaptionAnswer(question){
  const key = window.ADAPTION_API_KEY;
  const url = window.ADAPTION_API_URL;
  if(!key || !url) return null; // not configured -> offline fallback
  const context = localAnswer(question).answer;
  const res = await fetch(url, {
    method:"POST",
    headers:{ "Content-Type":"application/json", "Authorization":"Bearer " + key },
    body: JSON.stringify({
      model: window.ADAPTION_MODEL || "adaption-model",
      messages:[
        { role:"system", content:"Tum Agri Dost ho, ek Hindi kheti salahkar. Jawab simple Hindi/Hinglish me, chhota aur practical do. Dawa ki exact matra mat batao; label padhne ko kaho." },
        { role:"user", content:"Sandarbh: " + context + "\n\nSawal: " + question }
      ],
      temperature:0.3
    })
  });
  if(!res.ok) throw new Error("Adaption API error " + res.status);
  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content;
  if(!text) throw new Error("Adaption API: empty response");
  return { answer:text.trim(), source:"Adaption API (dataset-grounded)" };
}

async function ask(){
  const input = document.getElementById("question");
  const btn = document.getElementById("askBtn");
  const box = document.getElementById("answerBox");
  const q = input.value.trim();
  if(!q){ input.focus(); return; }
  btn.disabled = true; btn.textContent = "Soch raha hu...";
  let result;
  try{
    result = await adaptionAnswer(q);       // 1) try Adaption API
    if(!result) result = localAnswer(q);    // 2) offline fallback
  }catch(e){
    console.warn(e);
    result = localAnswer(q);                // API fail -> still answer
    result.source += " (Adaption API nahi chala, offline jawab)";
  }
  document.getElementById("answerText").textContent = result.answer;
  document.getElementById("sourceText").textContent = result.source;
  box.hidden = false;
  btn.disabled = false; btn.textContent = "Salah lo";
}

document.getElementById("askBtn").addEventListener("click", ask);
document.getElementById("question").addEventListener("keydown", e=>{
  if(e.key==="Enter" && !e.shiftKey){ e.preventDefault(); ask(); }
});
document.querySelectorAll(".chip").forEach(chip=>{
  chip.addEventListener("click", ()=>{
    document.getElementById("question").value = chip.textContent.trim();
    ask();
  });
});
