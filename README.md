# Weight Trend

A phone app for following your weekly weight trend, with an Android home-screen widget planned so you can check it without opening the app.

> **Status: early days.** The project is set up and runs, but the screens are still the Expo starter. Logging, trends and the widget aren't built yet.

## Why

Body weight moves up and down from day to day, which makes a single reading easy to misread. Comparing week with week shows the direction you're actually heading.

## Roadmap

- [x] Expo project with tab navigation, light and dark themes
- [ ] Log a weight
- [ ] Weekly trend view
- [ ] Android home-screen widget

## Stack

Expo 56, React Native 0.85, React 19, TypeScript and Expo Router.

## Run it

```bash
npm install
npm start
```

Then press `a` for Android, `i` for the iOS simulator or `w` for web.

## Where things are

| Path | What's there |
|---|---|
| `src/app` | Screens and navigation (file-based routes) |
| `src/components` | Shared UI |
| `src/constants/theme.ts` | Colours, fonts and spacing |
| `AGENTS.md` | Notes for AI coding agents |

---

Built by [Bilal Minhas](https://www.bilalminhas.com).
