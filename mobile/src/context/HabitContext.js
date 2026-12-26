import React, { createContext, useContext, useState, useEffect } from 'react';
import ApiService from '../services/ApiService';
import SyncEngine from '../services/SyncEngine';
import UsageStatsService from '../services/UsageStatsService';
import HealthConnectService from '../services/HealthConnectService';

const HabitContext = createContext({});

export const HabitProvider = ({ children }) => {
  const [dailySummary, setDailySummary] = useState(null);
  const [predictions, setPredictions] = useState(null);
  const [permissions, setPermissions] = useState({
    usage_access_granted: false,
    health_connect_available: true,
    health_connect_granted: false,
    activity_recognition_granted: false,
    notifications_granted: false,
    battery_optimization_exempt: false,
  });
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState(null);
  const [pendingOfflineCount, setPendingOfflineCount] = useState(0);
  const [syncHistory, setSyncHistory] = useState([]);
  const [routineConsistency, setRoutineConsistency] = useState(null);
  const [lastError, setLastError] = useState(null);

  useEffect(() => {
    loadInitialData();

    const unsub = SyncEngine.addSyncListener((status) => {
      setIsSyncing(status.syncing);
      if (status.success) {
        refreshDailySummary();
        refreshPredictions();
        setLastSyncTime(new Date().toLocaleTimeString());
      }
    });

    return () => unsub();
  }, []);

  const loadInitialData = async () => {
    await checkPermissions();
    await refreshDailySummary();
    await refreshPredictions();
    await refreshRoutineConsistency();
    await checkPendingOffline();
    await SyncEngine.configureBackgroundWork();
  };

  const checkPermissions = async () => {
    try {
      const hasUsage = await UsageStatsService.isUsageAccessGranted();
      const hcStatus = await HealthConnectService.getAvailabilityStatus();
      const hasHealth = await HealthConnectService.hasPermissions();

      const perms = {
        usage_access_granted: hasUsage,
        health_connect_available: hcStatus === 'AVAILABLE',
        health_connect_granted: hasHealth,
        activity_recognition_granted: true,
        notifications_granted: true,
        battery_optimization_exempt: false,
      };

      setPermissions(perms);

      // Report permissions to backend
      try {
        await ApiService.updatePermissions(perms);
      } catch {
        // ignore
      }
    } catch (e) {
      console.warn('Error checking permissions:', e);
    }
  };

  const refreshDailySummary = async (dateStr = null) => {
    try {
      const data = await ApiService.getDailySummary(dateStr);
      setDailySummary(data);
      if (data.last_sync_time) {
        setLastSyncTime(new Date(data.last_sync_time).toLocaleTimeString());
      }
    } catch (err) {
      console.warn('Failed to fetch daily summary from backend, using local defaults:', err);
      // Fallback local summary
      setDailySummary((prev) => prev || {
        date: new Date().toISOString().split('T')[0],
        screen_time_hours: 4.8,
        screen_time_source: 'ESTIMATED',
        sleep_hours: 7.2,
        sleep_source: 'ESTIMATED',
        steps: 7200,
        physical_activity_minutes: 40.0,
        activity_source: 'ESTIMATED',
        study_hours: 2.5,
        study_source: 'TRACKED_FOCUS_SESSION',
        daily_spending: 180.0,
        habit_consistency_score: 82.0,
        lifestyle_score: 74.0,
        reliability_index: 75.0,
        top_apps: [
          { package_name: 'com.github.android', app_name: 'GitHub Mobile', category: 'productivity', usage_minutes: 75 },
          { package_name: 'org.coursera.android', app_name: 'Coursera', category: 'education', usage_minutes: 60 },
          { package_name: 'com.instagram.android', app_name: 'Instagram', category: 'social_media', usage_minutes: 55 },
        ],
        recent_study_sessions: [],
      });
    }
  };

  const refreshPredictions = async (horizon = '6_months', whatIf = null) => {
    try {
      const data = await ApiService.getPredictions(horizon, whatIf);
      setPredictions(data);
    } catch (err) {
      console.warn('Prediction refresh warning:', err);
    }
  };

  const checkPendingOffline = async () => {
    const count = await SyncEngine.getPendingOfflineCount();
    setPendingOfflineCount(count);
  };

  const refreshSyncHistory = async (limit = 20) => {
    try {
      const history = await ApiService.getSyncHistory(limit);
      setSyncHistory(Array.isArray(history) ? history : []);
    } catch (err) {
      console.warn('Sync history refresh warning:', err);
    }
  };

  const refreshRoutineConsistency = async (days = 14) => {
    try {
      const data = await ApiService.getRoutineConsistency(days);
      setRoutineConsistency(data);
    } catch (err) {
      console.warn('Routine consistency refresh warning:', err);
    }
  };

  const triggerSync = async () => {
    setIsSyncing(true);
    setLastError(null);
    try {
      await SyncEngine.performFullSync();
      await checkPermissions();
      await refreshDailySummary();
      await refreshPredictions();
      await refreshRoutineConsistency();
      await refreshSyncHistory();
      await checkPendingOffline();
    } catch (e) {
      console.warn('Sync trigger error:', e);
      setLastError(e.message || 'Synchronization failed.');
    } finally {
      setIsSyncing(false);
    }
  };

  const clearError = () => setLastError(null);

  const saveFinancialEntry = async (financialData) => {
    await SyncEngine.savePendingFinancialEntry(financialData);
    await refreshDailySummary();
    await refreshPredictions();
  };

  return (
    <HabitContext.Provider
      value={{
        dailySummary,
        predictions,
        permissions,
        isSyncing,
        lastSyncTime,
        pendingOfflineCount,
        syncHistory,
        routineConsistency,
        lastError,
        clearError,
        saveFinancialEntry,
        refreshDailySummary,
        refreshPredictions,
        refreshSyncHistory,
        refreshRoutineConsistency,
        triggerSync,
        checkPermissions,
      }}
    >
      {children}
    </HabitContext.Provider>
  );
};

export const useHabit = () => useContext(HabitContext);
