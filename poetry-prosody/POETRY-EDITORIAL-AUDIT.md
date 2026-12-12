# Poetry Challenge Editorial and Regression Audit

Audit date: 12 December 2026  
Scope: `poetry-prosody/poetry-text-library.html` and `poetry-prosody/poetry-curated-question-banks.js`

## Verified structural results

A fresh parse of the current repository files found:

- 30 poem cards in the Poetry Text Library.
- A dedicated 50-question bank for each of the 30 displayed poems.
- 1,500 displayed poem-specific questions in total.
- Every parsed question has a non-empty prompt, a non-empty keyed answer, exactly four distinct options, the keyed answer among those options, and a non-empty explanation.
- No duplicate question prompts were found within the individual banks in the structural scan.

The bank source contains additional compatibility/legacy assignments, so the number of raw assignment statements is not the same as the number of displayed poem banks. The application uses the final value for each slug.

## Regression test added

Run from the repository root:

```sh
node tests/poetry-question-bank-audit.js
```

The test checks the 30 library cards against their slug-matched banks and validates the 50-question count, prompt, answer, four unique options, answer-key membership, explanation, and duplicate prompts.

## Scholarly review progress

The six editorial batches now cover all 30 distinct poem cards in the displayed Poetry Text Library: **1,500 of 1,500 questions**. Duplicate and compatibility keys are not counted as additional works.

- Batches 1–3: first 15 distinct poems (750 questions).
- Batch 4: four new distinct poems (Dover Beach, Ulysses, Sidney’s *Astrophil and Stella* XXXI, and Herbert’s “The Pulley”), plus a second/variant 50-question bank for “The Nymph’s Reply to the Shepherd.” The variant is not a new work.
- Batch 5: five distinct poems (Vaughan’s “The World,” Rossetti’s “Remember,” Hopkins’s “Pied Beauty,” Dutt’s “Our Casuarina Tree,” and Naidu’s “Palanquin-Bearers”).
- Batch 6: the final six poems (Naidu’s “In the Bazaars of Hyderabad,” Shakespeare’s Sonnets 18 and 116, Milton’s “On His Blindness,” Gray’s “Elegy Written in a Country Churchyard,” and Blake’s “London”).

Reports:
- `POETRY-EDITORIAL-REVIEW-BATCH-1.md`
- `POETRY-EDITORIAL-REVIEW-BATCH-2.md`
- `POETRY-EDITORIAL-REVIEW-BATCH-3.md`
- `POETRY-EDITORIAL-REVIEW-BATCH-4.md`
- `POETRY-EDITORIAL-REVIEW-BATCH-5.md`
- `POETRY-EDITORIAL-REVIEW-BATCH-6.md`

### Batch 4 — four new works plus one duplicate/variant bank

The Batch 4 report records Dover Beach, Ulysses, Sidney’s Sonnet XXXI and Herbert’s “The Pulley,” plus the alternate Nymph’s Reply bank. Corrections include the opening sound sequence and sound terminology in “Dover Beach,” Sidney’s exact quotation and sonnet form, and the glass-of-blessings wording and malformed final record in “The Pulley.” The Nymph variant is recorded separately and is not counted as another distinct poem.

### Batch 5 — poems 20–24

20. Henry Vaughan, “The World”
21. Christina Rossetti, “Remember”
22. Gerard Manley Hopkins, “Pied Beauty”
23. Toru Dutt, “Our Casuarina Tree”
24. Sarojini Naidu, “Palanquin-Bearers”

The batch report records the clarified opening vision and Matthew 6:19–20 allusion in “The World,” the complete rhyme scheme of “Remember,” the verified 55-line count (without imposing five equal eleven-line stanzas) for “Our Casuarina Tree,” and the careful reading of the tear simile in “Palanquin-Bearers.” Hopkins’s curtal-sonnet form and sprung paeonic rhythm were checked against the editorial text. The Palanquin compatibility alias is not a separate work.

### Batch 6 — poems 25–30

25. Sarojini Naidu, “In the Bazaars of Hyderabad”
26. William Shakespeare, Sonnet 18
27. William Shakespeare, Sonnet 116
28. John Milton, Sonnet XIX, “On His Blindness”
29. Thomas Gray, “Elegy Written in a Country Churchyard”
30. William Blake, “London”

Batch 6 replaced 16 repetitive quotation-identification items in each of the six banks (96 questions total) with more discriminating questions on form, diction, imagery, rhetorical structure, allusion, interpretation and bibliographical context. The report documents the source basis and scope for each bank.

### Full-corpus structural regression scan

The complete current bank script was evaluated in a JavaScript runtime and matched against all 30 poem cards in the fetched HTML. The scan checked every question for a non-empty prompt, answer and explanation; exactly four distinct non-empty options; inclusion of the keyed answer among those options; and no repeated prompt within a bank.

The first full scan identified two answer-option mismatches in previously reviewed banks:
- “Our Casuarina Tree” Q41: “Fifty-five lines” was not among the options.
- “Palanquin-Bearers” Q25: the keyed interpretation was not among the options.

Both were corrected in commit `2175b1660ec0c532feb6674f27ac5f286af0c8cb`. The subsequent full scan passed with **30 cards, 1,500 questions and zero failures**.

The repository’s Node test is `tests/poetry-question-bank-audit.js`. A GitHub Actions workflow, `.github/workflows/poetry-question-bank-audit.yml`, was added to execute that exact Node test on pushes and pull requests to `main`, and on manual dispatch. The in-session JavaScript scan reproduced the test’s structural assertions against the live fetched sources. The GitHub Actions workflow then executed the repository’s exact Node command successfully: run 48857635329 completed with conclusion `success` on commit `bdfe96ae6728f43e59df772ec6f8ed5ccb93562c`. Run details: https://github.com/SHIVAInstituteofenglish/the-reading-room/actions/runs/48857635329.

