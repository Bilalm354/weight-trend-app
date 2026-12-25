# Weight Trend

An Android app for following your weekly weight trend, with home-screen widgets so you can check it without opening the app.

![The app in black and white themes, with its two widgets](docs/screenshots.png)

## Why

Body weight moves up and down from day to day, which makes a single reading easy to misread. Comparing week with week shows the direction you're actually heading.

## What it does

- **Quick daily entry:** starts from your last weight, so most days it's a couple of taps
- **7-day average**, and how it compares with the 7 days before
- **Home-screen widgets:** a wide one with a chart and log button, and a small one with the numbers
- **Goal weight**, editing for past days, kilograms or stone and pounds, black or white theme
- **Health Connect import** for weights from Renpho Health, Garmin Connect and other apps

## Install it on your phone

You need Android 8 or newer.

1. On your phone, download [weight-trend.apk](https://github.com/Bilalm354/weight-trend-app/releases/latest/download/weight-trend.apk).
2. Open the download. If Android asks, allow your browser to install unknown apps, then go back and tap **Install**.
3. To add a widget, press and hold an empty part of your home screen, tap **Widgets** and find **Weight Trend**.

To update, download and install the newest file over the top. Your weights are kept. Uninstalling deletes them.

## Your data

Weights are stored in a database on the phone. The app has no account, no internet permission and is left out of Google's cloud backup. That also means there is no copy if you lose the phone.

Health Connect import is off until you turn it on in Settings. It only reads, when the app opens. It uses the first reading of each day and never replaces a weight you typed in.

## How the numbers work

- The average is the mean of the weights logged in the last 7 days, today included. Missed days are left out, not guessed.
- The weekly change is that average minus the average of the 7 days before.
- When either week has fewer than 4 weights, the app says how many days it is based on.

## Development

You need Node 22. For Android builds you also need JDK 17 and Android Studio. Expo Go won't work, because the widget and Health Connect need native code.

```bash
npm install
npm run web       # quick look in a browser
npm run android   # build onto a connected phone or emulator
npm run check     # lint, types and tests
```

Every pull request is linted, tested, built, and tried on an emulator. Every merge to `master` publishes a new [release](https://github.com/Bilalm354/weight-trend-app/releases).

Releases are signed with the standard React Native development key, so that each one installs over the last. That is fine for installing it yourself, but a Play Store version would need a private key.

See [AGENTS.md](AGENTS.md) for the code layout and rules.

## Licence

See [LICENSE](LICENSE).

---

Built by [Bilal Minhas](https://www.bilalminhas.com).
