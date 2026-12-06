# Rafeeq

Paediatric epilepsy support: caregiver app, clinician dashboard and child app. This repository is a web build
of the team's prototypes, with fictional sample data and no backend.

**Live:** https://khadejaahmedkz.github.io/rafeeq-demo/ (on a laptop the app opens inside a phone; add `?frame=0` to an app address to skip the frame)

| Part | Path | Source |
| --- | --- | --- |
| Phone frame (laptops) | `/` | `pages/index.html`: shows the phone apps inside a phone |
| Welcome, sign-in and child app | `/app/` | `child/` (Expo, by Sosina Terefe) |
| Caregiver app: training and dashboard | `/caregiver/` | `caregiver/` (Expo, by Semhal Desta) |
| Clinician and admin dashboard | `/doctor/` | `doctor/` (React + Vite, by Sosina Terefe) |
| Ask Rafeeq server (RAG) | separate host | `caregiver/rag/` (Python, by Semhal Desta) |
| Database schema | not deployed | `database/` (Prisma, by Semhal Desta) |

## Sample sign-ins

| Who | Details |
| --- | --- |
| Grown-up (opens the caregiver app) | `mama@rafeeq.demo` · `rafeeq123` · code `123456` |
| Child | PIN `1234` (grown-up PIN to leave: `0000`) |
| Neurologist (`/doctor/`) | `layla.haddad@rafeeq.demo` · `rafeeq123` · code `123456` |
| Admin (`/doctor/`) | `admin@rafeeq.demo` · `rafeeq123` · code `123456` |

Messages between the caregiver app and the doctor dashboard are linked: the caregiver app's family appears in
the dashboard as the patient "Lina Saeed". Progress, messages and settings are saved in the browser.

## Build

```bash
(cd caregiver && npm ci) && (cd child && npm install) && (cd doctor && npm install)
scripts/build.sh                 # writes docs/
node scripts/serve.mjs                                                 # http://localhost:4173/rafeeq-demo/
```

Ask Rafeeq calls the server at `https://rafeeq-ask.onrender.com` (set another with `EXPO_PUBLIC_RAFEEQ_RAG_URL`).
If it can't be reached, the suggested questions fall back to pre-written answers from the knowledge base
(`caregiver/src/data/ask-samples.ts`). GitHub Pages serves `docs/`.

## Ask Rafeeq server

`render.yaml` deploys `caregiver/rag` to Render. It needs a Gemini API key (`GEMINI_API_KEY`), set in Render.
Never commit a `.env` file.
