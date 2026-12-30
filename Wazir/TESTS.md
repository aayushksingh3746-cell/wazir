# Local verification

Tested with a disposable local Wrangler D1 database and local R2 storage. No live Cloudflare account or customer data was used.

- Owner authentication, student registration, denial before approval, approval, student login and owner API denial for student sessions passed.
- A linked ₹400 payment against a ₹2,000 total left ₹1,600 in the student dashboard. Student attendance, profile update, certificate record, QR rendering and verification lookup passed.
- Application creation, valid PIN lookup and invalid PIN rejection passed. Hidden website content stayed out of public results.
- Local JPEG upload and retrieval returned identical bytes. Manual private backup completed.
- Chromium loaded public catalogue, forms, about, legal, gallery, contact, tracking, verification, registration and sign-in pages at phone width. Tested homepage language changes and PAN search at 320, 390, 768 and 1366 px. Owner dashboard sign-in, student editor, service creation, business settings save, logout and student sign-in were exercised. Initial anonymous dashboard requests returned expected 401 responses.
- No real WhatsApp messages, phone calls, external account operations or transactions were made. Live DNS, cloud cron execution, physical printing, actual mobile browsers, high-volume performance and disaster recovery are not verified. This is not an independent security audit.
