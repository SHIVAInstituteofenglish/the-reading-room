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

Batches 1–3 reviewed the first 15 distinct poem banks (750 questions). Batch 4 reviewed four additional distinct works—“Dover Beach,” “Ulysses,” Sidney’s Sonnet XXXI, and “The Pulley”—plus a second/variant bank for “The Nymph’s Reply to the Shepherd,” which is already represented in the earlier batch. This brings the reviewed corpus to 19 distinct poems (950 distinct poem-specific questions), with the duplicate/variant 50-question bank also checked.

Reports:
- `POETRY-EDITORIAL-REVIEW-BATCH-1.md`
- `POETRY-EDITORIAL-REVIEW-BATCH-2.md`
- `POETRY-EDITORIAL-REVIEW-BATCH-3.md`
- `POETRY-EDITORIAL-REVIEW-BATCH-4.md`

Batch 3 corrected three textual details in “To Autumn” and qualified the traditional attribution of “The Nymph’s Reply to the Shepherd.” Batch 4 corrected two “Dover Beach” questions, added formal prosody and structural items to Sidney’s Sonnet XXXI, corrected a textual-detail question in “The Pulley,” and repaired a malformed final question record. The current library inventory remains 30 displayed poem cards and 1,500 linked questions (50 per poem). Structural validation must remain separate from scholarly certification.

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
