# Weight Trend

Android app (React Native, Expo SDK 56) for logging weight and seeing the 7-day average, with home-screen widgets. This file is the source of truth for anyone working on the code, people and agents alike.

## Expo HAS CHANGED

Read the exact versioned docs at https://docs.expo.dev/versions/v56.0.0/ before writing any code.

## Rules

- Weights stay on the phone. No accounts, analytics or network calls. Release builds have no internet permission and cloud backup is off (`app.config.ts`).
- Store kilograms only. Convert in `src/lib/units.ts`, at the edges.
- A day is a local `YYYY-MM-DD` key, one weight per day. Do date maths with `src/lib/dates.ts`.
- Weights typed or deleted by hand always win over Health Connect imports. Deleted days stay as hidden rows so an import cannot bring them back.
- Never change the Android package name or signing key. Either one forces an uninstall, which deletes the user's weights.
- Do not rename `.github/workflows/ci.yml`. Its run count is the build number.

## Where things are

| Path | What it does |
| --- | --- |
| `src/app` | Screens (Expo Router): home, history, one day, settings |
| `src/lib` | Averages, units, dates, chart, storage, Health Connect |
| `src/widget` | Widget drawing, and the task Android runs in the background |
| `app.config.ts` | Permissions, widget sizes, version |
| `scripts/smoke_test.py` | Uses the built APK on an emulator in CI |

Files ending `.android.ts` replace the plain `.ts` file on Android. `storage.web.ts` is for the browser preview only.

Widget components are drawn by Android, not React. They cannot use hooks and need the `'use no memo'` directive. Their names must match `app.config.ts` and `task-handler.ts`.

## Commands

- `npm run check` runs lint, types and tests. It must pass before every commit.
- `npm run web` is a quick browser preview, without widgets or Health Connect.
- `npm run android` builds onto a connected phone or emulator.

## Shipping

The default branch is `master`. Work on a branch, open a pull request and squash-merge once CI passes. Every merge publishes an installable APK as a GitHub release. Plans go in `docs/`.
