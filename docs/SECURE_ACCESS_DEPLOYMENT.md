# The Reading Room — Secure Access Deployment

This branch introduces a separate Cloudflare Pages Functions access system. It does not modify the existing `reading-room-access` Worker or `reading-room-db` database.

## Commercial rules implemented in code

- Student registration captures name, email, mobile number and enquiry purpose.
- Passwords are hashed with PBKDF2-SHA-256; sessions use random bearer tokens stored as SHA-256 hashes in D1 and an HttpOnly, Secure, SameSite=Lax cookie.
- Each open action and each download action creates a separate INR 500 paise Razorpay order.
- A successful payment authorises exactly one access action for one user and one resource.
- The access order is atomically marked as used when the protected object is served; reusing or refreshing the URL requires another payment.
- Payment completion is checked against Razorpay's API and webhook signature; a browser success callback alone does not grant access.
- Protected objects are served from an R2 binding only after verifying and consuming a matching, captured, single-use payment order.
- Admin uploads, enquiry review and payment/access reports require an account whose email appears in the `ADMIN_EMAILS` allowlist (comma- or semicolon-separated). The legacy single-address `ADMIN_EMAIL` secret remains supported.

## New Cloudflare resources required

Create these resources separately; do not reuse the existing database or Worker:

1. D1 database: `reading-room-secure-db`.
2. R2 bucket: `reading-room-private-resources`.

Apply `migrations/0001_secure_access.sql` to the new D1 database only.

## Pages project bindings

In Cloudflare Dashboard → Workers & Pages → `the-reading-room` → Settings → Functions → Bindings, add:

- D1 database binding variable: `SECURE_DB` → `reading-room-secure-db`.
- R2 bucket binding variable: `PRIVATE_RESOURCES` → `reading-room-private-resources`.

Add these encrypted secrets to the Pages project. Set `ADMIN_EMAILS` to the three addresses you approved, separated by commas; do not put the addresses in repository files or public HTML:

- `RAZORPAY_KEY_ID`
- `RAZORPAY_KEY_SECRET`
- `RAZORPAY_WEBHOOK_SECRET`
- `ADMIN_EMAILS` (comma-separated allowlist of administrator email addresses; configure all three approved addresses here)

Use Razorpay test-mode keys first. Configure the webhook URL as:
`https://YOUR-CLOUDFLARE-PAGES-DOMAIN/api/payments/webhook`

Subscribe to the `payment.captured` event. Do not publish live keys in GitHub, HTML or JavaScript. The key ID is intentionally returned to the browser; the key secret and webhook secret must remain server-side.

## Routes added

- `/secure-access.html` — student registration, sign-in and catalogue.
- `/secure-admin.html` — administrator resource upload, enquiry review and payment/access reports.
- `/secure-viewer.html` — one-time paid open with an account-linked visible watermark and best-effort capture/shortcut warnings.
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`.
- `GET /api/resources`.
- `POST /api/payments/order`, `POST /api/payments/verify`, `POST /api/payments/webhook`.
- `GET /api/access/:id?order_id=...` — one-time paid access; the order's recorded action determines inline open or download.
- `GET/POST /api/admin/resources`.
- `GET /api/admin/enquiries` and `GET /api/admin/payments` — administrator-only enquiry and payment/access reports.

## Important: content migration and public-origin shutdown are still required

The existing repository has hundreds of public HTML and asset files, and the GitHub Pages URL is a separate public origin. Merely adding a login page or disabling right-click cannot protect those existing files. Before announcing paid access:

1. Run `node scripts/audit-reading-room-resources.mjs` in a local checkout to generate `secure-resource-inventory.json`. Review every HTML page, local asset and external URL; decide which pages are free catalogue/preview pages and which are paid resources. The report is an inventory only; it does not migrate or secure files.
2. Upload each paid source file into the private R2 bucket and create its matching D1 resource record using the admin page or a controlled migration script.
3. Change the website's resource links to point to the secure catalogue or gated resource IDs.
4. Disable or redirect the old GitHub Pages public site and remove any public copies of paid documents from public origins. Check direct file URLs, GitHub raw URLs, embedded iframes, audio/video hosts and third-party Drive links.
5. Verify access as a logged-out visitor, a registered unpaid visitor, a purchaser, and an administrator.

Do not treat the whole website as protected until those checks pass. This branch's API protects files uploaded to the new private R2 bucket; it does not retroactively protect the existing public HTML files or third-party links.

## Known limitations / follow-up hardening

- Browser screenshot prevention is not technically enforceable across arbitrary phones and desktops. The protected viewer adds a visible account-linked watermark and best-effort warnings for common shortcuts, right-click and copy attempts; these are deterrents only and cannot guarantee screenshot blocking. Downloaded source files are not yet stamped with a permanent PDF watermark.
- Email verification, password reset, rate limiting/abuse controls, payment refunds, GST/tax receipts and a complete admin reporting screen need to be configured before a public commercial launch.
- The current admin upload limit is 20 MB. Large video/audio content should use a separate authenticated streaming design.
- Run test-mode payments and security tests before switching to live Razorpay keys.
