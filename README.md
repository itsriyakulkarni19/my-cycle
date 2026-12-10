# My Cycle

**A personal wellness companion.** A premium, privacy-first Android cycle and wellness tracker built with Expo, React Native, TypeScript and an encrypted local SQLite database.

> My Cycle is an educational portfolio project, not a medical device. Cycle estimates are approximate and must not be used for contraception, diagnosis, or medical decisions.

## What's included

- Home dashboard with cycle status and quick actions
- Period logging (start/end dates) and editable cycle history
- Calendar view with recorded period days
- Daily mood, symptoms, energy and sleep logging
- Private journal entries
- Insights based on recorded cycle history
- Settings, data export and delete-all-data controls
- Local-first storage; no account or cloud service required
- SQLCipher-enabled SQLite database with its key stored in Android SecureStore

## Tech stack

- Expo SDK 54 / React Native / TypeScript
- Expo Router
- `expo-sqlite` with SQLCipher enabled
- `expo-secure-store`
- Lucide React Native icons

## Requirements

- Node.js LTS (20 or newer recommended)
- Android Studio + Android SDK
- Java version supported by the installed Android Gradle Plugin
- Android device with USB debugging, or an Android emulator

## Setup

```bash
npm install
npx expo prebuild
npx expo run:android
```

The SQLCipher build requires a native development build. **Expo Go is not supported** for this project because Expo Go does not include the SQLCipher native configuration.

For later development:

```bash
npx expo start --dev-client
```

If you change native plugins or native configuration, rerun:

```bash
npx expo prebuild --clean
npx expo run:android
```

## GitHub

Create an empty GitHub repository named `my-cycle`, then run these commands from this project folder:

```bash
git init
git add .
git commit -m "Initial My Cycle Android app"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/my-cycle.git
git push -u origin main
```

Replace `YOUR-USERNAME` with your GitHub username.

## Project structure

```text
app/                 Screens and navigation
components/          Reusable UI components
constants/           Design tokens
database/            SQLCipher database setup and repository functions
utils/               Date and cycle calculations
types/               Shared TypeScript types
docs/                Architecture and testing notes
```

## Privacy notes

- Data stays on the device in the current version.
- The database is configured for SQLCipher; its random key is stored using Android SecureStore.
- Do not commit real user data, database files, keys, screenshots containing private data, or exported records.
- Device backups and rooted/compromised devices can affect the privacy guarantees of any mobile app. Review Android backup settings before distributing a production build.
- Before real-world release, commission a security review and add a clear privacy policy and consent flow.

## Limitations and next steps

This is a complete **portfolio MVP**, not a clinically validated product. The cycle estimate uses a simple average of recorded cycle lengths and shows a limited-history message until enough data exists. It does not predict ovulation or fertility.

Recommended future work:
1. Add automated tests for date calculations and database operations.
2. Add optional encrypted cloud sync only after a threat model and consent design.
3. Add accessibility checks, localization and screen-reader labels.
4. Add a polished onboarding walkthrough and user research.
5. Prepare a signed release build and privacy documentation.

## License

MIT. See `LICENSE`.
