# Facebook publishing automation

This integration publishes newly added, answer-keyed multiple-choice questions from supported Reading Room HTML and JavaScript question banks to the SHIVA Institute of English Facebook Page.

## Supported question-bank formats

The parser recognises:

- JSON-compatible JavaScript arrays assigned to `DATA`, `data`, `bank`, `questions`, `questionBank`, `questionData`, `quizData`, or `items`.
- Embedded JSON banks in `<script type="application/json">` blocks (including the Reading Room's `question-bank` element).
- Object records using question fields such as `q` / `question`, option fields such as `o` / `options` / `choices`, answer-index fields such as `a` / `answerIndex` / `correctIndex`, and explanation fields such as `e` / `explanation`.
- The vocabulary synonym-pair tuple structure used by `50-synonym-pair-challenge.html`.
- Static `.timed-question` HTML cards whose `.practice-choice` buttons explicitly mark one correct option with `data-correct="true"`.

The parser publishes only items with a determinable correct answer. It deliberately skips formats that lack an answer key, use unsupported data structures, load questions from external embeds at runtime, or store questions only in browser storage. For example, some curated poetry tuples contain the question, choices, and explanation but do not encode which choice is correct; those are not eligible for answer publishing until an answer key is added.

## Behaviour

- Detects newly added questions in changed `.html` and `.js` files.
- Publishes the question and its choices immediately to the Facebook Page.
- Publishes a separate correct-answer and explanation post four hours later.
- Links both posts to the source Reading Room module.
- Compares the new bank with the previous Git revision to avoid reposting unchanged questions.
- Skips publishing if the Facebook secrets are absent.
- Does not publish to an ordinary personal Facebook profile; the Page Feed API is not a general-purpose personal-profile publishing API.

The workflow runs when qualifying files are pushed to `main`. A question typed only into a browser, embedded from another website, or saved only in local storage does not trigger it; the change must be committed to this repository.

## Required GitHub Actions secrets

In the repository, open **Settings → Secrets and variables → Actions → New repository secret** and add:

| Secret | Value |
| --- | --- |
| `FB_PAGE_ID` | The numeric ID of the Facebook Page to publish as |
| `FB_PAGE_ACCESS_TOKEN` | A Page access token for that Page |

Never put access tokens in HTML, JavaScript shipped to the browser, source control, issues, or chat messages.

## Meta setup

Configure a Meta developer app and obtain a Page access token for the target Page. The person authorising the token must have a Page task that permits content creation. For the Page Feed publishing flow, Meta lists a Page access token, the Page `CREATE_CONTENT` task, and the `pages_manage_posts`, `pages_read_engagement`, and `pages_show_list` permissions. App review or business verification may be required depending on the app and who will use it.

Official reference: https://developers.facebook.com/docs/graph-api/reference/page/feed/

## Workflow safeguards and test

The workflow intentionally skips publishing when either secret is absent. It only publishes questions with at least two options and one valid answer index. A rerun of the same workflow run is skipped to reduce accidental duplicate posts. The four-hour delay is implemented as a GitHub Actions wait, so the runner remains occupied during that period.

Before enabling the secrets, review the parser and test with a small change containing one new question. Facebook publishing is a live external action. The first parser pass is deliberately conservative; unsupported banks should be adapted and tested before being added to the publishing scope.
