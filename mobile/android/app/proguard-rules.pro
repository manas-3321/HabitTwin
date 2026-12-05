# HabitTwin Android Release ProGuard Rules
-keep class com.habittwin.mobile.** { *; }

# Keep AndroidX Health Connect & WorkManager reflection classes
-keep class androidx.health.connect.client.** { *; }
-keep class androidx.work.** { *; }

# Keep OkHttp / Kotlin Coroutines
-dontwarn okhttp3.**
-dontwarn okio.**
