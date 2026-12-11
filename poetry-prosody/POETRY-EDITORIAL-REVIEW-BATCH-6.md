# Poetry Challenge Editorial Review — Batch 6 (Final Batch)

Review date: 12 December 2026  
Scope: the final six poem banks in the displayed Poetry Text Library, 50 questions each (300 questions total).

## Records reviewed

25. Sarojini Naidu, “In the Bazaars of Hyderabad” — `in-the-bazaars-of-hyderabad`
26. William Shakespeare, Sonnet 18 — `sonnet-18`
27. William Shakespeare, Sonnet 116 — `sonnet-116`
28. John Milton, Sonnet XIX, “When I Consider How My Light Is Spent” / “On His Blindness” — `on-his-blindness`
29. Thomas Gray, “Elegy Written in a Country Churchyard” — `elegy-written-in-a-country-churchyard`
30. William Blake, “London” — `london`

## Editorial findings and changes

### 25. Sarojini Naidu, “In the Bazaars of Hyderabad”

The 1912 text belongs to *The Bird of Time*, not *The Golden Threshold* (1905). The poem is arranged in five six-line stanzas (30 lines). Its recurring question-and-answer structure moves through occupational groups and their wares. In each stanza, the second, fourth and sixth lines rhyme; the intervening lines do not form a regular matching pair.

Replaced questions 35–50 with more discriminating items on stanza and line structure, recurring rhyme, the “O ye” vocative, occupational sequence, the meanings of “scabbards” and “girdles,” the musical instruments, “aeons,” the bridal flowers, the funeral blossoms and the 1912 collection. The ending’s juxtaposition of marriage and death is treated as a textual contrast, not as a claim that the market is a literal funeral setting.

### 26. Shakespeare, Sonnet 18

The Folger text supports the 14-line Shakespearean structure, the ABAB CDCD EFEF GG rhyme scheme, the summer comparison, the legal metaphor of “summer’s lease,” the personification of Death and the metapoetic claim that the beloved survives in the poem’s “eternal lines.” The sonnet itself does not name its addressee; sequence context places it among the young-man sonnets, but that context should not be turned into a name stated by the poem.

Replaced questions 35–50 with deeper items on “temperate,” the lease metaphor, “eye of heaven,” the repeated “fair,” the volta at “But,” “eternal summer,” “ow’st,” the personification of Death, the shade image, the reader’s role and the sonnet’s claim to poetic immortality.

### 27. Shakespeare, Sonnet 116

The Folger text supports the Shakespearean sonnet structure and ABAB CDCD EFEF GG rhyme scheme. The poem’s legal, maritime and temporal images build a definition of ideal love as constant despite change. The fixed mark and guiding star are navigational images; the sickle personifies Time; the final couplet turns the definition into a deliberately emphatic challenge.

Replaced questions 35–50 with items on “impediments,” the fixed mark, “wandering bark,” the measurable height and immeasurable worth of the star, “Time’s fool,” the sickle, “edge of doom,” the repeated alteration word-family, the conditional final couplet and the poem’s idealising rhetoric.

### 28. John Milton, Sonnet XIX, “On His Blindness”

The University of Toronto’s Representative Poetry Online transcription identifies the poem as a sonnet, gives the rhyme scheme `abbaabbacdecde`, records its first publication in the 1673 second edition of *Poems*, and explains the allusion to Matthew 25:14–30. “Talent” works both as the biblical measure entrusted to a servant and as an ability or gift; RPO notes the relevance of Milton’s poetic gift. It also glosses “fondly” as “foolishly.”

Replaced questions 35–50 with items on the double meaning of “light is spent,” the biblical Talent, “death to hide,” the accounting metaphor, “fondly,” personified Patience, the mild-yoke paradox, divine sovereignty, the servants who speed at God’s bidding, the octave/sestet argument and the redefinition of service. The revised questions avoid asserting that the text explicitly identifies the “thousands” as a particular group.

### 29. Thomas Gray, “Elegy Written in a Country Churchyard”

The Thomas Gray Archive identifies the poem’s first publication as 1751 and its form as iambic pentameter elegiac (heroic) quatrains with ABAB rhyme. The bank’s main interpretive arc is sound: the churchyard setting becomes a meditation on mortality, obscurity, social opportunity and unrealised talent.

Replaced questions 35–50 with items on the historical sense of “rude,” the grave metaphor, “mute inglorious Milton,” the village-Hampden and Cromwell allusions, “Chill Penury,” the limits imposed by circumstance, “madding crowd,” the unseen flower analogy, the “paths of glory” line, the imagined epitaph and the poem’s social vision.

### 30. William Blake, “London”

The University of Toronto’s Representative Poetry Online gives the 1794 *Songs of Experience* text, its 16-line lineation, four quatrains and ABAB rhyme. Its notes record earlier manuscript alternatives to “charter’d” and “mind-forg’d manacles”; this is a reminder not to present a single interpretive gloss as the only possible one. The poem’s institutional critique is built through the juxtaposition of child, soldier, Church, Palace, harlot and marriage hearse.

