# Wazir Cyber Cafe & Computer Classes

## Pehli baar website live karein

Use a laptop or desktop, a Cloudflare account with Workers, D1 and private R2 enabled, and Node.js 24 LTS with npm. Account usage may incur charges. Keep the account and billing under the owner's control. No API key goes into public files.

1. ZIP extract karein. Open Terminal or PowerShell in the folder containing package.json. Run each line separately.

   ```sh
   npm ci
   npx wrangler login
   npx wrangler d1 create wazir
   ```

2. Cloudflare output mein database_id copy karein. Open wrangler.toml in a text editor. Replace only the all-zero database_id with your ID. Save. Keep the DB and FILES binding names exactly as written. Use new resources, or confirm ownership before using an existing name.

3. Run the following commands. Enable R2 in Cloudflare first. Leave the bucket private. Never attach a public custom domain to it.

   ```sh
   npx wrangler r2 bucket create wazir-files
   npx wrangler d1 execute wazir --remote --file=schema.sql
   npm run deploy
   npx wrangler secret put ADMIN_PASSWORD
   ```

4. At the password prompt enter a new unique random password, preferably at least 24 characters. The minimum is 16 characters. Store it in a password manager. Owner login is disabled until this secret exists. The deploy command shows your workers.dev URL. Open /admin on that domain and sign in with the password. No owner email needed. There is no developer login.

5. Website → Business settings → Edit. Confirm name, phone, WhatsApp, email, hours, social links, address and images. Closed stays active until unchecked. Holiday closes for one date in India. Save changes and refresh the public homepage. Verify fees and service availability with the owner before advertising. Add real notices, gallery images and batch dates. Send a test contact enquiry and check the owner inbox. Test a student with no real personal data first.

For a custom domain, use the deployed Worker’s Settings → Domains & Routes → Add → Custom Domain. Use the final domain before printing QR codes. An old QR continues to point at the old domain.

## Local preview

Use npm ci. Create a local .dev.vars text file containing ADMIN_PASSWORD followed by an equals sign and a new random value in double quotes. Use a different secret for production. Then run

```sh
npx wrangler d1 execute wazir --local --file=schema.sql
npm run dev
```

Open the printed localhost URL. Local entries do not automatically move to production. The HTML files load JS modules and server APIs. Opening index.html from a file manager or hosting only public/ on GitHub Pages will not run the backend.

## Updates and account recovery

Run npm run deploy again from the configured folder for code changes. Reuse your production IDs. Do not repeat the create commands. Keep .dev.vars, .wrangler, exports and backups private. Reset a lost owner password using wrangler secret put ADMIN_PASSWORD in the same project. To revoke all current sessions after a compromise, rotate the owner secret and execute DELETE FROM sessions in the D1 console. Session lifetime is 8 hours. Students change their own password after login. Owner can reset it after checking identity in person.

## Support links

- https://developers.cloudflare.com/workers/static-assets/binding/
- https://developers.cloudflare.com/d1/get-started/
- https://developers.cloudflare.com/r2/get-started/cli/
- https://developers.cloudflare.com/workers/configuration/secrets/
- https://developers.cloudflare.com/workers/configuration/cron-triggers/
