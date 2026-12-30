# Owner handover

## Daily work

- Sign in at /admin. The top controls open your website, change the owner theme, make a private backup or sign out. Use Sign out on shared computers. The owner password is managed through Cloudflare.
- Enquiries lists the website contact form submissions. Click WhatsApp to open your own WhatsApp app and review the message before sending. A direct WhatsApp link does not create an enquiry in D1 or track message delivery.
- Customers → Add record creates a customer. Applications → Add record creates an internal job. Select a status and save. Click Tracking slip to print the generated ID and random private PIN. Customers enter both at /track. Only the public status, service, requirements and collection text are returned. Keep these fields free of personal data. Notes stay private. This does not query government portals.
- Use New bill beside a customer or application to prefill a payment. Record the actual amount collected. Print an A4 payment receipt or choose Save as PDF from the browser. Payments are manual entries for cash, UPI, card or bank transfers. Verify them before recording. These are simple receipts, not tax invoices.
- Use Expenses to record outgoings including fees remitted to authorities. Record paid salaries in Salary payments only. The employee salary field is informational. Avoid entering the same expense twice. Accounts shows monthly cash flow, not audited financial statements. Sales and payments share the same ledger. Reports use entered dates.
- Inventory → Edit quantity after purchases and consumption. Overview flags quantities at or below the minimum. Printing jobs do not automatically deduct stock.
- All records are controlled by one owner. Staff attendance and pay are records only. Search tables, export CSV or use Print / PDF. Keep exports private. Removing a payment changes totals. Review the record before deleting.

## Students

1. Add an offline batch under Batches, with timing and optional seat limit. Ask students who need login access to register at /register. WhatsApp enquiries do not automatically open accounts. Manual student records are for offline-only use. Avoid double entry.
2. Students → Review & approve. Verify identity in person, select the correct course and batch, enter the agreed total as a number, choose the due date, change the state to Approved and save. Pending, suspended and rejected users have no dashboard access.
3. Use Fee on the student row for each installment. The linked student ID is needed for the payment to appear in the student dashboard. Record attendance once per student per date. Edit the existing record for corrections. Attendance is days marked present divided by all marked days. Review remaining balances and send reminders manually via WhatsApp.
4. Materials may be assigned to a batch or left available to all students. Only upload materials intended for sharing. Certificates → Add record, choose a student, enter the actual credential title and issue date. Issue only credentials you are entitled to issue. Certificate and student ID printouts include a QR code to /verify. Anyone with the code can view the student name, course and credential. Obtain permission before issuing. Revocation invalidates the certificate lookup.
5. Students can view receipts, attendance, course, fee balance, ID, certificates and notices at /student. They can edit phone and address. Verify requests for other corrections before changing owner-managed fields.

## Website

- Business settings controls the logo, favicon, hero image, founder portrait, contact information, SEO defaults, hours and maintenance notice. The original founder portrait is displayed from the supplied advertisement. A replacement should be a standalone portrait. New public images must be JPG, PNG or WebP. PDF uploads are supported. File size limit is 5 MB.
- Services and Courses allow price text such as ₹500. Leave unknown details empty for an enquiry prompt. Seed course topics are discussion suggestions. Confirm syllabus, certification, exact fees, government-service permissions and course details with the owner. Do not imply government affiliation. Update the relevant site copy after confirmation.
- Latest forms is manually maintained. Add official links and verify deadlines. Notices can optionally appear once per browser session as a popup. No forms, reviews or testimonials are fabricated. Until gallery photos are supplied, Gallery labels its illustrative photos.
- Content editor → Add record. Use key headline, accent, intro, about, visit, privacy, terms or disclaimer. Enter English, Hindi and Hinglish. Edit an existing key to change it. For translated catalogue descriptions use the ID visible in Edit, followed by .summary, .syllabus, .documents or .process, for example s0.summary. English-only owner content can appear across languages until translations are entered. Admin and several account controls use English.
- Page views count public page loads, including repeat visits. They are not unique people. Maintenance mode changes public pages and keeps owner and student login available. It is not a security lock.

## Data handling and recovery

Avoid collecting personal identifiers unrelated to the service. Never enter Aadhaar numbers, OTPs, payment PINs or ID scans. Public media URLs can be shared. Removed media references do not delete underlying files. Review storage and remove unused objects only after checking all references. Establish retention rules, guardian permissions where appropriate, and review privacy and cancellation wording before taking real data.

The Worker saves a private D1 JSON snapshot in wazir-files under private/YYYY-MM-DD.json at 02:00 India time. The filename uses UTC. Back up writes the same day's key. Secure the bucket, set suitable retention and verify scheduled operation in your account. Uploaded media is separate. Keep a private copy of media for disaster recovery. Snapshots include password hashes and personal data. Sessions are excluded.

For recovery download a trusted snapshot privately. Run node restore.mjs private-backup.json in the project directory. The script makes restore-private.sql and will not overwrite an existing file. Create a NEW empty D1 database and apply schema.sql to it. Import the recovery SQL using wrangler d1 execute NEW_DATABASE_NAME --remote --file=restore-private.sql. Test it before changing the live binding. Delete local recovery files securely. Never put them inside public/.

This implementation loads owner records and snapshot data in memory and is designed for a small single-centre deployment. Monitor Workers CPU, D1 response sizes, R2 usage and account quotas as the database grows. Plan pagination and streamed backups before large imports. Test on your actual printer, phone and live domain before client handover.
