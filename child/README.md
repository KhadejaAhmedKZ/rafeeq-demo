# Rafeeq mobile app

Expo SDK 57 + React Native, JavaScript. Child and caregiver interfaces.

## Setup

```bash
cd apps/mobile
npm install
npx expo --version      # must print 57.x
cp .env.example .env    # then set EXPO_PUBLIC_ML_API_URL (see below)
```

## Run

```bash
npx expo start          # press w for the browser, or scan the QR code with Expo Go
npx expo start -c       # same, after changing .env (clears the cache)
```

`EXPO_PUBLIC_ML_API_URL` in `.env`:
- browser: `http://localhost:8000`
- phone on the same Wi-Fi: `http://<your-laptop-ip>:8000`
- Android emulator: `http://10.0.2.2:8000`

## Rules

- Run every `npx expo ...` command from `apps/mobile`. If it asks
  "Need to install expo@...", answer **n**: you're in the wrong folder or
  haven't run `npm install`.
- Install Expo packages with `npx expo install <package>` (picks SDK 57 versions).
- Route files in `src/app/` stay thin; real code goes in `src/features/<name>/`.
- Colors, fonts and spacing come from `src/theme/`, never raw values in screens.
- Shared UI lives in `src/components/ui/` (all roles) and `src/components/child/`.
- Every piece of text exists in English and Arabic (`src/i18n/`).

## Structure

```
src/
├── app/                 routes (Expo Router); child area under app/child/
├── features/            one folder per feature
├── components/ui/       Button, Card, Chip, Screen, AppText, ...
├── components/child/    StarBuddy, child tab bar, ComingSoon
├── theme/               colors, typography, spacing
├── i18n/                English + Arabic text
└── lib/                 language context and helpers
```
