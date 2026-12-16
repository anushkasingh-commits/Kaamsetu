# KaamSetu: setup guide

Everything below is run in the Mac Terminal. `~` means your home folder.

## 0. Put the project in place (one time)

Stop any running servers first (press Ctrl+C in their terminal tabs).

```
cd ~/Documents/KaamSetu
cp server/.env /tmp/kaamsetu-env-backup
rm -rf server client
unzip -o ~/Downloads/KaamSetu.zip -d /tmp/ks
cp -R /tmp/ks/KaamSetu/. .
cp /tmp/kaamsetu-env-backup server/.env
ls
```

`ls` must show: `README.md  SETUP.md  VIDEO_NOTES.md  client  server`
Your `.git` folder stays untouched, so GitHub keeps working.

Open **~/Documents/KaamSetu** in your IDE (File, Open Folder). You should see `client` and `server`.

## 1. Fill in server/.env

Open `server/.env`. It must contain these lines (copy from `server/.env.example`):

```
PORT=5001
MONGO_URI=your MongoDB Atlas connection string
JWT_SECRET=any long random text
LLM_API_KEY=your Groq key
LLM_BASE_URL=https://api.groq.com/openai/v1
LLM_MODEL=openai/gpt-oss-20b
LLM_SCORING_MODEL=openai/gpt-oss-120b
LLM_FALLBACK_MODEL=openai/gpt-oss-20b
LLM_REASONING_EFFORT=low
```

Get the free Groq key at console.groq.com (API Keys, Create API Key). Never share it or commit `.env`.

## 2. Install and start the backend (Terminal tab 1)

```
cd ~/Documents/KaamSetu/server
npm install
node testLLM.js
npm run dev
```

- `node testLLM.js` should print `AI replied: working`. If it fails, the message tells you what is wrong (key, model name).
- `npm run dev` should print `MongoDB connected` and `Server running on port 5001`.

## 3. Install and start the frontend (Terminal tab 2)

```
cd ~/Documents/KaamSetu/client
npm install
npm run dev
```

Open http://localhost:5173 in the browser.

## 4. Try it

1. Register as an employer.
2. Create a job, then press "Generate questions with AI".
3. Copy the apply link, open it in a private window (that is the candidate view) and apply.
4. Go back to the job page and press Refresh to see the ranked candidate.

## 5. Optional quick backend check (Terminal tab 3)

```
cd ~/Documents/KaamSetu/server
bash test.sh
```

## 6. Save to GitHub

```
cd ~/Documents/KaamSetu
git status
git add .
git commit -m "Complete KaamSetu app"
git push
```

`git status` must NOT list `.env` or `node_modules`.

## 7. Deploy (do this by Day 3, not on the last day)

### Backend on Render
1. render.com, New, Web Service, connect your GitHub repo.
2. Root Directory: `server`. Build Command: `npm install`. Start Command: `npm start`.
3. Environment variables: add every line from `server/.env` EXCEPT `PORT` (Render sets it).
4. In MongoDB Atlas, Network Access must allow `0.0.0.0/0`.
5. When it is live, open `https://YOUR-RENDER-URL/api/health`. It should show status ok.
   Free Render servers sleep when idle, so the first request can take about a minute.

### Frontend on Vercel
1. vercel.com, Add New, Project, import the same repo.
2. Root Directory: `client`. Framework: Vite (auto detected).
3. Environment variable: `VITE_API_URL` = your Render URL (no slash at the end).
4. Deploy. Open the Vercel link and run the full flow once.

### Your domain
1. In the Vercel project, Settings, Domains, add `kaamsetu.anushkageetasingh.online`.
2. Vercel shows a DNS record (usually a CNAME). Add exactly that record at the company where you bought the domain.
3. Wait a few minutes, then open the subdomain. Add this link to your portfolio.

## Common problems

| Problem | Fix |
|---|---|
| Port 5000 shows 403 on a Mac | AirPlay uses it. Keep PORT=5001 |
| `MongoDB connection failed` | Check the password in MONGO_URI and Atlas Network Access (0.0.0.0/0) |
| Page says "Cannot reach the server" | The backend is not running, or VITE_API_URL is wrong |
| "The AI is busy right now" | Free limit reached for a minute. Wait and press the button again |
| Candidate shows "Not scored yet" | AI was busy. Open the job and press "Run AI scoring" |
| Apply link shows 404 on Vercel | Make sure `client/vercel.json` is in the repo |
