# Party registration, photo voting and live leaderboard

Next.js app on Vercel, with a Google Sheet as the database.

| Page | What it does |
| --- | --- |
| `/register` | Full name, character name, `@agilent.com` email, link to the selfie upload |
| `/` | Email check, photo gallery, one vote per email |
| `/dashboard` | Leaderboard, refreshed every 10 s. Use `/dashboard?scroll` on a big screen |

## Set up (about 15 minutes)

### 1. Google Sheet
1. Open the existing Sheet, then **Extensions > Apps Script**. Replace the contents of `Code.gs` with [`apps-script/Code.gs`](apps-script/Code.gs) and save.
   If the project already has a web app script, make a copy of it first.
2. **Project Settings > Script properties**: add `API_SECRET` with a long random value.
3. **Deploy > New deployment > Web app**. Execute as **Me**, access **Anyone**. Authorise it and copy the URL ending in `/exec`.

The tabs must be named `Form Responses 1` (needs headers containing *Full Name*, *Character*, *Email*, and ideally *Timestamp*, *Selfie*, *Photo URL*)
and `Form Responses 2` (*Email*, *Vote for the Most Popular Character*, *Timestamp*).

After editing the script later, use **Deploy > Manage deployments > Edit > New version**, so the URL stays the same.

### 2. Vercel
Import this GitHub repo at vercel.com/new and add these environment variables before the first deploy:

| Name | Value |
| --- | --- |
| `APPS_SCRIPT_API_URL` | the `/exec` URL |
| `APPS_SCRIPT_SECRET` | same as `API_SECRET` |
| `NEXT_PUBLIC_DROPBOX_UPLOAD_URL` | your Dropbox File Request link |

Changing a variable needs a redeploy.

### 3. Photos (manual step)
A Dropbox File Request does not tell the app which file belongs to whom. For each selfie, in Dropbox choose **Copy link** on the file
and paste it into that person's **Photo URL** cell. Dropbox and Google Drive share links are converted automatically
(a Drive file must be shared as "Anyone with the link"). A folder link will not work. Without a photo, the guest's card shows an initial.

## How votes are counted
- Only registered emails count, and only the first valid vote from each.
- One candidate per email. If someone registered twice, the latest row wins.
- To remove a vote or registration, delete its row in the Sheet.
- Screens can lag the Sheet by up to about 15 seconds.

## Limits
- The email is not verified: anyone who knows a colleague's registered address could vote as them.
- There is no open/close switch for voting. To stop it, archive the deployment under **Deploy > Manage deployments**
  (this also stops the leaderboard, so note the result first).

## Develop locally
```bash
npm install
cp .env.example .env.local
npm run mock   # terminal 1: fake Sheet, voters guest1@agilent.com ... guest6@agilent.com
npm run dev    # terminal 2: http://localhost:3000
npm test
```
