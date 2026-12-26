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

## Required Android Permissions

| Permission | API / Subsystem | Purpose |
|---|---|---|
| `PACKAGE_USAGE_STATS` | UsageStatsManager | Measure daily screen time and foreground app categories (read-only) |
| `health.READ_SLEEP` | Health Connect | Read sleep sessions from supported wearables/apps |
| `health.READ_STEPS` | Health Connect | Read daily step counts with multi-source deduplication |
| `health.READ_EXERCISE` | Health Connect | Read active exercise durations and workout types |
| `health.READ_TOTAL_CALORIES_BURNED` | Health Connect | Read energy expenditure for workouts |
| `health.READ_DISTANCE` | Health Connect | Read distance covered during activity |
| `INTERNET` / `ACCESS_NETWORK_STATE` | Network | Synchronize telemetry with HabitTwin FastAPI backend |
| `POST_NOTIFICATIONS` | Android 13+ | Notify when study Pomodoro timers complete |

## Physical-Device Testing Checklist

1. Enable USB debugging and verify device via `adb devices`.
2. Set your PC LAN IP (`http://<LAN_IP>:8000`) under **Sensors -> Privacy & Wipe -> Backend Server Connection**.
3. Grant **Usage Access** in Android Settings and verify app duration & launch counts on Screen Time screen.
4. Grant **Health Connect** permissions and verify sleep and step records sync with `AUTOMATIC_HEALTH_CONNECT` badges.
5. Complete a Pomodoro session and verify `/api/mobile/study-session` updates daily study hours.
6. Toggle Airplane Mode, trigger **Sync Now**, restore connectivity, and confirm WorkManager flushes the offline queue without duplicates.

## Troubleshooting & Platform Notes

- **Android Emulator Networking**: Use `http://10.0.2.2:8000` to reach the FastAPI server running on the host machine.
- **Health Connect on Android 9–13**: Install the standalone Google Health Connect app from the Play Store (built-in on Android 14+).
- **OEM Battery Optimization**: Some OEM ROMs (MIUI, ColorOS, OneUI) delay `WorkManager` background jobs unless battery optimization is set to Unrestricted for HabitTwin.
- **Sleep Data Availability**: Phones without a wearable or compatible sleep tracker connected to Health Connect will report no `SleepSessionRecord`s and display `[Estimated]` or manual fallback values.

## Metric Provenance Badges

Every metric displayed on the mobile dashboard clearly labels how it was collected:

- `AUTOMATIC_USAGE_STATS` — Collected automatically from Android `UsageStatsManager`
- `AUTOMATIC_HEALTH_CONNECT` — Read automatically from Android Health Connect (with multi-wearable deduplication)
- `TRACKED_FOCUS_SESSION` — Logged via the in-app Pomodoro / deep-work study timer
- `MANUAL_ENTRY` — Explicitly entered by the user (e.g., daily spending / allowance)
- `ESTIMATED` — Fallback estimate shown when permissions or wearable records are not yet available
