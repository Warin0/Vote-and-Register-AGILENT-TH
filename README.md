# Party registration, photo voting and live leaderboard

Next.js app on Vercel with a Postgres database. No Google Sheet, Dropbox or guest logins.

| Page | What it does |
| --- | --- |
| `/register` | Full name, character name, `@agilent.com` email, optional selfie |
| `/` | Email check, photo gallery, one vote per email |
| `/dashboard` | Leaderboard, refreshed every 10 s. Use `/dashboard?scroll` on a big screen |
| `/showcase` | 16:9 slideshow of everyone registered. Arrows, space (pause), F (full screen), `?s=10` seconds per slide |
| `/admin` | Organiser: import, photos, remove guests, reset votes, export results |

Guests position and zoom their selfie (or keep the whole photo); it is saved as a 900×1200 JPEG under 500 KB, then stored in the database.

## Deploy
1. Import this repo at vercel.com/new. Add the environment variable `ADMIN_PASSWORD` (long, not reused) and deploy.
2. In the project, open **Storage > Create Database > Neon (Postgres)**, region **Singapore**, and connect it to the project.
   This sets `DATABASE_URL`.
3. **Redeploy** (Deployments > ⋯ > Redeploy). The tables are created on first use.

Then open `/api/health`. It should show `"database":"ok"`; otherwise it says what is missing.

The functions run in Singapore (`vercel.json`); keep the database in the same region.

## Bring over existing registrations
In the Google Sheet, open `Form Responses 1` and choose **File > Download > CSV**. On `/admin`, choose **Import CSV**.
Rows without a valid `@agilent.com` email are skipped. Photos and votes are not imported: add photos on `/admin`,
or guests submit the registration form again with the same email and a photo.

## Limits
- Emails are not verified: anyone who knows a registered address could vote as that person, or add their missing photo.
- There is no open/close switch for voting. Export the results at the moment voting ends.
- Screens can lag by up to about 15 seconds.

## Develop locally
```bash
npm install
cp .env.example .env.local
npm run dev    # http://localhost:3000
npm test
```
