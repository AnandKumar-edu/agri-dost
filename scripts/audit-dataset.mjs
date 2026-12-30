// Structural and risk triage only; a regex flag or its absence is not factual validation.
import fs from "node:fs";
const raw=fs.readFileSync(new URL("../dataset/agri_qa_adapted_300.jsonl",import.meta.url),"utf8");
const lines=raw.trim().split(/\r?\n/);
const seen=new Set();
const rules={
  dosage:/\d+(?:\.\d+)?\s*(?:mg|ml|kg|g|gram|litre|liter|ppm|%|किलो|ग्राम|लीटर|मिली)\b/iu,
  chemical:/pesticid|insecticid|fungicid|herbicid|spray|imidacloprid|chlorpyrifos|dichlorvos|glyphosate|dawa|कीटनाशक|दवा|छिड़काव/iu,
  nutrient:/fertiliz|fertilis|urea|\bdap\b|\bnpk\b|gypsum|zinc|lime|khad|यूरिया|उर्वरक|खाद/iu,
  policy:/subsid|insurance|pm.?kisan|pmfby|loan|scheme|yojana|sarkari|योजना|बीमा|सब्सिडी/iu,
  health:/health impact|poison|toxic|vaccine|vaccination|स्वास्थ्य|टीका|विष/iu
};
const records=[],counts=Object.fromEntries(Object.keys(rules).map(k=>[k,0]));
let invalid=0,duplicates=0,authored=0,generated=0;
for(let i=0;i<lines.length;i++){
  let r;try{r=JSON.parse(lines[i]);}catch{invalid++;continue;}
  const q=r?.question,a=r?.enhanced_completion;
  if(typeof q!=="string"||!q.trim()||typeof a!=="string"||!a.trim()){invalid++;continue;}
  const norm=q.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu," ").trim();
  if(seen.has(norm))duplicates++;seen.add(norm);
  const original=typeof r.answer==="string"&&!!r.answer.trim();
  if(original)authored++;else generated++;
  const flags=Object.entries(rules).filter(([,rule])=>rule.test(q+" "+a)).map(([key])=>key);
  flags.forEach(k=>counts[k]++);
  records.push({row:i+1,question:q,origin:original?"original-answer-present":"generated",flags,status:"requires domain review"});
}
const report={rows:lines.length,valid:records.length,invalid,duplicateNormalizedQuestions:duplicates,originalAnswerPresent:authored,generatedOnly:generated,flagCounts:counts,records};
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(report,null,2)+"\n");
console.log(JSON.stringify({...report,records:undefined},null,2));
if(invalid)process.exitCode=1;
