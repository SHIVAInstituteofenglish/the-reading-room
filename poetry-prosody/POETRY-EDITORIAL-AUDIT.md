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

Five batches have reviewed the first 25 distinct poem banks in the actual library display order: 1,250 of the 1,500 linked questions.

- Batch 1: poems 1–5 (250 questions).
- Batch 2: poems 6–10 (250 questions).
- Batch 3: poems 11–15 (250 questions).
- Batch 4: poems 16–20 (250 questions).
- Batch 5: poems 21–25 (250 questions).

Reports:
- `POETRY-EDITORIAL-REVIEW-BATCH-1.md`
- `POETRY-EDITORIAL-REVIEW-BATCH-2.md`
- `POETRY-EDITORIAL-REVIEW-BATCH-3.md`
- This master audit includes the Batch 4 and Batch 5 reports below.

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

### Batch 5 — poems 21–25

21. Christina Rossetti, “Remember”
22. Gerard Manley Hopkins, “Pied Beauty”
23. Toru Dutt, “Our Casuarina Tree”
24. Sarojini Naidu, “Palanquin-Bearers”
25. Sarojini Naidu, “In the Bazaars of Hyderabad”

All five banks were examined against the displayed poem texts and identified historical/source editions. Each bank contains 50 questions (250 questions in this batch).

Four entries were corrected in `poetry-prosody/poetry-curated-question-banks.js` (commit `4033f5bf4c8ffb751b2ac1d0d0f3b9f5714c0cdb`):

- **Our Casuarina Tree Q1:** Clarified that the creeper—not the tree—is compared to a huge python in the opening simile.
- **Our Casuarina Tree Q41:** Removed the unsupported claim that the poem consists of five equal eleven-line stanzas. The poem has 55 lines; the identified 1882 text does not justify that equal-stanza description.
- **Palanquin-Bearers Q1:** Recast the fragmentary prompt as a clear question about the collective speaking voice.
- **Palanquin-Bearers Q25:** Removed the assumption that the woman being carried is literally a bride. The poem compares her tear to one from a bride's eyes; that simile introduces pathos but does not establish her identity.

The other three banks were reviewed without a confirmed answer-key correction in this pass:

- **“Remember”:** The Representative Poetry Online text records the 1862 publication in *Goblin Market and Other Poems* and the rhyme scheme ABBAABBA CDDECE. The octave/sestet movement is accurately represented: the initial plea for remembrance is qualified by the preference that the beloved forget rather than grieve. The bank's description of the final ethical turn is sound.
- **“Pied Beauty”:** Hopkins's own heading identifies it as a “Curtal Sonnet” in “sprung paeonic rhythm,” dated Summer 1877; it was published posthumously in the 1918 collection edited by Robert Bridges. The ten-and-a-half-line form, dappled catalogue, compounds, contrasts and final doxology are accurately treated. Avoid reducing sprung rhythm to a simple fixed syllable-count metre.
- **“In the Bazaars of Hyderabad”:** The 1912 *Bird of Time* text supports the five six-line stanzas, occupational sequence, goods, instruments (“Cithar, sarangi, and drum”), magicians' spells for the æons, and final juxtaposition of bridal and funerary flowers. The bank's key details are sound. This poem belongs to *The Bird of Time* (1912), not *The Golden Threshold* (1905).

**Edition and date caution:** The bibliographical record for *Ancient Ballads and Legends of Hindustan* is sometimes given as 1882; the accessible Project Gutenberg scan is a later 1885 edition. Do not mistake the scan's title-page date for the collection's first publication date. Use a bibliographic source when dating the poem or collection.

### Batch 5 source register

- University of Toronto, Representative Poetry Online, Christina Rossetti, “Remember” (original text, 1862 publication and rhyme): https://rpo.library.utoronto.ca/content/remember
- Project Gutenberg, *Goblin Market and Other Poems* (1862): https://www.gutenberg.org/cache/epub/16950/pg16950.html
- Project Gutenberg, Gerard Manley Hopkins, *Poems* (1918), “Pied Beauty” and editorial note identifying its manuscript heading and date: https://www.gutenberg.org/cache/epub/22403/pg22403.html
- Academy of American Poets, Toru Dutt, “Our Casuarina Tree” (text, 55-line text and contextual note): https://poets.org/poem/our-casuarina-tree/print
- Project Gutenberg, Toru Dutt, *Ancient Ballads and Legends of Hindustan*, 1885 edition scan, “Our Casuarina Tree”: https://www.gutenberg.org/cache/epub/23245/pg23245-images.html
- Cambridge University Press, *A History of Indian Poetry in English*, bibliography recording *Ancient Ballads and Legends of Hindustan* (1882): https://www.cambridge.org/core/books/abs/history-of-indian-poetry-in-english/bibliography/61E450408A9A4C9540805348089BEC1C
- Project Gutenberg, Sarojini Naidu, *The Golden Threshold* (1905), “Palanquin Bearers”: https://www.gutenberg.org/cache/epub/680/pg680.html. The source text supports the two six-line stanzas, recurring pearl refrain and “eyes of a bride” simile.
- University of Warwick, “In the Bazaars of Hyderabad,” text excerpt from *The Bird of Time* (1912): https://warwick.ac.uk/fac/arts/english/currentstudents/undergraduates/modules/fulllist/special/asiaandthevictorians/aurobindonaorojinaidu.pdf
- Laurel Poetry, Sarojini Naidu, “In the Bazaars of Hyderabad,” 1912 text and formal analysis: https://laurelpoetry.com/poem/naidu-bird-of-time/songs-of-my-city-ii-in-the-bazaars-of-hyderabad.html

**Scope status after Batch 5:** 25 of 30 distinct poems reviewed; 1,250 of 1,500 questions examined. This remains an editorial review in progress, not a certification that every question is error-free or a verification of the live GitHub Pages deployment.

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