Replaced questions 35–50 with items on the repeated “charter’d,” the double force of “mark,” internalised oppression, the chimney-sweeper, the morally stained Church, the soldier’s blood image, midnight, the harlot’s curse, the infant’s tear, “Marriage hearse,” anaphora, sensory imagery, institutional juxtaposition, stanza form and the symbolic rather than literal operation of the lyric.

## Full-corpus regression verification

The repository’s own regression script is `tests/poetry-question-bank-audit.js`. Its logic was executed against the freshly fetched current bank source and library HTML in a JavaScript runtime. The check evaluated the complete bank script, matched every displayed card to its slug, and tested every question for the same conditions implemented in the Node test:

- exactly 30 poem cards and a corresponding dedicated bank for each;
- exactly 50 questions per bank (1,500 total);
- non-empty prompt, keyed answer and explanation;
- exactly four distinct, non-empty options;
- the keyed answer appears among the options;
- no repeated prompt within a bank.

The first full scan exposed two answer-option mismatches in previously reviewed banks:
- “Our Casuarina Tree” Q41: the answer “Fifty-five lines” was missing from the options;
- “Palanquin-Bearers” Q25: the keyed interpretation was missing from the options.

Both were repaired in commit `2175b1660ec0c532feb6674f27ac5f286af0c8cb`. A fresh complete scan then returned **zero failures** across all 30 cards and 1,500 questions.

A GitHub Actions workflow was added at `.github/workflows/poetry-question-bank-audit.yml` to run the repository’s actual Node regression script on pushes and pull requests to `main`, and on manual dispatch. The workflow run status should be checked after the final report and audit commits.

**Execution distinction:** The complete test logic was first run against the live fetched source in the available JavaScript runtime. The new GitHub Actions workflow then executed the repository’s exact Node command, `node tests/poetry-question-bank-audit.js`, successfully: run 48857635329 completed with conclusion `success` on commit `bdfe96ae6728f43e59df772ec6f8ed5ccb93562c`. The workflow run is available at https://github.com/SHIVAInstituteofenglish/the-reading-room/actions/runs/48857635329.

## Commit record

- Deep question replacements for Sonnet 18, Sonnet 116, Milton, Gray and Blake (80 questions): `063631337f533ab05d7d1a67e8d6197a6747baaa`
- Deep question replacements for “In the Bazaars of Hyderabad” (16 questions): `435b8c760198cab9f1efcb2b0a8eaecf38dc84e4`
- Repair of two answer-option mismatches found in the full scan: `2175b1660ec0c532feb6674f27ac5f286af0c8cb`
- GitHub Actions regression workflow: `e125f75a243a32474b67394c999fc87d6d756afc`

## Source register

- Folger Shakespeare Library, *Shakespeare’s Sonnets*, Sonnet 18 and Sonnet 116 texts and synopses: https://www.folger.edu/explore/shakespeares-works/shakespeares-sonnets/read/
- Folger Shakespeare Library, “About Shakespeare’s Sonnets” — sequence context and editorial caution about treating the sonnets as one continuous biography: https://www.folger.edu/explore/shakespeares-works/shakespeares-sonnets/about-shakespeares-sonnets/
- University of Toronto, Representative Poetry Online, John Milton, “Sonnet XIX: When I Consider How My Light Is Spent” — 1673 text, rhyme, form, publication and notes on Matthew 25:14–30 and “fondly”: https://rpo.library.utoronto.ca/content/sonnet-xix-when-i-consider-how-my-light-spent-2
- Thomas Gray Archive, “Elegy Written in a Country Churchyard” — 1751 publication, text, metre and stanza form: https://www.thomasgray.org/texts/poems/elcc
- Eighteenth-Century Poetry Archive, Thomas Gray, “Elegy Written in a Country Church Yard” — source edition and formal description: https://www.eighteenthcenturypoetry.org/works/o5155-w0010.shtml
- University of Toronto, Representative Poetry Online, William Blake, “London” — 1794 text, lineation, rhyme and textual notes: https://rpo.library.utoronto.ca/content/london-79
- Library of Congress, *Songs of Experience* — bibliographical record and 1794 publication context: https://www.loc.gov/item/49034227/
- Laurel Poetry, Sarojini Naidu, “In the Bazaars of Hyderabad” — 1912 *The Bird of Time* text and formal description: https://laurelpoetry.com/poem/naidu-bird-of-time/songs-of-my-city-ii-in-the-bazaars-of-hyderabad.html
- University of Warwick, Sarojini Naidu, “In the Bazaars of Hyderabad” — text from *The Bird of Time* (1912): https://warwick.ac.uk/fac/arts/english/currentstudents/undergraduates/modules/fulllist/special/asiaandthevictorians/aurobindonaorojinaidu.pdf

## Editorial conclusion

All 30 displayed poem banks now have a targeted scholarly review record. The full structural regression scan passes with zero failures. This is not a guarantee that every interpretive claim or distractor is beyond debate, and it is not a browser-level verification of the live GitHub Pages deployment. Continue to treat edition-specific readings, historical claims and prosody as matters for source-based editorial review.
