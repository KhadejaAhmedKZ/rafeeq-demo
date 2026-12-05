# Rafeeq: caregiver app (Expo prototype)

A working prototype of the Rafeeq caregiver app for paediatric epilepsy, built with Expo SDK 58 and Expo Router.
The data is sample data (Lina, 7, and her mother Sara), so it can be shown without accounts or a database.

## Run the app

You need:
- [Node.js](https://nodejs.org) LTS on your computer
- **Expo Go** on your phone (App Store / Google Play), updated so it supports **SDK 58**

```bash
npm install
npx expo start
```

Scan the QR code (Camera app on iPhone, Expo Go on Android). Phone and computer must be on the same Wi-Fi;
if they can't see each other, use `npx expo start --tunnel`.

To try it in a browser instead, press `w` after `npx expo start`. Add `?lang=ar` to any page address to open it in Arabic.

## Ask Rafeeq (optional server)

The **Ask Rafeeq** screen answers questions from the verified knowledge base through a small Python server in `rag/`.
Everything else in the app works without it (and emergency questions still get first-aid guidance offline).

```bash
cd rag
py -m pip install -r requirements.txt     # python3 -m pip … on macOS/Linux
copy .env.example .env                    # cp on macOS/Linux, then put your own Gemini API key in .env
py server.py
```

Keep it running while you use the app. The app finds it automatically on the computer running `npx expo start` (port 8000).
See `rag/README.md` for details. **Never commit `rag/.env`**: it holds the API key.

## What's in the app

| Area | What it does |
| --- | --- |
| Home | Lina's status, weekly stats, next medicine, quick actions |
| Insights | Seizures, Medication and Trends: calendar, time of day, durations vs the 5-minute rescue line, adherence, sleep vs seizures, triggers, key insights |
| Learn | Training hub: Module 01 lesson video with EN/AR captions and in-video questions, drag-to-order and safe/unsafe activities, a timed 5-minute drill, quizzes, and three story-based practice scenarios (school, public, night) |
| Messages | Chat with the care team, Ask Rafeeq, and alerts and updates |
| Seizure diary | Log a seizure step by step, with a timer and a recorded or uploaded video |
| Daily journal, reminders, first-aid guide, settings | Mood, sleep and doses; medicine and appointment reminders; consent, alert channels, monitoring, care team |
| Arabic | More → Language (or EN/عربي in Learn) switches the whole app to Arabic, right to left |

The floating Rafeeq orb opens Ask Rafeeq from the main screens.

## Project layout

```
src/
  app/              screens (Expo Router: one file per screen)
    (tabs)/         Home, Insights, Learn, Messages, More (+ Alerts)
  components/       UI pieces, charts, lesson video player, Rafeeq orb
  data/             sample data and in-memory stores
  lib/              Arabic translation (i18n), notifications, voice
  theme.ts          colours and fonts
assets/             images, practice scenes, lesson video
rag/                Ask Rafeeq server (Python) and the knowledge base vectors
```
