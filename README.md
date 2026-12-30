# 🌾 Agri Dost — Hindi me kheti salah

Ek simple web app jo kisan ke sawal ka jawab **simple Hindi/Hinglish** me deta hai —
gehu, dhan, makka, mitti, sinchai, khad, kharpatwar aur keede-bimari par.

Built for **Build with Adaption** (GDG On Campus IIMT, Meerut × Adaption × Google
Student Ambassador India). Deadline: 31 Dec 2026, 11:59 PM IST.

## Problem

Zyadatar AI tools English me jawab dete hain aur Indian kheti ke chhote, practical
sawalon ("gehu ko pehla pani kab dein?") par ya to bahut lamba ya galat salah dete
hain. Kisan ko chahiye: apni bhasha me, chhota, seedha jawab.

## Solution

1. **Dataset** — `dataset/agri_qa.jsonl` me 60 haath se likhe Hindi/Hinglish
   sawal-jawab (wheat, rice, maize, soil, irrigation, fertilizer, weed, pest),
   har line `{"question": ..., "answer": ...}` format me.
2. **Web app** — bina build step ke static page (`index.html` + `app.js` +
   `style.css`). Sawal likho, jawab turant mile. Mobile-friendly, Hindi-first UI.

## Adaption ka use — implementation breakdown

### 1. Adaptive Data (dataset)
Dataset ko **Adaption Adaptive Data** me "Agri Dost Hindi Q&A" naam se upload
kiya gaya aur wahan expand kiya gaya: 60 rows se **300 rows** (240 naye similar
rows generated), Quality/Gain **+44.0%**, grade C → B, quality score 5.0 → 7.2.
Adapted dataset download karke `dataset/agri_qa_adapted_300.jsonl` me rakha hai
(original `dataset/agri_qa.jsonl` alag, bina overwrite kiye). Isi adapted data
par **AutoScientist** se agriculture-specific model fine-tune chal raha hai.
*Status: uploaded to Adaption Adaptive Data and expanded (60 → 300 rows,
verified 30 Dec 2026).* 

