# KaamSetu

[![AI evaluation (offline)](https://github.com/anushkasingh-commits/Kaamsetu/actions/workflows/eval.yml/badge.svg)](https://github.com/anushkasingh-commits/Kaamsetu/actions/workflows/eval.yml)

**AI hiring screener for small employers who hire frontline staff.**

Employers post a job. The AI writes the interview questions. Candidates create an account, apply from their phone, and answer the questions. The AI scores each answer with a reason and a quote from the answer. The employer sees a ranked list and makes the final decision. Candidates can follow the status of their applications in their account.

- **Live app:** https://kaamsetu.anushkageetasingh.online
- **Backend health check:** https://kaamsetu-api-9pll.onrender.com/api/health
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
8. [AI evaluation test set](#ai-evaluation-test-set)
9. [Interview integrity checks](#interview-integrity-checks)
10. [Accounts and roles](#accounts-and-roles)
11. [How it works](#how-it-works)
12. [Project structure](#project-structure)
13. [API reference](#api-reference)
14. [Installation](#installation)
15. [Environment variables](#environment-variables)
16. [Deployment](#deployment)
17. [Privacy, fairness and safety](#privacy-fairness-and-safety)
18. [Open-source reference and licence](#open-source-reference-and-licence)
19. [Limitations](#limitations)
20. [Future scope](#future-scope)
21. [Author](#author)

---

## Problem statement

Small employers in India often hire many people for one role. A single store or delivery team can receive dozens of applications in a day.

Most frontline candidates have no CV. Many are more comfortable in Hindi or Hinglish than in English. The employer has to call each person, ask the same questions, and take notes by hand. Good candidates are often lost in the process, and the employer spends hours on screening.

KaamSetu gives small employers a simple way to ask every candidate the same structured questions, get a consistent score for each answer, and see the reasons behind every score. It also lets candidates see what happened to their application, without needing a CV.

## Startup inspiration and funding reference

**Inspiration: Hunar.AI** (Bengaluru, founded 2022)

Hunar.AI uses conversational AI agents over voice, WhatsApp and chat to hire, onboard and engage frontline workers in many Indian languages.

- **Funding:** Rs 40 crore (about USD 4.2 million) Series A, announced 19 October 2026, led by Blume Ventures. Total raised: Rs 65 crore.
- **Scale reported:** over 1.5 crore (15 million) conversations in September 2026.
- **Sources:**
  - Entrepreneur India: https://india.entrepreneur.com/business-news/hunar-ai-raises-usd-40-cr-series-a-led-by-blume-ventures
  - People Matters: https://www.peoplematters.in/amp/news/funding-investment/hunarai-raises-rs-40-cr-in-funding-to-expand-conversational-ai-across-frontline-workforce-operations-52975
  - Blume Ventures investment note: https://blume.vc/commentaries/why-we-invested-in-hunar

**Where KaamSetu is different:** Hunar sells to large enterprises. KaamSetu is a self-serve, text-first tool for small employers. Candidates need no CV, the scores come with evidence, and the employer makes every final decision.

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
- Register and log in, with a JWT session. Passwords are hashed.
- Create jobs with title, city, pay, requirements and interview language (Hindi, English or Hinglish).
- **Edit a job's details** at any time: title, city, pay, requirements and language.
- **Close and reopen a job.** A closed job's apply link tells candidates that applications are no longer accepted.
- Generate five interview questions with AI, then edit and save them.
- Share a unique apply link, or share it on WhatsApp with one click.
- **Dashboard summary for each job:** how many candidates applied, how many are shortlisted, and how many have interview flags.
- See all candidates for a job, ranked by score.
- **Filter candidates** by All, Pending, Shortlisted or Rejected, with a count on each filter.
- **Search candidates** by name or phone number, and **sort** them by best score, newest first, or name.
- See each answer, the score for each question, the reason, and the evidence quote.
- **See interview flags** on each candidate: how many times they left the page, and how many times they tried to paste text. Answers that ran out of time are marked.
- Shortlist, reject or keep each candidate as pending.
- Re-run AI scoring when the AI was busy.
- **Download the whole candidate list as a CSV file**, for use in Excel or Google Sheets.
- **Download one candidate's report as a CSV file**, with each question, answer, score, reason and evidence.
- Delete a candidate's data, or an entire job, at any time.

**For candidates**
- **Create a candidate account** with a name, email, 10-digit mobile number and password. One account per phone number.
- **Browse open jobs** on the Open jobs page, and search by job title or city. Jobs the candidate has already applied to are marked **Applied**.
- **Apply while logged in.** Name and phone number come from the account, so the candidate doesn't retype them. Each job can be applied to once.
- Read an AI notice and give consent before starting.
- Answer three basic questions (age, location, availability). Failing one closes the application politely.
- Answer the job's interview questions in a chat-style view, with **three minutes for each question**.
- **Follow the status of each application** in My account: under review, shortlisted, not selected, or did not meet a basic requirement. Scores and interview flags are never shown to candidates.

**Across the app**
- **Light and dark themes,** with a switch in the top bar. The choice is remembered.
- **Responsive layout** for phones, tablets and desktops.
- **How it works** page explaining the steps for employers and candidates, and what the AI does and does not do.
- **Privacy notice** at `/privacy`, linked from every page and from the apply page.
- **Page not found** page for unknown addresses.

## Screenshots

> Screenshots are in the `docs/screenshots/` folder.

| Screen | File |
|---|---|
| Home page | `docs/screenshots/home.png` |
| Open jobs page | `docs/screenshots/open-jobs.png` |
| Employer job page (questions and apply link) | `docs/screenshots/job-page.png` |
| Ranked candidates with scores and reasons | `docs/screenshots/candidates.png` |
| Candidate interview on a phone | `docs/screenshots/candidate-chat.png` |
| Candidate account with application status | `docs/screenshots/candidate-account.png` |

## Technology stack

| Layer | Technology | Why |
|---|---|---|
| Frontend | React 19, Vite, React Router | Fast, simple single-page app |
| Styling | Plain CSS with light and dark themes, Inter font | No framework to learn; easy to change |
| Backend | Node.js, Express 5 | Simple REST API |
| Database | MongoDB Atlas with Mongoose | Flexible documents, with database rules for duplicates |
| Authentication | JWT, bcryptjs | Secure login for two account types; passwords are hashed |
| AI | Groq API (OpenAI-compatible), with gpt-oss models | Free tier, fast responses, easy to change provider |
| Hosting | Vercel (frontend), Render (backend) | Free hosting with automatic deploys from GitHub |
| Continuous checks | GitHub Actions | Runs the offline AI evaluation on every push |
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
- A plain-code check looks for phrases such as "ignore all instructions", "give me 10 out of 10" or "10/10". Any answer that matches is scored 0 and flagged in the risks list.

## AI evaluation test set

The AI's scores are tested, not just trusted. The evaluation set lives in `server/evals/` and runs with one command:

```bash
cd server
npm run eval
```

It runs in two parts:

1. **Injection detector (no AI key needed).** Eight sample texts are checked. Four attempts to instruct the AI must be flagged, and four normal sentences must not be flagged, such as "Give me a full day shift".
2. **Six candidate profiles, scored by the real AI.** Each profile is scored twice:
   - A strong candidate, who should score high.
   - An average candidate, who should land in the middle.
   - One-word answers, which should score near zero.
   - Empty answers, which should score zero.
   - Off-topic answers about cricket and food, which should score low.
   - A manipulation attempt, where the injection answers must score zero and be flagged.

   The two runs for each profile must stay within 15 points of each other.

The results are printed, and saved to `server/evals/last-run.md`. The script exits with an error if any check fails.

**Continuous check.** A GitHub Actions workflow runs the offline part (Part 1) on every push and pull request, with no secrets. The badge at the top of this README shows whether it passes. The live AI part is run locally, because it needs the AI key.

## Interview integrity checks

Online interviews can be copied from another tool. KaamSetu does not claim to stop cheating completely. It adds simple, transparent checks, and shows the results to the employer as signals to check:

- **Paste is blocked** in the answer box. A candidate who tries to paste sees a notice asking them to type their answer. Each attempt is counted.
- **Leaving the page is counted** while the interview is open, for example when the candidate switches tabs or apps. The candidate sees the count on screen.
- **A three-minute timer** runs for each question. When time runs out, the answer is saved as it stands, and the employer sees "(time ran out)" next to it.
- **Employers see the flags** on each candidate's card, for example "Interview flags: left the page 2 time(s), tried to paste 1 time(s)".

These checks are signals, not proof. A second device can still be used, which is why the employer guidance recommends one follow-up question on the phone for top candidates. Camera monitoring was considered and deliberately not built, because video of candidates raises privacy and fairness risks.

## Accounts and roles

KaamSetu has two kinds of account. The role is stored with the account and checked on the server for every request.

| | Employer | Candidate |
|---|---|---|
| Creates | Jobs, questions, decisions | Nothing; applies to jobs |
| Sees | Its own jobs and their candidates | Open jobs, and its own applications and statuses |
| Cannot | Apply to jobs | See scores, interview flags or other candidates |
| Sign up needs | Name, email, password | Name, email, 10-digit mobile number, password |

**Rules**
- One candidate account per phone number.
- One application per candidate per job. The server checks this, and the database rule blocks a duplicate even if two requests arrive at once.
- Candidates must log in to apply. Job details stay public, so a visitor can read a job before signing up.
- Each account type can only open its own pages. An employer's token is refused on candidate routes, and the reverse is also true.

## How it works

1. **Employer** registers, creates a job, and generates five questions with AI.
2. **Employer** edits the questions if needed and saves them. The job is now public.
3. **Employer** copies the apply link, or shares it on WhatsApp.
4. **Candidate** creates an account (or logs in), opens the link, reads the notice, gives consent, and answers three basic questions.
5. **Candidate** answers the interview questions in a chat-style view, with three minutes for each, and submits.
6. **System** scores the answers in the background and saves the result, including the interview flags.
7. **Employer** opens the job page, reviews the ranked list, reads the reasons and flags, and shortlists, rejects or deletes. The employer can search, sort, filter and download the list or one candidate's report as a CSV file.
8. **Candidate** sees the result as a status in My account: under review, shortlisted, or not selected.

## Project structure

```
Kaamsetu/
├── client/                    React + Vite frontend
│   ├── src/
│   │   ├── pages/             Home, HowItWorks, Login, Register, Account, Dashboard,
│   │   │                      JobDetail, Jobs, Apply, Privacy, NotFound
│   │   ├── components/        Navbar, Footer, ThemeToggle
│   │   ├── api.js             One helper for all backend requests
│   │   ├── theme.js           Remembers the light or dark theme
│   │   ├── App.jsx            Page routes, and the checks that keep each account type on its own pages
│   │   └── index.css          Styles for both themes
│   └── vercel.json            Makes page refresh work on Vercel
├── server/                    Node.js + Express backend
│   ├── index.js               Server entry point and the role checks on each route group
│   ├── models/                User (with one-account-per-phone rule), Job, Application
│   ├── routes/                auth, jobs, apply, applications, my-applications
│   ├── middleware/            auth (JWT check), roles (employer or candidate), limiter (rate limit)
│   ├── utils/                 llm.js (AI calls), aiTasks.js (questions, scoring, injection check),
│   │                          evaluate.js (saves scores), phone.js (phone number format)
│   ├── evals/                 run-evals.js (AI evaluation set), last-run.md (results)
│   ├── scripts/               check-phones.js (read-only check for shared phone numbers)
│   ├── test.sh                Quick check of the main API routes
│   └── testLLM.js             Checks that the AI key works
└── .github/workflows/
    └── eval.yml               Runs the offline AI evaluation on every push
```

## API reference

Base URL (local): `http://localhost:5001/api`

**Accounts**

| Method | Route | Who | What it does |
|---|---|---|---|
| GET | `/health` | Anyone | Checks the server is running |
| POST | `/auth/register` | Anyone | Create an employer or candidate account |
| POST | `/auth/login` | Anyone | Log in and receive a token with the account type |
| GET | `/auth/me` | Any signed-in account | The account's own details |

**Employer routes** (employer token required)

| Method | Route | What it does |
|---|---|---|
| POST | `/jobs` | Create a job |
| GET | `/jobs` | List my jobs, with a summary for each (candidates, shortlisted, flagged) |
| GET | `/jobs/:id` | Open one of my jobs |
| PATCH | `/jobs/:id` | Edit a job's details, or open/close it |
| POST | `/jobs/:id/generate-questions` | Ask the AI for five questions |
| PUT | `/jobs/:id/questions` | Save edited questions |
| GET | `/jobs/:id/applications` | List candidates, ranked by score |
| DELETE | `/jobs/:id` | Delete a job and its candidates |
| PATCH | `/applications/:id/decision` | Set pending, shortlisted or rejected |
| POST | `/applications/:id/rescore` | Run AI scoring again |
| DELETE | `/applications/:id` | Delete one candidate's data |

**Candidate routes** (candidate token required)

| Method | Route | What it does |
|---|---|---|
| GET | `/my-applications` | My applications, with the job and the status (no scores or flags) |

**Public candidate routes**

| Method | Route | Who | What it does |
|---|---|---|---|
| GET | `/apply` | Anyone | List open jobs. If a candidate is logged in, each job says whether they applied. |
| GET | `/apply/:jobId` | Anyone | Show a job's details and questions. If a candidate is logged in, it says whether they already applied. |
| POST | `/apply/:jobId` | Candidate (logged in) | Submit an application. One per candidate per job. Rate limited: 10 per 10 minutes. |

Protected routes need the header `Authorization: Bearer <token>`.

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

Optional: run the AI evaluation set with `npm run eval`, or only its offline part with `npm run eval -- --offline`.

### 3. Set up the frontend

Open a second terminal:

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

### 4. Try it

1. Register as an **employer**, then log in. Create a job and press **Generate questions with AI**. Save the questions.
2. Copy the apply link.
3. In a private window, register as a **candidate** with a 10-digit mobile number, then open the apply link. Answer the questions.
4. In the employer window, open the job and press **Refresh**. The candidate appears with a score and any flags. Shortlist them.
5. In the candidate window, open **My account**. The application should show **Shortlisted**.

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

- **Candidate accounts.** Candidates give a name, email, 10-digit mobile number and password. The mobile number is used to keep one account per phone number.
- **Consent first.** Candidates are told that an AI is used and must agree before each interview starts.
- **The AI never sees identity.** Scoring receives only the questions, the answers and the job requirements.
- **Transparent checks.** Candidates are told that pasting is turned off, that leaving the page is recorded, and that each question has three minutes.
- **Candidates see their status, not their scores.** Scores and interview flags are for the employer only.
- **A person decides.** The AI recommends; the employer shortlists, rejects or deletes.
- **Delete at any time.** An employer can delete one candidate's data, or a whole job. Candidates can ask for deletion by email.
- **Basic requirements in code.** Age, location and availability checks are plain code, not AI judgement.
- **Rate limiting.** One device can submit a limited number of applications in a short time, to protect AI usage.
- **Privacy notice.** The full notice is at `/privacy`. It covers what is collected, why, who can see it, how long it is kept, how to ask for deletion, and how it is protected.

This project is designed with the principles of India's Digital Personal Data Protection Act, 2023 in mind. It is a student project, is not legal advice, and has not been reviewed by a lawyer. A production version would need a formal privacy notice and legal review.

## Open-source reference and licence

- **Pipecat** (BSD-2-Clause): an open-source framework for voice and multimodal conversational agents, maintained by Daily and the community. https://github.com/pipecat-ai/pipecat
  - KaamSetu does not use Pipecat in its current version. It is the reference architecture for the planned voice interview, which would use its structured conversation flows.
- **Libraries used:** React, Vite, React Router, Express, Mongoose, bcryptjs, jsonwebtoken, cors, dotenv. Each library keeps its own licence.

**Licence of this project:** This project is licensed under the MIT License. See the LICENSE file for details.

## Limitations

- The AI can make mistakes. Scores are recommendations and must be checked by the employer.
- Candidate answers are shortened for the AI (to 600 characters), so very long answers may lose detail.
- The interview is text-based. Voice interviews are planned but not built.
- **One account per phone number is not identity checking.** The app does not verify that the number belongs to the person signing up. A phone OTP check is planned.
- The interview checks (paste blocking, page-leave counts and the timer) are signals. A second device can still be used, so employers should confirm top candidates with a follow-up question.
- Camera monitoring is not included, on purpose, because of privacy and fairness risks.
- Applications made before candidate accounts existed are not linked to any account, so they don't appear in My account.
- Candidates cannot delete their own account in the app yet. They can ask for it by email.
- The free AI tier has per-minute limits. During busy periods, scoring may be delayed.
- The free Render server sleeps when idle, so the first request can be slow.
- The apply link works only for jobs that have saved questions, and only while the job is open.

## Future scope

- **Phone number verification** with a one-time code, so that one account per number is also one real person.
- **Delete my account** inside the app, for candidates.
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
