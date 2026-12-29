# Pronunciation assessment records — deployment checklist

This change connects the pronunciation assessment centre to authenticated Reading Room student accounts. It stores submitted answers and computes marks on the server from the answer key in D1; the browser does not receive the correct-answer key from the API.

## What the feature adds

- Student results are tied to the signed-in user ID from the rr_session HttpOnly session cookie.
- A 100-question final examination is checked against the 100-item final-exam pool in D1.
- Practice sets accept 1–50 bank questions.
- The server calculates the score, answered count, percentage and topic-level accuracy.
- Students can see only their own history at /pronunciation-progress.html.
- Administrators can see student attempts and weak-topic aggregates at /pronunciation-assessment-admin.html.
- Each answer is retained in assessment_answers for later audit and reporting.

## Required Cloudflare configuration

1. In the Cloudflare Pages project for the-reading-room, add the D1 database binding:
   - Variable name: SECURE_DB
   - Database: reading-room-secure-db
2. Apply migrations to that database in order. It must be the separate secure database, not the legacy reading-room-db:
   - migrations/0001_secure_access.sql
   - migrations/0002_pronunciation_assessments.sql
3. Ensure the Pages Functions production environment has the ADMIN_EMAILS secret configured with the institute's authorised administrator email allowlist. The admin analytics endpoint uses the same allowlist as the secure student portal.
4. If testing on a Cloudflare Pages preview deployment, configure the same D1 binding and administrator secret in the Preview environment.
5. Keep the D1 database private. Do not expose it through a public API or place passwords/session tokens in browser storage.

Example migration commands from the repository root:

    npx wrangler d1 execute reading-room-secure-db --remote --file=migrations/0001_secure_access.sql
    npx wrangler d1 execute reading-room-secure-db --remote --file=migrations/0002_pronunciation_assessments.sql

If migration 0001 has already been applied successfully to this exact database, apply only migration 0002. Do not apply either migration to reading-room-db.

## URLs after deployment

- Student registration/sign-in: /secure-access.html
- Pronunciation practice and final examination: /english-pronunciation-for-all/assessment.html
- Student progress and exam history: /pronunciation-progress.html
- Instructor assessment analytics: /pronunciation-assessment-admin.html

## Verification before student launch

1. Register a test student and sign in.
2. Complete a 10-question practice set; verify one attempt and its topic breakdown appear in the student dashboard.
3. Sign out, sign in as a different test student, and verify the first student's records are not visible.
4. Complete the 100-question final exam; verify the server-stored score is 0–100 and the attempt appears in the administrator dashboard.
5. Try the admin dashboard with a non-admin student; it must return an administrator-access error.
6. Check the database for the attempt and answer rows. Do not use real student accounts for initial testing.

## Scoring and integrity boundary

The server validates every question ID against its private D1 answer key and calculates the recorded score itself. This prevents a browser from simply submitting a claimed score. It is not a remote-proctored examination: it cannot prove who physically completed the test or prevent all forms of collaboration. Use it as a central learning and assessment record, not as a high-stakes identity-verified certification system.