### 2. Adaption API (app integration)
`app.js` me `adaptionAnswer()` function hai jo, jab `config.js` me
`window.ADAPTION_API_KEY` aur `window.ADAPTION_API_URL` set hon, sawal ko
**Adaption API** ko bhejta hai (OpenAI-compatible chat completions request,
Bearer auth). Request ke saath:
- Hindi-first system prompt ("simple Hindi/Hinglish, chhota practical jawab,
  dawa ki exact matra mat batao"),
- local dataset se sabse milta-julta jawab **context/grounding** ke roop me.

*Status: API integration ready, pending API key from the Adaption dashboard
(credits activation ke baad). Key kabhi repo me commit nahi hoti —
`config.js` aur `.env` dono `.gitignore` me hain.*

### 3. Offline fallback (demo safety)
Key na ho ya API fail ho jaye, to app embedded dataset par **keyword matching**
(synonyms ke saath: gehu=wheat, dhan=rice, makka=maize) se jawab deta hai.
Isse demo bina internet/key ke bhi hamesha chalta hai.

### Adaption kyun chuna?
Adaption ka kaam hi hai chhote domain dataset ko usable custom model/API me
badalna. Hindi kheti Q&A jaisa data general models ke paas kam hota hai —
Adaptive Data + AutoScientist/API is gap ko bharne ka sabse tez tareeka hai,
bina khud training infrastructure banaye.

## Setup

```bash
# 1) Repo clone karo, phir sirf static server chalao:
cd agri-dost
python3 -m http.server 8000
# Browser me kholo: http://localhost:8000
```

Adaption API jodne ke liye (optional, offline mode bina iske bhi chalta hai):

```bash
cp config.example.js config.js   # config.js gitignored hai
# config.js me apni Adaption API key + endpoint + model bharo
cp .env.example .env             # server-side use ke liye wahi values
```

> ⚠️ API key kabhi GitHub par push mat karo. `.env` aur `config.js` dono
> `.gitignore` me hain — sirf `.env.example` / `config.example.js` commit hote hain.

## Demo steps (1–3 minute video ke liye)

1. Page kholo — "Agri Dost — Hindi me kheti salah" dikhao.
2. Example chip dabao: *"Gehu ko pehla pani kab dein?"* → turant Hindi jawab.
3. Apna sawal type karo: *"Dhan me urea kab dein?"* → jawab + source line.
4. English me poochho: *"When to irrigate wheat?"* → synonym matching se jawab.
5. Dataset file `dataset/agri_qa.jsonl` aur `app.js` me Adaption integration
   code dikhao; batao ki key lagte hi jawab Adaption API se aayega.

## Project structure

```
agri-dost/
├── index.html            # Hindi-first UI
├── app.js                # Adaption API call + offline keyword fallback
├── style.css             # mobile-friendly styling
├── config.example.js     # API key config template (copy -> config.js)
├── .env.example          # env template
├── .gitignore            # .env aur config.js ignore
└── dataset/
    ├── agri_qa.jsonl              # original Hindi/Hinglish Q&A
    └── agri_qa_adapted_300.jsonl  # Adaption Adaptive Data se expanded, 300 rows
```

## Disclaimer

Ye salah samanya jaankari ke liye hai. Dawa/khad ki sahi matra ke liye hamesha
product label padhein aur apne area ke krishi adhikari / KVK se confirm karein.

## v2 features (30 Dec 2026)
- Voice input in Hindi (Web Speech API) and speak-answer (Hindi TTS)
- Fertilizer calculator (urea/DAP estimate by acre + crop)
- Crop calendar for 8 crops, question history, dark mode, WhatsApp share
- Dataset expanded locally to 80 Q&A (added vegetables, livestock, weather, PM-KISAN, crop insurance, pulses, sugarcane, cotton)
- Adaption Adaptive Data: 60-row dataset uploaded as "Agri Dost Hindi Q&A", expansion launched (credits used from 1,500 balance)

## Adaption maximum-credit scale-up (30 Dec 2026)
- Adaptive Data expansion finished: 60 -> 300 rows, Gain 44.0% (grade C -> B, quality 5.0 -> 7.2); adapted dataset downloaded to `dataset/agri_qa_adapted_300.jsonl`
- Invent Data Job A "agri_dost_hindi_qa": 5,000 Hindi Devanagari instruction rows (500 credits)
- Invent Data Job B "agri_dost_hindi_instructions": 5,000 complementary rows — livestock, schemes (PM-KISAN/PMFBY/KCC), mandi/e-NAM, climate, machinery, organic (500 credits)
- AutoScientist training launched on adapted dataset: Llama 3.3 70B Instruct, LoRA, 7 epochs, +49,000 augmentation datapoints (490 credits; training cost covered by free voucher)
- Total credits used: 1,494 of 1,500 (6 remaining). No card/payment.
- Invent Data jobs **completed** (checked 30 Dec 2026, ~12:00 PM IST):
  `agri_dost_hindi_qa` — 5,000 rows, quality score 8.2, grade B;
  `agri_dost_hindi_instructions` — 5,000 rows, quality score 8.3, grade B.
  Both downloaded as JSONL and verified locally (5,000 valid rows each,
  `enhanced_prompt` / `enhanced_completion` fields) under
  `dataset/agri_dost_hindi_qa.jsonl` and
  `dataset/agri_dost_hindi_instructions.jsonl`. The full files are ~44 MB and
  ~46 MB, so they are kept locally / on the Adaption dashboard rather than
  committed to this repo.
- AutoScientist training (Llama 3.3 70B) was **still running** at the
  12:05 PM IST check on 30 Dec 2026; no deploy option was visible yet.
  Credit balance: 6 credits remaining, no payment made.
- Pending: training completion, then evaluate/deploy model and add endpoint.

## Demo video (30 Dec 2026)
- Final promo video: `demo/agri-dost-final-video.mp4` — 4 Gemini-generated
  clips (kisan, app, fertilizer calculator, sunset family) stitched together
  with Hindi female voiceover, ~40 seconds, 1280×720.
- Live app: https://anandkumar-edu.github.io/agri-dost/
