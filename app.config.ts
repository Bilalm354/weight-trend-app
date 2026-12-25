import type { ExpoConfig } from 'expo/config';
import type { WithAndroidWidgetsParams } from 'react-native-android-widget';

/** Set by the release workflow. Android only installs an update with a higher number. */
const build = Number(process.env.BUILD_NUMBER ?? 1);
/** Development builds need the network to load code from your computer. Releases do not. */
const isRelease = process.env.APP_RELEASE === '1';

const barlow = './node_modules/@expo-google-fonts/barlow';
const condensed = './node_modules/@expo-google-fonts/barlow-semi-condensed';

const widgets: WithAndroidWidgetsParams = {
  fonts: [
    `${barlow}/500Medium/Barlow_500Medium.ttf`,
    `${barlow}/600SemiBold/Barlow_600SemiBold.ttf`,
    `${condensed}/600SemiBold/BarlowSemiCondensed_600SemiBold.ttf`,
  ],
  widgets: [
    {
      name: 'TrendWide',
      label: 'Weight trend',
      description: '7-day average, weekly change, chart and a log button',
      minWidth: '250dp',
      minHeight: '110dp',
      targetCellWidth: 4,
      targetCellHeight: 2,
      resizeMode: 'horizontal|vertical',
      previewImage: './assets/images/widget-wide.png',
      updatePeriodMillis: 1_800_000,
    },
    {
      name: 'TrendSmall',
      label: 'Weight average',
      description: '7-day average and weekly change',
      minWidth: '110dp',
      minHeight: '110dp',
      targetCellWidth: 2,
      targetCellHeight: 2,
      resizeMode: 'horizontal|vertical',
      previewImage: './assets/images/widget-small.png',
      updatePeriodMillis: 1_800_000,
    },
  ],
};

const config: ExpoConfig = {
  name: 'Weight Trend',
  slug: 'weight-trend',
  version: `1.0.${build}`,
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  scheme: 'weighttrend',
  userInterfaceStyle: 'automatic',
  ios: { bundleIdentifier: 'com.bilalm354.weighttrend' },
  android: {
    package: 'com.bilalm354.weighttrend',
    versionCode: build,
    // Keeps weights out of Google's automatic cloud backup.
    allowBackup: false,
    permissions: [
      'android.permission.health.READ_WEIGHT',
      'android.permission.health.READ_HEALTH_DATA_HISTORY',
    ],
    blockedPermissions: [
      'android.permission.READ_EXTERNAL_STORAGE',
      'android.permission.WRITE_EXTERNAL_STORAGE',
      'android.permission.SYSTEM_ALERT_WINDOW',
      ...(isRelease ? ['android.permission.INTERNET'] : []),
    ],
    adaptiveIcon: {
      backgroundColor: '#0B5FE0',
      foregroundImage: './assets/images/icon-foreground.png',
      monochromeImage: './assets/images/icon-foreground.png',
    },
  },
  web: { output: 'single', favicon: './assets/images/favicon.png' },
  plugins: [
    'expo-router',
    'expo-font',
    'expo-sqlite',
    'expo-status-bar',
    [
      'expo-splash-screen',
      {
        image: './assets/images/splash.png',
        imageWidth: 120,
        backgroundColor: '#FFFFFF',
        dark: { image: './assets/images/splash.png', backgroundColor: '#000000' },
      },
    ],
    // Health Connect needs Android 8 or newer.
    ['expo-build-properties', { android: { minSdkVersion: 26 } }],
    'react-native-health-connect',
    ['react-native-android-widget', widgets],
  ],
  experiments: { typedRoutes: true, reactCompiler: true },
};

export default config;
