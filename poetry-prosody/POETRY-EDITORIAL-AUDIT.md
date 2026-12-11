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

Four batches have reviewed the first 20 distinct poem banks in the actual library display order: 1,000 of the 1,500 linked questions.

- Batch 1: poems 1–5 (250 questions).
- Batch 2: poems 6–10 (250 questions).
- Batch 3: poems 11–15 (250 questions).
- Batch 4: poems 16–20 (250 questions).

Reports:
- `POETRY-EDITORIAL-REVIEW-BATCH-1.md`
- `POETRY-EDITORIAL-REVIEW-BATCH-2.md`
- `POETRY-EDITORIAL-REVIEW-BATCH-3.md`
- This master audit includes the Batch 4 report below.

### Batch 4 — poems 16–20

16. Matthew Arnold, “Dover Beach”
17. Alfred, Lord Tennyson, “Ulysses”
18. Sir Philip Sidney, *Astrophil and Stella* XXXI, “With how sad steps, O Moon”
19. George Herbert, “The Pulley”
20. Henry Vaughan, “The World”

Six entries were corrected in `poetry-prosody/poetry-curated-question-banks.js` (commit `0bba97277bd3b05c5cb74937d52eed86048c313e`):

- **Ulysses Q19–20:** Removed an invented weaving scene and clarified that Tennyson mentions only an “aged wife”; Penelope is not named and no weaving is described in the poem.
- **The World Q6:** Made the “darksome statesman” explanation reflect the poem's explicit catalogue of corrupt conduct, accusing witnesses, perjury and blood.
- **The World Q8–9:** Removed the unsupported idea of a seductive personified World offering gifts or addressing suitors; questions now address “the world / And all her train” and the catalogue of worldly attachments.
- **Astrophil and Stella XXXI Q38:** Replaced a repetitive, overly broad “pathetic fallacy” item with the specific allusion to Cupid as the “busy archer.”

The remaining three banks were reviewed without a confirmed answer-key correction in this pass:

- **Dover Beach:** The 1867 first-edition text supports the 37-line count and four irregular verse paragraphs (14, 6, 8 and 9 lines), the Sophocles allusion, the withdrawing Sea of Faith metaphor and the final darkling-plain image. The poem's composition draft predates its 1867 publication by many years. The appeal to mutual fidelity should not be made into a guaranteed solution to the larger crisis.
- **The Pulley:** The 1633 *Temple* text has 20 lines in four quintains, each with an ABABA rhyme scheme. The glass of blessings, withheld rest and final weariness form the theological conceit. The poem's account of divine purpose can be discussed alongside the unsettling question of human freedom and dependence.
- **Astrophil and Stella XXXI:** The 1591 text has the rhyme scheme ABBAABBA CDCD EE; the octave/sestet division and predominantly iambic-pentameter description are sound.

### Batch 4 source register

- University of Toronto, Representative Poetry Online, “Dover Beach”: https://rpo.library.utoronto.ca/content/dover-beach
- University of Virginia, Literature in Context, “Dover Beach”: https://anthology.lib.virginia.edu/work/Arnold/arnold-dover-beach
- George P. Landow, Victorian Web, “Ulysses”: https://victorianweb.org/authors/tennyson/ulysses.html
- Victorian Web, “Ulysses” full text: https://victorianweb.org/authors/tennyson/ulyssestext.html
- Jayne Thomas, “‘All experience is an arch’: Tennyson’s ‘Ulysses’ and the Revision of Wordsworth,” Oxford Academic (2019): https://academic.oup.com/edinburgh-scholarship-online/book/30976/chapter-abstract/263942850
- University of Toronto, Representative Poetry Online, “Astrophel and Stella XXXI”: https://rpo.library.utoronto.ca/content/astrophel-and-stella-xxxi
- Cambridge University Press, *Songs of Ourselves*, Sidney glossary and text: https://ebooks.papacambridge.com/directories/CAIE/CAIE-ebooks/upload/songs%20of%20ourselves%20volume%201%20sample.pdf
- University of Toronto, Representative Poetry Online, “The Pulley”: https://rpo.library.utoronto.ca/content/pulley
- University of Toronto, Representative Poetry Online, “The World”: https://rpo.library.utoronto.ca/content/world
- Oxford Academic, Philip West, *Henry Vaughan’s Silex Scintillans: Scripture Uses* (2001): https://academic.oup.com/book/9763/chapter-abstract/156956641
- White Rose eTheses, “Materiality and Devotion in the Poetry of George Herbert”: https://etheses.whiterose.ac.uk/27148/1/Cioni_thesis_final.pdf

**Scope status after Batch 4:** 20 of 30 distinct poems reviewed; 1,000 of 1,500 questions examined. This remains an editorial review in progress, not a certification that every question is error-free or a verification of the live GitHub Pages deployment.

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
