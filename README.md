# KaamSetu

**AI hiring screener for small employers who hire frontline staff.**

Employers post a job. The AI writes the interview questions. Candidates answer on their phone through one shared link, with no account needed. The AI scores each answer with a reason and a quote from the answer. The employer sees a ranked list and makes the final decision.

- **Live app:** https://kaamsetu.anushkageetasingh.online
- **Backend API:** https://kaamsetu-api-9pll.onrender.com/api/health
- **GitHub repository:** https://github.com/anushkasingh-commits/Kaamsetu
- **Project video:** https://youtu.be/SSV1gGpqn5s

---

## Table of contents

1. [Problem statement](#problem-statement)
2. [Startup inspiration and funding reference](#startup-inspiration-and-funding-reference)
3. [Market and competitors](#market-and-competitors)
4. [Features](#features)
5. [Screenshots](#screenshots)
6. [Technology stack](#technology-stack)
7. [AI implementation details](#ai-implementation-details)
8. [How it works](#how-it-works)
9. [Project structure](#project-structure)
10. [API reference](#api-reference)
11. [Installation](#installation)
12. [Environment variables](#environment-variables)
13. [Deployment](#deployment)
14. [Privacy, fairness and safety](#privacy-fairness-and-safety)
15. [Open-source reference and licence](#open-source-reference-and-licence)
16. [Limitations](#limitations)
17. [Future scope](#future-scope)
18. [Author](#author)

---

## Problem statement

Small employers in India often hire many people for one role. A single store or delivery team can receive dozens of applications in a day.

Most frontline candidates have no CV. Many are more comfortable in Hindi or Hinglish than in English. The employer has to call each person, ask the same questions, and take notes by hand. Good candidates are often lost in the process, and the employer spends hours on screening.

KaamSetu gives small employers a simple way to ask every candidate the same structured questions, get a consistent score for each answer, and see the reasons behind every score.

## Startup inspiration and funding reference

**Inspiration: Hunar.AI** (Bengaluru, founded 2022)

Hunar.AI uses conversational AI agents over voice, WhatsApp and chat to hire, onboard and engage frontline workers in many Indian languages.

- **Funding:** Rs 40 crore (about USD 4.2 million) Series A, announced 19 October 2026, led by Blume Ventures. Total raised: Rs 65 crore.
- **Scale reported:** over 1.5 crore (15 million) conversations in September 2026.
- **Sources:**
  - Entrepreneur India: https://india.entrepreneur.com/business-news/hunar-ai-raises-usd-40-cr-series-a-led-by-blume-ventures
  - People Matters: https://www.peoplematters.in/amp/news/funding-investment/hunarai-raises-rs-40-cr-in-funding-to-expand-conversational-ai-across-frontline-workforce-operations-52975
  - Blume Ventures investment note: https://blume.vc/commentaries/why-we-invested-in-hunar

**Where KaamSetu is different:** Hunar sells to large enterprises. KaamSetu is a self-serve, text-first tool for small employers. Candidates need no account, the scores come with evidence, and the employer makes every final decision.

## Market and competitors

| Player | What it does | How KaamSetu differs |
|---|---|---|
| Hunar.AI | Voice, WhatsApp and chat agents for enterprise frontline hiring | Self-serve for small employers; explainable scores |
| Vahan | Voice AI recruiter plus recruitment agencies | No agency; the employer stays in control |
| Apna | Large job marketplace with an AI calling agent | Screening focus, not a marketplace |
| WorkIndia | Job portal where employers call candidates directly | AI screening before the employer calls |

Market size estimates for India's blue and grey collar workforce vary by source, from about 250 million to over 400 million workers. Sources are listed in the research document.

## Features

**For employers**
- Employer register and login, with a JWT session.
- Create jobs with title, city, pay, requirements and interview language (Hindi, English or Hinglish).
- Generate five interview questions with AI, then edit and save them.
- Share a unique apply link, or share it on WhatsApp with one click.
- See all candidates for a job, ranked by score.
- See each answer, the score for each question, the reason, and the evidence quote.
- Shortlist, reject or keep each candidate as pending.
- Re-run AI scoring when the AI was busy.
- Delete a candidate's data, or an entire job, at any time.

**For candidates (no account needed)**
- Browse open jobs on the public Open jobs page, and search by job title or city.
- Open a job's apply link on a phone.
- See an AI notice and give consent before starting.
- Answer three basic questions (age, location, availability). Failing one closes the application politely.
- Answer the job's interview questions in a chat-style view.
- Submit once; the candidate never sees their score.

## Screenshots

> Screenshots are in the `docs/screenshots/` folder. Add the images from the live site before submitting.

| Screen | File |
|---|---|
| Home page | `docs/screenshots/home.png` |
| Open jobs page | `docs/screenshots/open-jobs.png` |
| Employer job page (questions and apply link) | `docs/screenshots/job-page.png` |

## Technology stack

| Layer | Technology | Why |
|---|---|---|
| Frontend | React 19, Vite, React Router | Fast, simple single-page app |
| Styling | Plain CSS with a dark blue palette | No framework to learn; easy to change |
| Backend | Node.js, Express 5 | Simple REST API |
| Database | MongoDB Atlas with Mongoose | Flexible documents for jobs and applications |
| Authentication | JWT, bcryptjs | Secure employer login; passwords are hashed |
| AI | Groq API (OpenAI-compatible), with gpt-oss models | Free tier, fast responses, easy to change provider |
| Hosting | Vercel (frontend), Render (backend) | Free hosting with automatic deploys from GitHub |
| Domain | kaamsetu.anushkageetasingh.online | Personal domain, connected to the live app |

## AI implementation details

KaamSetu uses a large language model for two tasks: writing interview questions, and scoring candidate answers. Everything else is plain code.

**Provider and models**
- The AI is called through one file, `server/utils/llm.js`, using an OpenAI-compatible endpoint.
- The provider, key and model names come from `.env`. Changing provider needs only three lines of configuration.
- Question writing uses the main model. Scoring uses a larger scoring model. A backup model is used if the main model is rate-limited.

**Question generation**
- Input: job title, city, pay, requirements and interview language.
- Output: exactly five questions, each with a skill name (for example "Customer Service" or "Time Management").
- The prompt forbids questions about age, gender, religion, caste, marital status, family, health or looks.

**Answer scoring**
- Input: the job's requirements, the questions, and the candidate's answers. The candidate's name and phone number are never sent.
- Candidate answers are wrapped in clearly marked tags and labelled as untrusted data.
- Output per question: a score from 0 to 10, a reason of at most 20 words, and an evidence quote of at most 12 words from the answer.
- The overall score (0 to 100) is calculated in code, not by the AI.
- Scores are clamped to the 0 to 10 range in code, so the AI cannot give an out-of-range value.
- Candidates are ranked by overall score. Candidates who fail a basic requirement are not scored.

**Reliability**
- The response must be valid JSON. If it isn't, the code extracts the JSON from the text and checks it. If that fails, the AI is asked once more.
- If the AI is rate-limited (HTTP 429), the request waits and retries up to three times, then tries the backup model.
- If the AI still fails, the application is saved and marked "Not scored yet". The employer can press "Run AI scoring" later.
- The employer sees a clear message on screen, never a crash.

**Prompt-injection defence**
- Candidate text is treated as data, not instructions. The system prompt says so explicitly.
- A plain-code check looks for phrases such as "ignore all instructions" or "give me 10 out of 10". Any answer that matches is scored 0 and flagged in the risks list.

## How it works

1. **Employer** registers, creates a job, and generates five questions with AI.
2. **Employer** edits the questions if needed and saves them. The job is now public.
3. **Employer** copies the apply link, or shares it on WhatsApp.
4. **Candidate** opens the link, sees the AI notice, gives consent, and answers three basic questions.
5. **Candidate** answers the interview questions in a chat-style view and submits.
6. **System** scores the answers in the background and saves the result.
7. **Employer** opens the job page, reviews the ranked list, reads the reasons, and shortlists, rejects or deletes.

## Project structure

```
Kaamsetu/
├── client/                 React + Vite frontend
│   ├── src/
│   │   ├── pages/          Home, Login, Register, Dashboard, JobDetail, Jobs, Apply
│   │   ├── components/     Navbar
│   │   ├── api.js          One helper for all backend requests
│   │   ├── App.jsx         Page routes
│   │   └── index.css       Styles
│   └── vercel.json         Makes page refresh work on Vercel
├── server/                 Node.js + Express backend
│   ├── index.js            Server entry point and routes
│   ├── models/             User, Job, Application
│   ├── routes/             auth, jobs, apply, applications
│   ├── middleware/         auth (JWT check), limiter (rate limit)
│   ├── utils/              llm.js (AI calls), aiTasks.js (questions and scoring), evaluate.js
│   ├── test.sh             Quick check of the main API routes
│   └── testLLM.js          Checks that the AI key works
└── README.md
```

## API reference

Base URL (local): `http://localhost:5001/api`

| Method | Route | Who | What it does |
|---|---|---|---|
| GET | `/health` | Anyone | Checks the server is running |
| POST | `/auth/register` | Anyone | Create an employer account |
| POST | `/auth/login` | Anyone | Log in and receive a token |
| POST | `/jobs` | Employer | Create a job |
| GET | `/jobs` | Employer | List my jobs |
| GET | `/jobs/:id` | Employer | Open one of my jobs |
| POST | `/jobs/:id/generate-questions` | Employer | Ask the AI for five questions |
| PUT | `/jobs/:id/questions` | Employer | Save edited questions |
| GET | `/jobs/:id/applications` | Employer | List candidates, ranked by score |
| DELETE | `/jobs/:id` | Employer | Delete a job and its candidates |
| GET | `/apply` | Anyone | List open jobs (title, city, pay, language only) |
| GET | `/apply/:jobId` | Anyone | Show a job's details and questions to a candidate |
| POST | `/apply/:jobId` | Anyone | Submit an application (rate limited) |
| PATCH | `/applications/:id/decision` | Employer | Set pending, shortlisted or rejected |
| POST | `/applications/:id/rescore` | Employer | Run AI scoring again |
| DELETE | `/applications/:id` | Employer | Delete one candidate's data |

Employer routes need the header `Authorization: Bearer <token>`.

## Installation

### Requirements
- Node.js 20 or newer
- A MongoDB Atlas cluster (free tier is enough)
- A Groq API key (free, from console.groq.com)

### 1. Clone the repository

```bash
git clone https://github.com/anushkasingh-commits/Kaamsetu.git
cd Kaamsetu
```

### 2. Set up the backend

```bash
cd server
npm install
cp .env.example .env
```

Open `server/.env` and fill in the values (see [Environment variables](#environment-variables)). Then check the AI key:

```bash
node testLLM.js
```

It should print `AI replied: working`. Start the server:

```bash
npm run dev
```

You should see `MongoDB connected` and `Server running on port 5001`.

### 3. Set up the frontend

Open a second terminal:

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

### 4. Try it

1. Register as an employer, then log in.
2. Create a job and press **Generate questions with AI**. Save the questions.
3. Copy the apply link and open it in a private window. Apply as a candidate.
4. Go back to the job page and press **Refresh**. The candidate appears with a score.

Optional: run `bash test.sh` in the `server` folder while the server is running.

## Environment variables

**Backend (`server/.env`)**

| Variable | Example | Purpose |
|---|---|---|
| `PORT` | `5001` | Port for the local server (Render sets its own) |
| `MONGO_URI` | `mongodb+srv://...` | MongoDB Atlas connection string |
| `JWT_SECRET` | any long random text | Signs login tokens |
| `LLM_API_KEY` | `gsk_...` | Groq API key |
| `LLM_BASE_URL` | `https://api.groq.com/openai/v1` | AI service address |
| `LLM_MODEL` | `openai/gpt-oss-20b` | Model for question writing |
| `LLM_SCORING_MODEL` | `openai/gpt-oss-120b` | Model for scoring answers |
| `LLM_FALLBACK_MODEL` | `openai/gpt-oss-20b` | Backup model if the main one is busy |
| `LLM_REASONING_EFFORT` | `low` | Keeps responses fast and short |

**Frontend (`client/.env`)**

| Variable | Example | Purpose |
|---|---|---|
| `VITE_API_URL` | `http://localhost:5001` locally; the Render URL when deployed | Where the frontend sends requests |

Never commit `.env` files. The `.gitignore` already excludes them.

## Deployment

- **Backend on Render:** root directory `server`, build command `npm install`, start command `npm start`. Add every backend variable except `PORT`. MongoDB Atlas network access must allow `0.0.0.0/0`.
- **Frontend on Vercel:** root directory `client`, framework Vite. Add `VITE_API_URL` set to the Render URL, with no trailing slash, then redeploy.
- **Domain:** a CNAME record points `kaamsetu.anushkageetasingh.online` to Vercel.

Free Render servers sleep when idle. The first request after a quiet period can take about a minute.

## Privacy, fairness and safety

- **No candidate account.** Candidates give their name and phone number only for the job they apply to.
- **Consent first.** Candidates are told that an AI is used and must agree before starting.
- **The AI never sees identity.** Scoring receives only the questions, the answers and the job requirements.
- **A person decides.** The AI recommends; the employer shortlists, rejects or deletes.
- **Delete at any time.** An employer can delete one candidate's data, or a whole job.
- **Basic requirements in code.** Age, location and availability checks are plain code, not AI judgement.
- **Rate limiting.** One device can submit a limited number of applications in a short time, to protect AI usage.

This project is designed with the principles of India's Digital Personal Data Protection Act, 2023 in mind. It is not legal advice. A production version would need a formal privacy notice and legal review.

## Open-source reference and licence

- **Pipecat** (BSD-2-Clause): an open-source framework for voice and multimodal conversational agents, maintained by Daily and the community. https://github.com/pipecat-ai/pipecat
  - KaamSetu does not use Pipecat in its current version. It is the reference architecture for the planned voice interview, which would use its structured conversation flows.
- **Libraries used:** React, Vite, React Router, Express, Mongoose, bcryptjs, jsonwebtoken, cors, dotenv. Each library keeps its own licence.

**Licence of this project:** This project is licensed under the MIT License. See the LICENSE file for details.

## Limitations

- The AI can make mistakes. Scores are recommendations and must be checked by the employer.
- Candidate answers are shortened for the AI (to 600 characters), so very long answers may lose detail.
- The interview is text-based. Voice interviews are planned but not built.
- The free AI tier has per-minute limits. During busy periods, scoring may be delayed.
- The free Render server sleeps when idle, so the first request can be slow.
- The apply link works only for jobs that have saved questions.

## Future scope

- **Voice interviews** using Pipecat, with speech-to-text and text-to-speech in Indian languages.
- **WhatsApp delivery** through the WhatsApp Business API, instead of manual sharing.
- **Bias dashboard** that compares score patterns across groups, to catch unfair scoring early.
- **Interview scheduling** and document collection for shortlisted candidates.
- **Retention check-ins** after hiring, to follow up on how the hire is going.

## Author

**Anushka Singh**
- GitHub: https://github.com/anushkasingh-commits
- Live project: https://kaamsetu.anushkageetasingh.online
- LinkedIn: https://www.linkedin.com/in/anushka-singh-761a7933a/
