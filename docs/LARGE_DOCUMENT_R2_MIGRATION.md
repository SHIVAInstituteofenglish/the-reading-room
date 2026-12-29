# Move the four oversized Reading Room documents to private R2

Cloudflare Pages rejects individual assets larger than 25 MiB. These four documents are therefore stored in the private R2 bucket and served through the existing authenticated, one-time ₹5 access route.

## One-time setup

1. Create the R2 bucket named `reading-room-private-resources` in the same Cloudflare account as Pages.
2. Create a Cloudflare API token with permission to edit R2 objects in that account.
3. In GitHub repository Settings → Secrets and variables → Actions, add:
   - `CLOUDFLARE_R2_API_TOKEN`: the R2-edit API token.
   - `CLOUDFLARE_ACCOUNT_ID`: the Cloudflare account ID.
4. In Actions, run **Publish large study documents to private R2** on branch `feature/pronunciation-central-student-records`. Confirm all four upload steps succeed.
5. In Cloudflare Pages → the-reading-room → Settings → Functions → Bindings, confirm the R2 binding `PRIVATE_RESOURCES` points to `reading-room-private-resources`.
6. Apply `migrations/0003_large_study_documents.sql` to the separate `reading-room-secure-db`, after migrations 0001 and 0002. Do not apply it to the legacy `reading-room-db`.
7. Test by registering/signing in, confirming the four resources appear in the catalogue, and testing a ₹5 payment in Razorpay test mode. Verify both open and download actions before launch.

## Files and object keys

The workflow uploads the existing files without recompressing or changing them. The original filenames are retained as R2 object keys under `downloads/`. Migration 0003 creates the matching secure catalogue records. Old direct URLs are redirected to the sign-in/catalogue page so students can find the corresponding resource after authentication.

## Removal from Pages assets

Do not remove the four source files from the repository until the workflow confirms all four R2 uploads succeeded. Once confirmed, remove the four files in a follow-up commit. That deletion is what clears the Cloudflare Pages 25 MiB validation error. Keep the files in Git until the R2 copy is verified.

## Security

The bucket must remain private; do not enable public bucket access. The existing `/api/access/:id` route checks the signed-in user and a captured, unused payment order before returning the object. Each open or download action consumes one ₹5 authorisation. Keep Razorpay secrets and Cloudflare credentials in encrypted secrets, never in repository files.