**Scholarly scope:** Completion of all six batches means all 30 banks have a documented targeted review, not that every interpretive claim is universally settled or that the collection has received external peer certification. The automated regression test verifies structure, not literary truth.

## Phase 2 — deeper scholarly quality assurance

The second, more demanding pass is now underway. **Batch 1 covers poems 1–5 and all 250 linked questions.** It checks question wording, keyed answers, distractors and explanations against the displayed poem texts and specialist/institutional references.

The first five banks yielded eight targeted question-record corrections:
- “I Wandered Lonely as a Cloud” Q21–22: identify the displayed four-stanza text as the 1815 revision, distinguishing it from the three-stanza 1807 first edition.
- “My Heart Leaps Up” Q7 and Q35: give “natural piety” a fuller account as reverent continuity of feeling linking human life and nature.
- “Ozymandias” Q25: remove the inaccurate description of “colossal Wreck” as a strict oxymoron.
- “Ozymandias” Q28: acknowledge the debated referent of “the heart that fed” rather than asserting one interpretation as fact.
- “The Tyger” Q28: correct the quoted line containing “twist” to “Could twist the sinews of thy heart”.
- “The Flea” Q20: classify “This flea is you and I” as metaphorical identification within the central conceit, not personification.

The Poetry Text Library now explicitly identifies the 1815 version of “I Wandered Lonely as a Cloud” and distinguishes the modernised “The Flea” text from the University of Virginia’s transcription of the 1633 printing.

Detailed report: `poetry-prosody/POETRY-EDITORIAL-REVIEW-BATCH-1.md`.

Relevant commits:
- Question-bank corrections and syntax repair: `f0d88a4ea3b171b651d249fcb7e121e3abc260e5`
- Text-edition notes: `9344e9868384a1944f4f22768ca965dfb4df448a`
- Expanded Batch 1 report: `3edd309e4c83d190bc1fb9bd3cba6c8cab8078d5`

The remaining 25 poems are not yet through this deeper Phase 2 pass. The corrected bank passed GitHub Actions run 48925266229 (30 cards, 30 banks, 1,500 questions): https://github.com/SHIVAInstituteofenglish/the-reading-room/actions/runs/48925266229. Continue in five-poem batches, preserving a clear distinction between confirmed textual/factual errors and defensible interpretive alternatives. Rerun the structural regression test after each set of edits.

## Phase 2 — scholarly quality assurance: Batch 2

**Batch 2 covers poems 6–10 and all 250 linked questions.** The review examined prompts, keyed answers, distractors and explanations against the displayed texts and specialist or institutional references.

Nine question records were refined:
- “To His Coy Mistress” Q3: the Ganges/Humber geography now includes the Humber’s local resonance in Marvell’s Yorkshire world.
- “The Second Coming” Q18: the rough beast is described as an ominous new historical dispensation, without fixing its identity as a definitive “anti-Christian power”.
- “Kubla Khan” Q3, Q14, Q30, Q42 and Q44: clarified Alph as a visionary river; distinguished “momently” from “half-intermitted”; clarified the “Fragment” subtitle and Coleridge’s own preface; and avoided over-specifying the “sunless sea”.
- “Composed upon Westminster Bridge” Q23 and Q26: qualified the sonnet’s volta and the poem’s flexible iambic pentameter.

No question-key changes were necessary in “My Last Duchess”. Its first publication as “Italy” in 1842 and adoption of the familiar title in 1849 are now documented in the library source note. The library source notes for all five poems now link to stronger textual, manuscript, publication or scholarly sources.

Detailed report: `poetry-prosody/POETRY-EDITORIAL-REVIEW-BATCH-2.md`.

Commits:
- Question-bank refinements: `3cda55b826fbbd3e86da7491e78fa6be3055f8b6`
- Text-library source notes: `f91e803dcd2c25cf065e2b341e386fbd4084a79a`
- Batch 2 report: `d382261d1ab867f70bda0c2c039f3c86317a49de`

The corrected bank passed GitHub Actions run 48957317352 (30 cards, 30 banks, 1,500 questions): https://github.com/SHIVAInstituteofenglish/the-reading-room/actions/runs/48957317352. A brief syntax issue caused by the automated array rewrite was repaired in commit `240e95d8cb6b8a69ef798dd5efb89277ec5670c3` before the successful run. The remaining 20 distinct poems are not yet through Phase 2.

## Editorial review still required

Structural correctness is not proof of scholarly accuracy. The automated test deliberately does not claim to verify:

- quotation accuracy against the chosen edition;
- lineation, punctuation, or textual variants;
- publication dates and historical context;
- meter, feet, rhyme schemes, and stanzaic form;
- interpretive claims and the defensibility of distractors;
- whether each explanation adequately addresses why alternatives are wrong.

Those points require poem-by-poem comparison with identified authoritative editions and reputable scholarly references. Do not label the full collection academically certified until that review is completed.

## Source and methodology note

For metrical and textual questions, identify the edition used for each poem and record the source alongside the editorial decision. A scanned corpus can assist with scansion and rhyme checks, but automated metrical analysis should be treated as a diagnostic aid rather than a substitute for close reading. See the Laurel corpus description and its stated edition and scansion methodology: https://github.com/laurel-corpus/laurel-corpus. See also the Digital Scholarship in the Humanities survey of computational poetry-analysis tools: https://academic.oup.com/dsh/article/39/2/500/7602425.

## Correction to the previous preliminary report

The earlier preliminary report incorrectly described the Donne and Naidu banks as having non-50 counts. Re-parsing the current object-format banks confirms 50 questions in each. No trimming or deletion of those questions is warranted on the basis of that earlier count.
