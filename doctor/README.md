# @rafeeq/web: clinician and admin dashboard

React + Vite (JavaScript), React Router, Chart.js. English and Arabic with an
instant switch. **All data is demo data** (`src/mocks/demo-clinic.js`); nothing
talks to the API or Supabase yet.

## Run

From the repo root:

```bash
npm install
npm run dev -w @rafeeq/web     # http://localhost:5173
npm run lint -w @rafeeq/web
npm run build -w @rafeeq/web   # production build in apps/web/dist
```

## Demo accounts

| Role        | Email                    | Password  | MFA code |
| ----------- | ------------------------ | --------- | -------- |
| Neurologist | layla.haddad@rafeeq.demo | rafeeq123 | 123456   |
| Admin       | admin@rafeeq.demo        | rafeeq123 | 123456   |

Share codes for "Add patient": `RFQ-2741` (valid), `RFQ-9000` (expired).
Changes (classifications, messages, verifications) last until the page reloads.

## Pages

| Route                                | Who         | What                                                                      |
| ------------------------------------ | ----------- | ------------------------------------------------------------------------- |
| `/sign-in`                           | everyone    | Email + password, then MFA                                                |
| `/patients`                          | neurologist | Patients shared with this doctor; add one with a share code               |
| `/patients/:childId`                 | neurologist | Summary, weekly trend chart, timeline, events to review                   |
| `/patients/:childId/events/:eventId` | neurologist | Sensor readings around an event, caregiver note, ILAE classification      |
| `/patients/:childId/report`          | neurologist | Printable report (browser "Save as PDF")                                  |
| `/review`                            | neurologist | All events waiting for classification                                     |
| `/messages`                          | neurologist | Conversations with caregivers, incl. questions forwarded by the assistant |
| `/admin/verification`                | admin       | Verify or reject neurologist accounts                                     |
| `/admin/knowledge`                   | admin       | Vetted documents for the caregiver assistant                              |
| `/admin/audit`                       | admin       | Audit log                                                                 |

## Folder layout

```
src/
  app.jsx              routes
  components/          layout (sidebar), guards, small UI pieces
  features/<area>/     one folder per area, like apps/mobile
  i18n/                en.js, ar.js, LanguageProvider
  lib/                 session (mock auth), demo-store, clinic helpers, charts
  mocks/demo-clinic.js fictional patients, events, logs, messages
  styles/global.css    colours match the mobile theme
```

## Switching to real data later

Screens only call `useSession()` and `useDemoStore()`. Replace their insides
with Supabase Auth and API calls and the pages stay the same. Route guards only
hide pages; the API must still enforce roles and patient access.
