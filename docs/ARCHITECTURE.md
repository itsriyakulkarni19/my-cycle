# My Cycle architecture

## Current MVP

The app is local-first. React Native screens call repository functions in `database/db.tsx`. The repository uses SQLite with SQLCipher enabled by the Expo config plugin. The database encryption key is generated on-device and stored in Android SecureStore.

```text
React Native UI
    |
    v
Repository functions (database/db.tsx)
    |
    v
SQLCipher encrypted SQLite
    ^
    |
Encryption key in Android SecureStore
```

## Data model

- `periods`: one row per recorded period start; end date may be unknown.
- `daily_logs`: one row per date; stores optional mood, energy, sleep, symptoms and note.
- `journal_entries`: private dated text entries.

## Cycle estimate

The app calculates the difference between consecutive recorded period start dates. It excludes unusually short or long intervals outside 15–90 days from the average. The next estimate is the latest start date plus the average interval. At least two measured intervals are required before showing an estimate.

This deliberately simple calculation is educational, not clinical. It does not model irregular cycles, medication, pregnancy, postpartum changes, or other health factors.

## Future backend

If cloud sync is added, use authenticated per-user endpoints, TLS, server-side authorization on every record, encryption at rest, key management, audit-safe logs, retention controls and explicit opt-in. Do not add a cloud service merely to store data that can remain on-device.
