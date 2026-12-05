package com.habittwin.mobile.modules

import android.app.AppOpsManager
import android.app.usage.UsageEvents
import android.app.usage.UsageStats
import android.app.usage.UsageStatsManager
import android.content.Context
import android.content.Intent
import android.content.SharedPreferences
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.Process
import android.provider.Settings
import com.facebook.react.bridge.*
import java.util.Calendar
import java.util.TimeZone

/**
 * HabitTwin UsageStats Native Android Module
 * Collects total daily screen time, app-wise usage, and category breakdowns
 * via the official Android UsageStatsManager.
 * Strictly adheres to privacy guidelines: zero collection of message contents,
 * keystrokes, or private application data.
 */
class UsageStatsModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    private val prefs: SharedPreferences by lazy {
        reactContext.getSharedPreferences("habittwin_app_categories", Context.MODE_PRIVATE)
    }

    override fun getName(): String = "UsageStatsModule"

    /**
     * Checks whether the user has granted the PACKAGE_USAGE_STATS permission
     * via Android Settings -> Usage Access.
     */
    @ReactMethod
    fun isUsageAccessGranted(promise: Promise) {
        try {
            val appOps = reactContext.getSystemService(Context.APP_OPS_SERVICE) as AppOpsManager
            val mode = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                appOps.unsafeCheckOpNoThrow(
                    AppOpsManager.OPSTR_GET_USAGE_STATS,
                    Process.myUid(),
                    reactContext.packageName
                )
            } else {
                @Suppress("DEPRECATION")
                appOps.checkOpNoThrow(
                    AppOpsManager.OPSTR_GET_USAGE_STATS,
                    Process.myUid(),
                    reactContext.packageName
                )
            }
            promise.resolve(mode == AppOpsManager.MODE_ALLOWED)
        } catch (e: Exception) {
            promise.reject("USAGE_CHECK_ERROR", e.message, e)
        }
    }

    /**
     * Directs the user to Android Settings -> Usage Access screen to grant permission.
     */
    @ReactMethod
    fun requestUsageAccess(promise: Promise) {
        try {
            val intent = Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK
                data = Uri.fromParts("package", reactContext.packageName, null)
            }
            reactContext.startActivity(intent)
            promise.resolve(true)
        } catch (e: Exception) {
            // Fallback to general usage settings if package URI fails
            try {
                val fallbackIntent = Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS).apply {
                    flags = Intent.FLAG_ACTIVITY_NEW_TASK
                }
                reactContext.startActivity(fallbackIntent)
                promise.resolve(true)
            } catch (ex: Exception) {
                promise.reject("USAGE_SETTINGS_FAILED", ex.message, ex)
            }
        }
    }

    /**
     * Retrieves aggregated screen time and app usage stats for a target day (daysAgo: 0 = today).
     */
    @ReactMethod
    fun getDailyUsageStats(daysAgo: Double, promise: Promise) {
        try {
            val usageStatsManager =
                reactContext.getSystemService(Context.USAGE_STATS_SERVICE) as? UsageStatsManager
            if (usageStatsManager == null) {
                promise.reject("SERVICE_UNAVAILABLE", "UsageStatsManager is not available on this device.")
                return
            }

            // Calculate start and end of target day in local timezone
            val cal = Calendar.getInstance().apply {
                add(Calendar.DAY_OF_YEAR, -daysAgo.toInt())
                set(Calendar.HOUR_OF_DAY, 0)
                set(Calendar.MINUTE, 0)
                set(Calendar.SECOND, 0)
                set(Calendar.MILLISECOND, 0)
            }
            val startOfDay = cal.timeInMillis

            val endCal = Calendar.getInstance().apply {
                timeInMillis = startOfDay
                set(Calendar.HOUR_OF_DAY, 23)
                set(Calendar.MINUTE, 59)
                set(Calendar.SECOND, 59)
                set(Calendar.MILLISECOND, 999)
            }
            // For today, cap at current timestamp
            val endOfDay = minOf(endCal.timeInMillis, System.currentTimeMillis())

            val statsList = usageStatsManager.queryUsageStats(
                UsageStatsManager.INTERVAL_DAILY,
                startOfDay,
                endOfDay
            )

            val packageManager = reactContext.packageManager

            // Aggregate by package
            val packageUsageMap = mutableMapOf<String, Long>()
            val packageLaunchMap = mutableMapOf<String, Int>()

            if (statsList != null) {
                for (stat in statsList) {
                    if (stat.totalTimeInForeground > 0) {
                        val current = packageUsageMap.getOrDefault(stat.packageName, 0L)
                        packageUsageMap[stat.packageName] = current + stat.totalTimeInForeground
                    }
                }
            }

            // Also query UsageEvents to compute launch counts where available
            try {
                val events = usageStatsManager.queryEvents(startOfDay, endOfDay)
                val event = UsageEvents.Event()
                while (events.hasNextEvent()) {
                    events.getNextEvent(event)
                    if (event.eventType == UsageEvents.Event.ACTIVITY_RESUMED) {
                        val pkg = event.packageName
                        packageLaunchMap[pkg] = packageLaunchMap.getOrDefault(pkg, 0) + 1
                    }
                }
            } catch (_: Exception) {
                // UsageEvents query can fail on restricted OEM devices; usage time remains valid
            }

            var totalScreenTimeMs = 0L
            var socialMediaMs = 0L
            var educationMs = 0L
            var productivityMs = 0L
            var entertainmentMs = 0L

            val appListArray = Arguments.createArray()

            // Filter out system UI launcher noise and self
            val sortedPackages = packageUsageMap.entries
                .filter { it.key != reactContext.packageName && !isSystemNoise(it.key) && it.value >= 30_000L } // >= 30 seconds
                .sortedByDescending { it.value }

            for (entry in sortedPackages) {
                val pkg = entry.key
                val durationMs = entry.value
                val durationMins = durationMs / 60_000.0
                totalScreenTimeMs += durationMs

                val appName = try {
                    val appInfo = packageManager.getApplicationInfo(pkg, 0)
                    packageManager.getApplicationLabel(appInfo).toString()
                } catch (_: Exception) {
                    pkg.substringAfterLast('.')
                }

                val category = categorizeApp(pkg, appName)
                when (category) {
                    "social_media" -> socialMediaMs += durationMs
                    "education" -> educationMs += durationMs
                    "productivity" -> productivityMs += durationMs
                    "entertainment" -> entertainmentMs += durationMs
                }

                val itemMap = Arguments.createMap().apply {
                    putString("package_name", pkg)
                    putString("app_name", appName)
                    putString("category", category)
                    putDouble("usage_minutes", Math.round(durationMins * 10.0) / 10.0)
                    putInt("launch_count", packageLaunchMap.getOrDefault(pkg, 0))
                }
                appListArray.pushMap(itemMap)
            }

            val totalScreenHours = totalScreenTimeMs / (1000.0 * 60.0 * 60.0)
            val mostUsedApp = sortedPackages.firstOrNull()?.let {
                try {
                    val appInfo = packageManager.getApplicationInfo(it.key, 0)
                    packageManager.getApplicationLabel(appInfo).toString()
                } catch (_: Exception) {
                    it.key.substringAfterLast('.')
                }
            } ?: "None logged"

            val result = Arguments.createMap().apply {
                putDouble("total_screen_time_hours", Math.round(totalScreenHours * 100.0) / 100.0)
                putDouble("social_media_minutes", Math.round((socialMediaMs / 60_000.0) * 10.0) / 10.0)
                putDouble("study_app_minutes", Math.round(((educationMs + productivityMs) / 60_000.0) * 10.0) / 10.0)
                putDouble("entertainment_minutes", Math.round((entertainmentMs / 60_000.0) * 10.0) / 10.0)
                putString("most_used_app", mostUsedApp)
                putString("data_source", "AUTOMATIC_USAGE_STATS")
                putArray("app_usage", appListArray)
                putDouble("start_timestamp", startOfDay.toDouble())
                putDouble("end_timestamp", endOfDay.toDouble())
            }

            promise.resolve(result)
        } catch (e: Exception) {
            promise.reject("USAGE_STATS_QUERY_FAILED", e.message, e)
        }
    }

    /**
     * Categorizes an app package based on known heuristics and user overrides.
     */
    private fun categorizeApp(packageName: String, appName: String): String {
        // 1. User manual override
        val custom = prefs.getString(packageName, null)
        if (!custom.isNullOrEmpty()) {
            return custom
        }

        val lowerPkg = packageName.lowercase()
        val lowerName = appName.lowercase()

        // 2. Education & Learning
        if (lowerPkg.contains("coursera") || lowerPkg.contains("duolingo") || lowerPkg.contains("anki") ||
            lowerPkg.contains("quizlet") || lowerPkg.contains("edx") || lowerPkg.contains("khan") ||
            lowerPkg.contains("udemy") || lowerPkg.contains("canvas") || lowerPkg.contains("blackboard") ||
            lowerName.contains("learn") || lowerName.contains("study") || lowerName.contains("flashcard")
        ) {
            return "education"
        }

        // 3. Productivity & Coding
        if (lowerPkg.contains("github") || lowerPkg.contains("termux") || lowerPkg.contains("notion") ||
            lowerPkg.contains("slack") || lowerPkg.contains("obsidian") || lowerPkg.contains("trello") ||
            lowerPkg.contains("todoist") || lowerPkg.contains("docs.google") || lowerPkg.contains("sheets.google") ||
            lowerPkg.contains("microsoft.office") || lowerPkg.contains("calculator") || lowerPkg.contains("calendar") ||
            lowerName.contains("notes") || lowerName.contains("code") || lowerName.contains("task")
        ) {
            return "productivity"
        }

        // 4. Social Media
        if (lowerPkg.contains("instagram") || lowerPkg.contains("twitter") || lowerPkg.contains("com.twitter") ||
            lowerPkg.contains("tiktok") || lowerPkg.contains("snapchat") || lowerPkg.contains("facebook") ||
            lowerPkg.contains("reddit") || lowerPkg.contains("whatsapp") || lowerPkg.contains("telegram") ||
            lowerPkg.contains("discord") || lowerPkg.contains("threads") || lowerPkg.contains("pinterest")
        ) {
            return "social_media"
        }

        // 5. Entertainment & Media
        if (lowerPkg.contains("youtube") || lowerPkg.contains("netflix") || lowerPkg.contains("spotify") ||
            lowerPkg.contains("twitch") || lowerPkg.contains("primevideo") || lowerPkg.contains("disney") ||
            lowerPkg.contains("hotstar") || lowerPkg.contains("music") || lowerPkg.contains("game") ||
            lowerPkg.contains("supercell") || lowerPkg.contains("epicgames")
        ) {
            return "entertainment"
        }

        return "other"
    }

    private fun isSystemNoise(pkg: String): Boolean {
        return pkg.contains("com.android.systemui") ||
               pkg.contains("com.google.android.apps.nexuslauncher") ||
               pkg.contains("com.sec.android.app.launcher") ||
               pkg.contains("com.android.launcher")
    }

    /**
     * Allows user to re-categorize an application.
     */
    @ReactMethod
    fun setAppCategoryOverride(packageName: String, category: String, promise: Promise) {
        try {
            prefs.edit().putString(packageName, category).apply()
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("PREFS_SAVE_FAILED", e.message, e)
        }
    }

    /**
     * Returns all custom user-defined category overrides.
     */
    @ReactMethod
    fun getAppCategoryOverrides(promise: Promise) {
        try {
            val map = Arguments.createMap()
            for ((k, v) in prefs.all) {
                if (v is String) {
                    map.putString(k, v)
                }
            }
            promise.resolve(map)
        } catch (e: Exception) {
            promise.reject("PREFS_READ_FAILED", e.message, e)
        }
    }
}
