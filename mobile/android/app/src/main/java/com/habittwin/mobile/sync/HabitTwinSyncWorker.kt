package com.habittwin.mobile.sync

import android.app.usage.UsageStatsManager
import android.content.Context
import android.content.SharedPreferences
import android.os.Build
import android.provider.Settings
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.permission.HealthPermission
import androidx.health.connect.client.records.*
import androidx.health.connect.client.request.ReadRecordsRequest
import androidx.health.connect.client.time.TimeRangeFilter
import androidx.work.CoroutineWorker
import androidx.work.WorkerParameters
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.time.ZonedDateTime
import java.time.temporal.ChronoUnit
import java.util.Calendar
import java.util.concurrent.TimeUnit

/**
 * HabitTwin Background Sync Worker
 * Operates autonomously under Android WorkManager to harvest daily smartphone
 * lifestyle telemetry, manage offline storage queues, and synchronize
 * structured habit data to the HabitTwin backend.
 */
class HabitTwinSyncWorker(
    private val context: Context,
    workerParams: WorkerParameters
) : CoroutineWorker(context, workerParams) {

    private val httpClient = OkHttpClient.Builder()
        .connectTimeout(15, TimeUnit.SECONDS)
        .readTimeout(20, TimeUnit.SECONDS)
        .build()

    private val prefs: SharedPreferences by lazy {
        context.getSharedPreferences("habittwin_sync_config", Context.MODE_PRIVATE)
    }

    private val offlineQueueFile: File by lazy {
        File(context.filesDir, "habittwin_offline_sync_queue.json")
    }

    override suspend fun doWork(): Result = withContext(Dispatchers.IO) {
        try {
            val backendUrl = prefs.getString("backend_url", "http://10.0.2.2:8000") ?: "http://10.0.2.2:8000"
            val authToken = prefs.getString("auth_token", null)

            val todayDate = LocalDate.now().toString()
            val deviceId = Settings.Secure.getString(context.contentResolver, Settings.Secure.ANDROID_ID) ?: Build.ID
            val deviceModel = "${Build.MANUFACTURER} ${Build.MODEL}".trim()

            // 1. Collect screen time via UsageStatsManager
            val screenTimeJson = collectScreenTime()

            // 2. Collect sleep and activity via Health Connect
            val sleepJson = collectSleep()
            val activityJson = collectActivity()

            // 3. Assemble unified sync payload
            val payload = JSONObject().apply {
                put("date", todayDate)
                put("device_id", deviceId)
                put("device_model", deviceModel)
                put("app_version", "2.0.0")
                put("client_timestamp", Instant.now().toString())
                put("sync_mode", "auto_background")
                if (screenTimeJson != null) put("screen_time", screenTimeJson)
                if (sleepJson != null) put("sleep", sleepJson)
                if (activityJson != null) put("activity", activityJson)
            }

            // 4. Flush any pending offline queue items first
            flushOfflineQueue(backendUrl, authToken)

            // 5. Send current payload
            val success = uploadPayload(backendUrl, authToken, payload)
            if (success) {
                prefs.edit().putString("last_sync_timestamp", Instant.now().toString()).apply()
                Result.success()
            } else {
                // Save to local offline queue for retry when connectivity returns
                enqueueOfflinePayload(payload)
                Result.retry()
            }
        } catch (e: Exception) {
            Result.retry()
        }
    }

    private fun collectScreenTime(): JSONObject? {
        return try {
            val usageStatsManager = context.getSystemService(Context.USAGE_STATS_SERVICE) as? UsageStatsManager
                ?: return null

            val cal = Calendar.getInstance().apply {
                set(Calendar.HOUR_OF_DAY, 0)
                set(Calendar.MINUTE, 0)
                set(Calendar.SECOND, 0)
                set(Calendar.MILLISECOND, 0)
            }
            val startOfDay = cal.timeInMillis
            val endOfDay = System.currentTimeMillis()

            val statsList = usageStatsManager.queryUsageStats(
                UsageStatsManager.INTERVAL_DAILY,
                startOfDay,
                endOfDay
            ) ?: return null

            var totalMs = 0L
            val appUsageArray = JSONArray()

            val pm = context.packageManager
            val sorted = statsList.filter { it.totalTimeInForeground >= 30_000L && it.packageName != context.packageName }
                .sortedByDescending { it.totalTimeInForeground }

            for (stat in sorted) {
                totalMs += stat.totalTimeInForeground
                val appName = try {
                    pm.getApplicationLabel(pm.getApplicationInfo(stat.packageName, 0)).toString()
                } catch (_: Exception) {
                    stat.packageName.substringAfterLast('.')
                }
                appUsageArray.put(JSONObject().apply {
                    put("package_name", stat.packageName)
                    put("app_name", appName)
                    put("usage_minutes", Math.round((stat.totalTimeInForeground / 60_000.0) * 10.0) / 10.0)
                    put("category", "other")
                })
            }

            val totalHours = Math.round((totalMs / 3600000.0) * 100.0) / 100.0

            JSONObject().apply {
                put("total_screen_time_hours", totalHours)
                put("data_source", "AUTOMATIC_USAGE_STATS")
                put("app_usage", appUsageArray)
            }
        } catch (_: Exception) {
            null
        }
    }

    private suspend fun collectSleep(): JSONObject? {
        return try {
            if (!HealthConnectClient.isProviderAvailable(context)) return null
            val client = HealthConnectClient.getOrCreate(context)
            val granted = client.permissionController.getGrantedPermissions()
            if (!granted.contains(HealthPermission.getReadPermission(SleepSessionRecord::class))) return null

            val zone = ZoneId.systemDefault()
            val today = LocalDate.now()
            val windowStart = today.minusDays(1).atTime(18, 0).atZone(zone).toInstant()
            val windowEnd = today.atTime(14, 0).atZone(zone).toInstant()

            val req = ReadRecordsRequest(SleepSessionRecord::class, TimeRangeFilter.between(windowStart, windowEnd))
            val res = client.readRecords(req)
            if (res.records.isEmpty()) return null

            var totalSec = 0L
            var start: Instant? = null
            var end: Instant? = null

            for (session in res.records) {
                totalSec += ChronoUnit.SECONDS.between(session.startTime, session.endTime)
                if (start == null || session.startTime.isBefore(start)) start = session.startTime
                if (end == null || session.endTime.isAfter(end)) end = session.endTime
            }

            JSONObject().apply {
                put("duration_hours", Math.round((totalSec / 3600.0) * 100.0) / 100.0)
                put("start_time", start?.toString())
                put("end_time", end?.toString())
                put("sleep_sessions_count", res.records.size)
                put("data_source", "AUTOMATIC_HEALTH_CONNECT")
            }
        } catch (_: Exception) {
            null
        }
    }

    private suspend fun collectActivity(): JSONObject? {
        return try {
            if (!HealthConnectClient.isProviderAvailable(context)) return null
            val client = HealthConnectClient.getOrCreate(context)
            val granted = client.permissionController.getGrantedPermissions()
            if (!granted.contains(HealthPermission.getReadPermission(StepsRecord::class))) return null

            val zone = ZoneId.systemDefault()
            val today = LocalDate.now()
            val startOfDay = today.atStartOfDay(zone).toInstant()
            val endOfDay = today.atTime(23, 59, 59).atZone(zone).toInstant()

            val filter = TimeRangeFilter.between(startOfDay, endOfDay)
            val stepsRes = client.readRecords(ReadRecordsRequest(StepsRecord::class, filter))
            var totalSteps = 0L
            for (s in stepsRes.records) totalSteps += s.count

            val exRes = client.readRecords(ReadRecordsRequest(ExerciseSessionRecord::class, filter))
            var activeSec = 0L
            for (ex in exRes.records) {
                activeSec += ChronoUnit.SECONDS.between(ex.startTime, ex.endTime)
            }
            var activeMinutes = activeSec / 60.0
            if (activeMinutes < 10.0 && totalSteps > 0) {
                activeMinutes = Math.min(360.0, totalSteps / 100.0)
            }

            JSONObject().apply {
                put("steps", totalSteps.toInt())
                put("active_duration_minutes", Math.round(activeMinutes * 10.0) / 10.0)
                put("data_source", "AUTOMATIC_HEALTH_CONNECT")
            }
        } catch (_: Exception) {
            null
        }
    }

    private fun uploadPayload(backendUrl: String, authToken: String?, payload: JSONObject): Boolean {
        return try {
            val cleanUrl = backendUrl.trimEnd('/') + "/api/mobile/sync"
            val body = payload.toString().toRequestBody("application/json; charset=utf-8".toMediaType())
            val requestBuilder = Request.Builder()
                .url(cleanUrl)
                .post(body)

            if (!authToken.isNullOrEmpty()) {
                requestBuilder.header("Authorization", "Bearer $authToken")
            }

            val response = httpClient.newCall(requestBuilder.build()).execute()
            response.isSuccessful
        } catch (_: Exception) {
            false
        }
    }

    private fun enqueueOfflinePayload(payload: JSONObject) {
        synchronized(this) {
            try {
                val queue = readOfflineQueue()
                queue.put(payload)
                offlineQueueFile.writeText(queue.toString())
            } catch (_: Exception) {}
        }
    }

    private fun readOfflineQueue(): JSONArray {
        return try {
            if (offlineQueueFile.exists()) {
                JSONArray(offlineQueueFile.readText())
            } else {
                JSONArray()
            }
        } catch (_: Exception) {
            JSONArray()
        }
    }

    private fun flushOfflineQueue(backendUrl: String, authToken: String?) {
        synchronized(this) {
            try {
                val queue = readOfflineQueue()
                if (queue.length() == 0) return

                val remaining = JSONArray()
                for (i in 0 until queue.length()) {
                    val item = queue.getJSONObject(i)
                    val ok = uploadPayload(backendUrl, authToken, item)
                    if (!ok) {
                        remaining.put(item)
                    }
                }
                offlineQueueFile.writeText(remaining.toString())
            } catch (_: Exception) {}
        }
    }
}
