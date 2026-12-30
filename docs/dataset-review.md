# Dataset validation and release gate — 30 Dec 2026

Source: `dataset/agri_qa_adapted_300.jsonl`. Run
`node scripts/audit-dataset.mjs dataset-audit.json` for a reproducible,
row-by-row structural/risk screening report. In this audit:

| Check | Result |
|---|---:|
| Records parsed and structurally valid | 300/300 |
| Invalid rows | 0 |
| Duplicate normalized questions | 0 |
| Original answer present | 60 |
| Generated-only answer | 240 |
| Possible dosage/quantity language | 58 |
| Chemical/pesticide-related terms | 135 |
| Nutrient/amendment-related terms | 202 |
| Policy/financial terms | 49 |
| Health/toxicity-related terms | 26 |

Flags are overlapping, approximate keyword signals, not proven errors or
guarantees of safety. Every raw completion remains pending domain review.
The 10,000 additional generated rows mentioned in the project history are
not in the GitHub repository, so they have not been audited.

## Independent sample check

Three narrow claims were compared with published technical/extension material.
The reviewed summaries in `dataset/reviewed_qa.jsonl` are new, concise,
attributed educational answers — not blanket approval of the generated text.

| Adapted row | Claim checked | Finding and action |
|---|---|---|
| 6 — Drip irrigation | Root-zone application can reduce water loss | Supported by [FAO, Pressurized Irrigation Techniques, ch. 14](https://www.fao.org/4/a1336e/a1336e.pdf). Removed universal savings percentages and prescriptive timing. |
| 59 — Tomato blossom-end rot | Poor calcium delivery to developing fruit and inconsistent moisture are associated with the disorder | Supported by [University of Minnesota Extension, Tomato disorders](https://extension.umn.edu/garden-and-home/yard-and-garden/yard-and-garden-problems/tomato-disorders). Removed unconditional lime/gypsum advice: soil calcium need not be deficient. |
| 81 — Cover crop erosion | Maintaining ground cover can reduce erosion and improve infiltration | Supported by [USDA NRCS, Cover Crops for Soil Health](https://www.nrcs.usda.gov/conservation-basics/soil/soil-health/cover-crops-for-soil-health). Removed universal guarantees; recommended locally appropriate crop selection. |

Release rule: do not serve the remaining raw synthetic completions. Any
field-specific chemical, nutrient, scheme, disease, or financial claim requires
current official guidance and local expert review. These three general summaries
are source-checked, not a certification by a KVK or agronomist. Source-checking
does not establish suitability for a specific location, crop variety or soil.

## V4.0 review update
Four additional existing entries now cite primary sources: wheat CRI irrigation
([ICAR advisory](https://icar.gov.in/sites/default/files/2022-06/CWR-18-02-2020.pdf)),
rice split nitrogen ([ICAR compendium](https://icar.gov.in/sites/default/files/2023-02/Selected-Agricultural-Technologies-A%20Compendium.pdf)),
soil testing ([Soil Health Card FAQ](https://soilhealth.dac.gov.in/files/FAQ_Final_English.pdf)),
and drip irrigation (same FAO source as the earlier reviewed drip summary).
This gives seven attributed entries across the 83 local rows; other answers
remain authored and are not independently certified. Generic amendment and
veterinary dosage claims were softened, and pesticide dose/mix questions
are blocked. The generated-only release gate remains unchanged.
