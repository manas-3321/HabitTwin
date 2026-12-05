import { NativeModules, Platform } from 'react-native';
import ApiService from './ApiService';
import UsageStatsService from './UsageStatsService';
import HealthConnectService from './HealthConnectService';
import StorageService from './StorageService';
import { API_CONFIG } from '../config/apiConfig';
import { getLocalDateIso } from '../utils/formatters';

const { BackgroundSyncModule } = NativeModules;

class SyncEngine {
  constructor() {
    this.isSyncing = false;
    this.lastSyncTime = null;
    this.syncListeners = new Set();
  }

  addSyncListener(listener) {
    this.syncListeners.add(listener);
    return () => this.syncListeners.delete(listener);
  }

  notifyListeners(status) {
    this.syncListeners.forEach((l) => {
      try {
        l(status);
      } catch (e) {
        console.warn('Sync listener error:', e);
      }
    });
  }

  async configureBackgroundWork() {
    if (Platform.OS === 'android' && BackgroundSyncModule) {
      try {
        const baseUrl = await ApiService.getBaseUrl();
        const token = await ApiService.getAuthToken();
        await BackgroundSyncModule.configureSyncSettings(baseUrl, token);
        await BackgroundSyncModule.schedulePeriodicSync(15);
      } catch (err) {
        console.warn('Failed to configure native WorkManager:', err);
      }
    }
  }

  async performFullSync(dateStr = null) {
    if (this.isSyncing) return { status: 'already_syncing' };
    this.isSyncing = true;
    this.notifyListeners({ syncing: true, phase: 'collecting_telemetry' });

    const targetDate = dateStr || getLocalDateIso();

    try {
      // 1. Collect screen time
      let screenTime = null;
      try {
        const hasUsage = await UsageStatsService.isUsageAccessGranted();
        if (hasUsage) {
          screenTime = await UsageStatsService.getDailyUsageStats(0);
        } else {
          // If no permission, use estimated or null
          screenTime = await UsageStatsService.getDailyUsageStats(0);
          screenTime.data_source = 'ESTIMATED';
        }
      } catch (e) {
        console.warn('Screen time collection warning:', e);
      }

      // 2. Collect sleep & activity from Health Connect
      let sleep = null;
      let activity = null;
      try {
        const hasHealth = await HealthConnectService.hasPermissions();
        if (hasHealth) {
          sleep = await HealthConnectService.getSleepData(0);
          activity = await HealthConnectService.getActivityData(0);
        } else {
          sleep = await HealthConnectService.getSleepData(0);
          sleep.data_source = 'ESTIMATED';
          activity = await HealthConnectService.getActivityData(0);
          activity.data_source = 'ESTIMATED';
        }
      } catch (e) {
        console.warn('Health connect collection warning:', e);
      }

      // 3. Check for any pending study sessions or financial entries
      const savedSessions = (await StorageService.getItem(API_CONFIG.storageKeys.SAVED_STUDY_SESSIONS)) || [];
      const pendingFinancial = (await StorageService.getItem(API_CONFIG.storageKeys.PENDING_FINANCIAL)) || null;

      // 4. Build unified telemetry payload
      const payload = {
        date: targetDate,
        device_id: 'mobile_client_app',
        device_model: Platform.OS === 'android' ? 'Android Device' : 'Mobile Client',
        app_version: '2.0.0',
        client_timestamp: new Date().toISOString(),
        screen_time: screenTime,
        sleep: sleep,
        activity: activity,
        study_sessions: savedSessions.filter((s) => s.start_time.startsWith(targetDate)),
        financial: pendingFinancial,
        sync_mode: 'manual_refresh',
      };

      this.notifyListeners({ syncing: true, phase: 'uploading_to_twin' });

      // 5. Upload to backend
      let result = null;
      try {
        result = await ApiService.syncTelemetry(payload);
        this.lastSyncTime = new Date().toISOString();
        if (pendingFinancial) {
          await StorageService.removeItem(API_CONFIG.storageKeys.PENDING_FINANCIAL);
        }
        await this.flushOfflineQueue();
      } catch (networkErr) {
        console.warn('Backend unreachable, saving to offline queue:', networkErr);
        await this.enqueueOffline(payload);
        result = {
          status: 'queued_offline',
          message: 'Saved locally. Will synchronize once internet connectivity returns.',
          payload,
        };
      }

      this.isSyncing = false;
      this.notifyListeners({ syncing: false, success: true, result });
      return result;
    } catch (fatalErr) {
      this.isSyncing = false;
      this.notifyListeners({ syncing: false, success: false, error: fatalErr.message });
      throw fatalErr;
    }
  }

  async enqueueOffline(payload) {
    const queue = (await StorageService.getItem(API_CONFIG.storageKeys.OFFLINE_QUEUE)) || [];
    // Deduplicate by date
    const filtered = queue.filter((item) => item.date !== payload.date);
    filtered.push(payload);
    await StorageService.setItem(API_CONFIG.storageKeys.OFFLINE_QUEUE, filtered);
  }

  async flushOfflineQueue() {
    const queue = (await StorageService.getItem(API_CONFIG.storageKeys.OFFLINE_QUEUE)) || [];
    if (!queue.length) return;

    const remaining = [];
    for (const item of queue) {
      try {
        await ApiService.syncTelemetry({ ...item, sync_mode: 'offline_catchup' });
      } catch {
        remaining.push(item);
      }
    }
    await StorageService.setItem(API_CONFIG.storageKeys.OFFLINE_QUEUE, remaining);
  }

  async getPendingOfflineCount() {
    const queue = (await StorageService.getItem(API_CONFIG.storageKeys.OFFLINE_QUEUE)) || [];
    return queue.length;
  }

  async savePendingFinancialEntry(financialData) {
    await StorageService.setItem(API_CONFIG.storageKeys.PENDING_FINANCIAL, financialData);
    return this.performFullSync();
  }
}

export default new SyncEngine();
