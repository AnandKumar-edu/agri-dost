# 🌾 Agri Dost — offline-first farmer companion

[Live demo](https://anandkumar-edu.github.io/agri-dost/) · [Hackathon pitch and demo script](docs/HACKATHON.md) · [Model readiness](docs/adaption-integration.md)

## V4.0 hackathon edition
- Reliability patch: localized validation tests, improved chemical guard and crop matching, complete Android diary file export, English/Hindi native speech selection, and refreshed offline cache.
- Hindi-first / English interface, reviewed language variants for key demo answers, clear provenance and explicit abstention. Other answers remain in Hindi/Hinglish.
- Installable browser PWA with a versioned offline app-shell cache; Android bundles local assets.
- Private field diary, answer saving, export, history clearing, soil-test calculator, crop calendar, voice and share where supported. No account or telemetry.
- 92 local Q&A; sixteen source-attributed entries including two drip variants. 300 separate training questions and 240 generated-only completions gated from direct advice.
- 30 curated behavior cases plus regression, browser and Android tests. These are not independent accuracy or impact measurements.
- Optional Adaption API integration remains server-side and unverified against the actual trained model.


Ek simple web app jo kisan ke sawal ka jawab **simple Hindi/Hinglish** me deta hai —
gehu, dhan, makka, mitti, sinchai, khad, kharpatwar aur keede-bimari par.

Built for **Build with Adaption** (GDG On Campus IIMT, Meerut × Adaption × Google
Student Ambassador India). Deadline: 31 Dec 2026, 11:59 PM IST.

## Problem

Zyadatar AI tools English me jawab dete hain aur Indian kheti ke chhote, practical
sawalon ("gehu ko pehla pani kab dein?") par ya to bahut lamba ya galat salah dete
hain. Kisan ko chahiye: apni bhasha me, chhota, seedha jawab.

## Solution

1. **Dataset** — `dataset/agri_qa.jsonl` me 80 haath se likhe Hindi/Hinglish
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
par **AutoScientist** se agriculture-specific model fine-tune complete ho
gaya hai (Gain 92.3%, adapted vs base win rate 92:8 — detail neeche).
*Status: uploaded to Adaption Adaptive Data and expanded (60 → 300 rows,
verified 30 Dec 2026).* 

### 2. Adaption API (optional server-side integration)

The browser now calls only our own optional backend. `server/api.mjs` keeps
the Adaption key on the server and uses the OpenAI-compatible request shape
already used by this project. Set the real endpoint and model from the dashboard;
the hosted model and endpoint have not been verified in this repository.
No API key is required for the local Q&A demo.

### 3. Local fallback

The app ships all 80 authored Q&A (four now source-attributed) plus 3 independently source-checked summaries, and a searchable index of the 300 Adaptive
Data questions. Generated completions have **not** been independently validated;
they are retained for model training and review, not published as direct farmer
recommendations. Crop/intent filters, common Devanagari/English aliases and a
relevance threshold make retrieval conservative. Unsupported questions receive
a clarification message, not a guessed crop recommendation.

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

### Optional AI backend (Node 20+)

1. Set `ADAPTION_API_KEY`, `ADAPTION_API_URL` (HTTPS), `ADAPTION_MODEL`,
   `AGRI_ALLOWED_ORIGIN` (for local testing, `http://localhost:8000`), and
   optionally `AGRI_REQUESTS_PER_MINUTE`, `AGRI_REQUESTS_PER_DAY` and `PORT` in **server environment variables**.
2. Run `node server/api.mjs`. Set `window.AGRI_API_URL` in `api-config.js`
   to your backend's public endpoint, e.g. local `http://localhost:8787/api/ask`.
3. For GitHub Pages, deploy the backend independently over HTTPS and set the
   allowed origin to `https://anandkumar-edu.github.io`.

Never put actual keys in JavaScript, Git, or a directory served by a static
web server. If using an env file, keep it outside the web root and pass its
absolute path via `node --env-file=/private/path/.env server/api.mjs`.
The default public site has no live backend configured and remains local-only.
Origin checks and global per-minute and per-day in-process request limits are included as safeguards,
but are not authentication; enforce abuse controls and a provider spending
limit before exposing a credentialed endpoint publicly.

### Regression tests

```bash
node --test tests/*.test.cjs
node scripts/generate-dataset.mjs # regenerate data.js after dataset updates
```

## Original demo steps (historical; use [V4 demo](docs/HACKATHON.md) for submission)

1. Page kholo — "Agri Dost — Hindi me kheti salah" dikhao.
2. Example chip dabao: *"Gehu ko pehla pani kab dein?"* → turant Hindi jawab.
3. Apna sawal type karo: *"Dhan me urea kab dein?"* → jawab + source line.
4. English me poochho: *"When to irrigate wheat?"* → synonym matching se jawab.
5. Dataset file `dataset/agri_qa.jsonl` aur `app.js` me Adaption integration
   code dikhao; optional backend deployment aur model configuration explain karo.

## Project structure

```
agri-dost/
├── index.html, style.css, animations.js
├── app.js, features.js       # UI and safe async request flow
├── qa-engine.js              # multilingual retrieval and nutrient math
├── data.js                   # generated local answers + Adapted question index
├── api-config.js              # public backend URL only (no credentials)
├── server/api.mjs             # optional server-side AI proxy
├── scripts/generate-dataset.mjs
├── tests/                    # automated regression tests
└── dataset/                  # original and Adapted training data
```

## Disclaimer

Ye salah samanya jaankari ke liye hai. Dawa/khad ki sahi matra ke liye hamesha
product label padhein aur apne area ke krishi adhikari / KVK se confirm karein.

## V3.1 Android and review update (historical)
- Android WebView app bundles the local web assets and uses native system speech input,
  TTS and sharing. The GitHub Actions Android workflow builds and verifies a
  debug APK and runs automated emulator smoke tests.
- A 300-row structural audit and three source-checked summaries are documented
  in [dataset review](docs/dataset-review.md). Raw generated completions are
  still withheld.
- [Model integration checklist](docs/adaption-integration.md) covers the
  actual model/endpoint and server-only credentials without assuming training
  is complete.
- [Android build instructions](android/README.md).

## v3 reliability update
- Loading animation no longer replaces the answer; one active request at a time.
- Common Devanagari, English and Hinglish questions map to the same local records.
- Fertilizer calculator takes explicit soil-test N and P₂O₅ targets, balances DAP nitrogen, and rejects invalid land sizes.
- History and WhatsApp sharing use the question associated with the returned answer.
- Optional AI backend keeps keys out of the browser; no hosted API was verified at that stage.

## v2 features (30 Dec 2026, historical)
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

## AutoScientist training completed (30 Dec 2026, 9:41 PM IST check)
- Training **finished successfully** on dataset "Agri Dost Hindi Q&A
  (augmented)" (49,079 rows). Dashboard shows "Success" badge with
  **AutoScientist Gain 92.3%**.
- Trained model: `adaption_llama_3_3_70b_instru_agri_dost_hindi_q_a_cf5e0d86`
  (Llama 3.3 70B Instruct, LoRA fine-tune on the augmented Hindi Q&A data).
- Evaluation (Measure tab): **Adapted Model win rate 92 vs Base Model 8**.
  Training curve to step 2,828; final train loss ~0.317, validation
  loss ~0.889.
- Credit balance after training: **6 credits** remaining (Free plan).
  No payment was made; no API key is committed to this repo.
- Deploy: Adaption dashboard par direct "Deploy" button nahi hai. Model ko
  bahar use karne ke options hain — Hugging Face par publish, Kaggle par
  publish, ya trained weights download karke apne infrastructure par chalana.
  In options ke liye external account (Hugging Face/Kaggle) connect karna
  padta hai, isliye model abhi Adaption dashboard par hi hai; web app
  offline dataset fallback + Adaption API integration ke saath live hai:
  https://anandkumar-edu.github.io/agri-dost/

## Demo video (30 Dec 2026)
- Final promo video: `demo/agri-dost-final-video.mp4` — 4 Gemini-generated
  clips (kisan, app, fertilizer calculator, sunset family) stitched together
  with Hindi female voiceover, ~40 seconds, 1280×720.
- Live app: https://anandkumar-edu.github.io/agri-dost/


### Visual guides (v4.1.0)
The question-first interface uses compressed bundled AI-generated agriculture illustrations, bilingual step navigation and an optional silent drip-irrigation picture video. The seven source-checked local answers have curated visual steps that paraphrase the existing answer, not additional agronomic prescriptions. Relevant authored answers may receive a contextual photo. Uncertain, online and safety-blocked results do not receive instructional images. All media stays offline, and reduced-motion settings are respected.


### Question-matched visual answers (v4.2.0)
All 83 current local Q&A rows now have curated picture associations (39 generated, context-labeled illustrations). Seven source-checked rows show the reviewed picture process and one of six dedicated 15-second silent videos with bilingual captions synchronized to five-second picture segments. The other authored rows display their existing text verbatim in context-labeled picture cards, with a play/pause sequence for multi-part answers. No additional diagnosis, quantities or agronomic claims are generated; unknown, safety-blocked, training-only and online results do not receive a misleading visual procedure. Media is stored in the app for offline use; video can be opened on demand, and MP4/WebM byte-range access is limited to the six bundled videos. Voice-answer behavior remains unchanged.

### Farmer-first navigation and private farm dashboard (v4.3.0)

Four primary screens (Home, Ask, Diary, Profile), one-tap microphone or typing,
picture-based shortcuts, and an optional larger-text setting. The existing
Hindi/English, visual answer, voice response, calculator and offline notebook
remain available. The farm profile accepts user-entered crop, sowing date,
area, village/district and irrigation method; days since sowing is arithmetic,
not an inferred crop stage. Saved questions reopen their canonical local
answers. Farmer-created dated tasks show pending/due counts in-app (no OS
notifications). Profiles, tasks and bookmarks stay in browser/WebView storage;
there is no account, cloud sync or automatic location/weather access.

### Crop photo check and sourced symptom guidance (v5.0.0)

Home and Ask link to an offline crop photo check. Capture a photo with the
Android system camera or choose JPEG, PNG or WebP from the system gallery
(max 12 MiB, 40 megapixels); browsers use standard file inputs. Android keeps
only a bounded private preview in memory and deletes temporary camera capture
files after processing or cancellation. The WebView remains offline with file
and content access disabled; no photo upload, model call or photo persistence.
The app measures whole-preview RGB color groups and exposure/contrast, not
leaf area, disease probability, pest identity or plant health. A photo is
optional for the separate crop/symptom selector: eight source-checked
crop/symptom combinations and a general field-observation fallback.
The new nine bilingual source-checked Q&A rows include exact Hindi/English
aliases, original answer captions over context illustrations, and references
to IRRI, FAO and University of Minnesota Extension. They do not give
pesticide rates or claim diagnosis; local KVK confirmation is recommended.
Previous six illustrated learning videos and visual/voice answers are retained.
A validated trained image classifier, disease confidence and automatic
treatment suggestions are not part of this release. Users can explicitly draft
a text-only observation for the field diary.
