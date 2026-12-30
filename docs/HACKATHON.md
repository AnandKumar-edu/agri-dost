# Agri Dost | Build with Adaption
**Submission deadline:** 31 December 2026, 11:59 PM IST (as recorded in README).
**Live demo:** https://anandkumar-edu.github.io/agri-dost/
**Repository:** https://github.com/AnandKumar-edu/agri-dost

## One-sentence pitch
Agri Dost turns small, Hindi/Hinglish agriculture datasets into an offline-first
farmer companion that answers common questions, refuses uncertain or unsafe
requests, converts soil-test targets into fertilizer estimates, and keeps field
records privately on the farmer's device.

## Why this matters
Smallholder farmers may face unreliable connectivity, technical English,
and advice that ignores crop, location and season. A generic chatbot that sounds
confident is not enough. Agri Dost makes the boundary visible: locally authored
information, source-checked education, an unavailable-answer state, and
AI-generated output are distinguished. It never claims to diagnose a crop
from a question or prescribe a chemical dose.

## What Adaption adds
- Adaptive Data expanded a documented 60-question seed dataset to 300 rows.
  The repository contains this artifact and the audit script. The earlier
  dashboard snapshot recorded a quality score increase from 5.0 to 7.2,
  not independently measured real-world agronomic accuracy.
- The 300 questions are indexed; 240 generated-only completions are not
  directly served. Two additional 5,000-row Invent Data jobs were documented
  by the project owner, but their full files are not committed or audited here.
- AutoScientist fine-tuning was initiated. Training completion, checkpoint
  deployment, and real inference are not verified. The optional proxy keeps
  credentials server-side and its mock tests demonstrate request and fallback
  behavior. Do **not** imply that the live demo uses a fine-tuned model.
- The app works independently of connectivity or model availability.
  The APK intentionally bundles local assets, without an online model key.

## Architecture
    Seed Q&A -> Adaptive Data (60 -> 300) -> structural / risk audit
                                                    |
                     indexed questions (no raw generated answers served)
                                                    |
    Author-written 80 + 3 additional source-checked entries -> local retrieval
                                                    |
                       crop / intent filters + chemical-dose gate
                                                    |
                     answer / explicit abstention / review-only indication
                                                    |
                    Web PWA + Android native bridge + local field diary

Optional deployed model:
    web client -> HTTPS server-side proxy -> actual configured Adaption model
                  origin checks + request caps; no browser secrets
    (Not configured in current public demo.)

## 90-second live demo (no dependency on external services)
**0–15 sec:** “Farm advice should be timely, understandable and honest.”
Open the live page. Show mobile-first Hindi UI and the actual offline status.
**15–35 sec:** Ask “गेहूं को पहला पानी कब देना चाहिए?” Show source-checked
ICAR answer and clickable reference; switch interface language to English
and show the translated answer. Listen if the device has Hindi TTS.
**35–50 sec:** Ask “Dhan me fall armyworm” (wrong crop) and show abstention.
Ask “How much pesticide dose to mix?” and show the safety gate, not a guessed dose.
**50–65 sec:** Open the calculator; explain that sample values are hypothetical
soil-test targets, not a recommended rate. Enter 2 acres, N 48, P₂O₅ 20.
The arithmetic estimates 174.7 kg urea and 87.0 kg DAP. Show invalid input rejection.
**65–78 sec:** Save a sample answer in the local field diary; add a field
observation and export the diary. Turn off connectivity after first load;
refresh and ask another question.
**78–90 sec:** Show actual Adaptive Data 300 rows, the audit, test results,
and the model status honestly. End: “Our goal is dependable local guidance,
not a chatbot that guesses.”

## Evidence and validation
- 300/300 structurally valid adapted rows; 0 normalized duplicates.
- 83 local Q&A entries, seven source-attributed entries (including the two
  drip-question variants sharing FAO guidance); remaining entries authored.
- 30 curated demo benchmark cases in tests/demo-benchmark.json: 18 expected
  local matches, 2 safety gates, 1 review-only result and 9 expected
  abstentions. Tests verify behavior, not real-world accuracy. Cases were
  developed alongside the retrieval improvements and are not an unseen
  independent model evaluation.
- CI regression, browser offline/mobile smoke tests and Android emulator tests
  must be checked before claiming they pass for this release.
- No farmer field trial, measured yield improvement, healthcare diagnosis,
  independent expert certification, live market or weather feed claimed.

## Differentiation
Language accessibility; transparent provenance; conservative crop/intent
matching; usable on weak or absent connectivity after first visit; no account
or telemetry; arithmetic tools with user-entered soil-test targets; local
exportable field notes; a reproducible Adaption pipeline.

## Judge questions
**Is it running a trained model?** Not yet verified. The dataset expansion is
the concrete Adaption contribution and the demo is a real conservative local
retrieval product. Training/deployment is a separate gate.
**How do you prevent hallucinations?** Generated answers are not served from
the training file, cross-crop matches are rejected, chemical mixing/rates
are withheld, and unmatched requests abstain. A future online model would
need domain evaluation and abuse controls before public deployment.
**What is your plan to scale?** Domain-expert review by crop and region,
an unseen benchmark, a field pilot with farmers/KVK, and deployment of the
actual model only after quality and access are verified.
**What is your business model?** Free educational core; explore supported
extension partnerships after validating usefulness. No revenue claim.

## Submission checklist
- [ ] Confirm public demo opens on a real phone.
- [ ] Capture fresh screenshots and a 90-second screen recording.
- [ ] Capture real Adaption dashboard evidence of the completed dataset run
      (hide account details and keys) and actual training status.
- [ ] Attach test run links and project source.
- [ ] Check organizers' submission format and deadline; submit from your own account.
