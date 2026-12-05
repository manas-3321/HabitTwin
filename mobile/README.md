# HabitTwin Mobile (Android)

Native-integrated React Native mobile companion for **HabitTwin**, transforming manual habit logging into automated smartphone telemetry tracking.

## Features

- **Screen Time & App Categorization**: Powered by Android `UsageStatsManager` (`UsageStatsModule.kt`) with user-customizable app categories.
- **Sleep & Physical Activity**: Powered by Android Health Connect (`HealthConnectModule.kt`) with multi-provider deduplication.
- **Smart Study Focus Tracker**: Built-in Pomodoro and deep-work timer with subject tagging.
- **Background & Offline Sync**: Powered by Android `WorkManager` (`HabitTwinSyncWorker.kt`) with persistent offline queueing.
- **Digital Twin & Gemini AI**: Live trajectory projections, What-If simulations, Future Self Letters, and AI coaching.

## Prerequisites & Setup

- Node.js 18+ and npm
- JDK 17 (OpenJDK)
- Android Studio with Android SDK Platform 34 (Build-Tools `34.0.0`)

```bash
cd mobile
npm install
npx react-native run-android
```

To build a debug APK directly:

```bash
cd mobile/android
./gradlew assembleDebug
```
