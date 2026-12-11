# Facebook publishing automation

This integration publishes newly added multiple-choice items from supported Reading Room HTML question banks to the SHIVA Institute of English Facebook Page.

## Current scope

- Detects new items in changed HTML files that define a JSON-compatible JavaScript array named `DATA`.
- Publishes the question and options immediately to the Facebook Page.
- Publishes a separate answer-and-explanation post four hours later.
- Links each post to the source Reading Room module.
- Does not publish to a personal Facebook profile. Meta's supported Page publishing API is not a general-purpose personal-profile publishing API.
- Does not yet parse question banks that use other data structures, dynamically loaded content, or external embeds.

The workflow runs when HTML files are pushed to `main`. A normal website visit or an edit made only in a browser/local storage does not trigger it; the new question must be committed to this repository.

## Required GitHub Actions secrets

In the repository, open **Settings → Secrets and variables → Actions → New repository secret** and add:

| Secret | Value |
| --- | --- |
| `FB_PAGE_ID` | The numeric ID of the Facebook Page to publish as |
| `FB_PAGE_ACCESS_TOKEN` | A Page access token for that Page |

Never put access tokens in HTML, JavaScript shipped to the browser, source control, issues, or chat messages.

## Meta setup

Create/configure a Meta developer app, add the Facebook Login / Pages capabilities required for your app, and obtain a Page access token for the target Page. The person authorizing the token must have a Page task that permits content creation. The integration needs the relevant Page publishing permissions, including `pages_manage_posts`; Meta's current Page Feed documentation also lists `pages_read_engagement` and `pages_show_list` for the Page publishing flow. App review or business verification may be required depending on the app and who will use it.

Official reference: https://developers.facebook.com/docs/graph-api/reference/page/feed/

## Workflow behaviour and safeguards

The workflow intentionally skips publishing when either secret is absent. It only publishes questions with a valid answer index and an options array. A rerun of the same workflow run is skipped to reduce accidental duplicate posts. The four-hour delay is implemented as a GitHub Actions job wait; the runner remains occupied during that period.

Before enabling the secrets, review the target Page and test with a small change containing one new question. Facebook publishing is a live external action.
