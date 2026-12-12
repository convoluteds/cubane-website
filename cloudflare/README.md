# Cubane — Cloudflare deployment package

This version replaces the original Node.js backend with a Cloudflare Worker, D1 database, and R2 image storage. The existing site build and its images are preserved.

## What it needs
- A Cloudflare account
- A GitHub account/repository
- One D1 database (`cubane-db`)
- One R2 bucket (`cubane-uploads`)
- Worker secret `ADMIN_PASSWORD` (10+ characters; choose a private password)
- The D1 database ID entered in `wrangler.toml`

## Deploy from an iPhone
1. Create a GitHub repository and upload the contents of this folder (the `public` folder must remain beside `worker.js`).
2. In Cloudflare Dashboard, create a D1 database named `cubane-db` and an R2 bucket named `cubane-uploads`.
3. Copy the D1 database ID into `wrangler.toml`, replacing `REPLACE_WITH_D1_DATABASE_ID`.
4. In Workers & Pages, create a Worker from the GitHub repository. Set the root/build configuration to this folder. This is a Worker with static assets, not a Pages-only static site.
5. Add the D1 binding named `DB` and select `cubane-db`. Add the R2 binding named `UPLOADS` and select `cubane-uploads`. The static asset binding must be named `ASSETS`.
6. Add a Worker secret named `ADMIN_PASSWORD`. Use a strong unique password and keep it private.
7. Apply the SQL in `migrations/0001_init.sql` to the D1 database (D1 → Console → paste SQL).
8. Deploy. Open the generated `workers.dev` URL. The site seeds its initial addon/kit/weapon data on first API request.
9. Open `/#/admin` and sign in using the `ADMIN_PASSWORD` secret you configured.

## Notes
- Minecraft player status is checked through the HTTPS mcsrvstat.us Bedrock API. It does not use a direct Bedrock UDP connection.
- Discord counts use the public invite endpoint/widget. An optional bot token is stored server-side in D1, never returned to public settings.
- Uploaded images are stored in R2; editable records and settings are stored in D1.
- Do not put passwords, bot tokens, or private credentials in GitHub files.
- Cloudflare product menus and free-plan quotas can change. Check the current dashboard limits before relying on long-term free usage.
