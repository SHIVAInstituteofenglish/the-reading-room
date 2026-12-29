# Theory Bank — central timed examinations

This feature adds a timed examination experience for the existing literary-theorist question banks and stores submitted results in the separate `reading-room-secure-db` D1 database through the existing `SECURE_DB` binding.

## Included

- Student must be signed in through the SHIVA Reading Room account system.
- Candidate chooses a published theorist bank, a 25/50/100-question set and a 30/60/90/120-minute duration.
- Timer, question navigation, answer palette, clear response and mark-for-review controls.
- Two marks per correct answer; no negative marking.
- On submission, the Pages Function reads the published theorist JSON, checks the submitted question sequence, calculates the score on the server and stores the attempt.
- Student identity is taken from the authenticated session, never from a browser-supplied name or email.
- Administrator-only result register at `/theory-exam-admin.html`, linked from `/secure-admin.html`.

## Deployment prerequisites

1. Merge/deploy the secure student-access branch first, including the `SECURE_DB` binding and existing migrations `0001` and `0002`. Do not use the public `reading-room-db`.
2. Apply `migrations/0004_theory_exam_attempts.sql` to the existing `reading-room-secure-db` D1 database. Do not apply it to a different database.
3. Deploy this branch's Pages Functions and static files together.
4. Confirm the institute administrator account is included in the Cloudflare `ADMIN_EMAILS` allowlist.
5. Test with a student account and then verify that the attempt appears at `/theory-exam-admin.html` while signed in as an authorised administrator.

Example Wrangler command (run from the repository root with the correct Cloudflare account and database binding configured):

```sh
npx wrangler d1 execute reading-room-secure-db --remote --file=migrations/0004_theory_exam_attempts.sql
```

## Current content scope and limitations

- Only banks marked `ready` can be started. In the current registry, Roland Barthes is the only ready 100-question bank; other theorists remain pending and are not made exam-ready by this feature.
- The server currently bundles Roland Barthes's answer key and calculates scores server-side. The public JSON files still expose the same question answers, so this is a central-record workflow, not a high-stakes proctored examination. Browser-side timers cannot prevent cheating or enforce elapsed time against a determined user.
- The central result is recorded only after successful sign-in and successful API submission. If the API request fails, the page explicitly reports that the result was not recorded.
- This branch is prepared for review. It has not been merged, deployed, or run against the live D1 database.
