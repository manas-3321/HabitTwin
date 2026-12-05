package com.habittwin.mobile.modules

import android.content.Context
import android.content.SharedPreferences
import androidx.work.*
import com.facebook.react.bridge.*
import com.habittwin.mobile.sync.HabitTwinSyncWorker
import java.util.concurrent.TimeUnit

/**
 * HabitTwin WorkManager Native Android Module
 * Controls background periodic synchronization, on-demand sync triggers,
 * and offline sync queue flushes.
 */
class BackgroundSyncModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    private val prefs: SharedPreferences by lazy {
        reactContext.getSharedPreferences("habittwin_sync_config", Context.MODE_PRIVATE)
    }

    private val workManager: WorkManager by lazy {
        WorkManager.getInstance(reactContext)
    }

    override fun getName(): String = "BackgroundSyncModule"

    companion object {
        const val PERIODIC_WORK_TAG = "habittwin_periodic_sync"
        const val IMMEDIATE_WORK_TAG = "habittwin_immediate_sync"
    }

    /**
     * Configures the target backend URL and session token for WorkManager.
     */
    @ReactMethod
    fun configureSyncSettings(backendUrl: String, authToken: String?, promise: Promise) {
        try {
            prefs.edit().apply {
                putString("backend_url", backendUrl)
                if (authToken != null) {
                    putString("auth_token", authToken)
                } else {
                    remove("auth_token")
                }
                apply()
            }
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("CONFIG_FAILED", e.message, e)
        }
    }

    /**
     * Schedules periodic background sync using Android WorkManager.
     * Minimum interval permitted by Android WorkManager is 15 minutes.
     */
    @ReactMethod
    fun schedulePeriodicSync(intervalMinutes: Double, promise: Promise) {
        try {
            val interval = Math.max(15L, intervalMinutes.toLong())

            val constraints = Constraints.Builder()
                .setRequiredNetworkType(NetworkType.CONNECTED)
                .build()

            val periodicRequest = PeriodicWorkRequestBuilder<HabitTwinSyncWorker>(
                interval,
                TimeUnit.MINUTES,
                5, // flex interval
                TimeUnit.MINUTES
            )
                .setConstraints(constraints)
                .addTag(PERIODIC_WORK_TAG)
                .setBackoffCriteria(BackoffPolicy.EXPONENTIAL, 10, TimeUnit.MINUTES)
                .build()

            workManager.enqueueUniquePeriodicWork(
                PERIODIC_WORK_TAG,
                ExistingPeriodicWorkPolicy.UPDATE,
                periodicRequest
            )

            prefs.edit().putBoolean("auto_sync_enabled", true).apply()
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("SCHEDULE_FAILED", e.message, e)
        }
    }

    /**
     * Enqueues an immediate one-time background sync task.
     */
    @ReactMethod
    fun triggerImmediateSync(promise: Promise) {
        try {
            val constraints = Constraints.Builder()
                .setRequiredNetworkType(NetworkType.CONNECTED)
                .build()

            val oneTimeRequest = OneTimeWorkRequestBuilder<HabitTwinSyncWorker>()
                .setConstraints(constraints)
                .addTag(IMMEDIATE_WORK_TAG)
                .setBackoffCriteria(BackoffPolicy.EXPONENTIAL, 30, TimeUnit.SECONDS)
                .build()

            workManager.enqueueUniqueWork(
                IMMEDIATE_WORK_TAG,
                ExistingWorkPolicy.REPLACE,
                oneTimeRequest
            )

            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("SYNC_TRIGGER_FAILED", e.message, e)
        }
    }

    /**
     * Cancels any active periodic background sync jobs.
     */
    @ReactMethod
    fun cancelPeriodicSync(promise: Promise) {
        try {
            workManager.cancelUniqueWork(PERIODIC_WORK_TAG)
            prefs.edit().putBoolean("auto_sync_enabled", false).apply()
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("CANCEL_FAILED", e.message, e)
        }
    }

    /**
     * Returns sync configuration, last sync timestamp, and status.
     */
    @ReactMethod
    fun getSyncStatus(promise: Promise) {
        try {
            val lastSync = prefs.getString("last_sync_timestamp", null)
            val autoEnabled = prefs.getBoolean("auto_sync_enabled", true)
            val backendUrl = prefs.getString("backend_url", "http://10.0.2.2:8000")

            val map = Arguments.createMap().apply {
                putBoolean("auto_sync_enabled", autoEnabled)
                putString("last_sync_timestamp", lastSync)
                putString("backend_url", backendUrl)
            }
            promise.resolve(map)
        } catch (e: Exception) {
            promise.reject("STATUS_ERROR", e.message, e)
        }
    }
}
