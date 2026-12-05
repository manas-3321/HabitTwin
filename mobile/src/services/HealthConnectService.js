import { NativeModules, Platform } from 'react-native';

const { HealthConnectModule } = NativeModules;

class HealthConnectService {
  isAvailable() {
    return Platform.OS === 'android' && !!HealthConnectModule;
  }

  async getAvailabilityStatus() {
    if (this.isAvailable()) {
      try {
        return await HealthConnectModule.getAvailabilityStatus();
      } catch (err) {
        console.warn('Error checking Health Connect availability:', err);
        return 'UNAVAILABLE';
      }
    }
    return 'UNAVAILABLE';
  }

  async hasPermissions() {
    if (this.isAvailable()) {
      try {
        return await HealthConnectModule.hasPermissions();
      } catch (err) {
        console.warn('Error checking Health Connect permissions:', err);
        return false;
      }
    }
    return false;
  }

  async openSettings() {
    if (this.isAvailable()) {
      return HealthConnectModule.openHealthConnectSettings();
    }
    return false;
  }

  async getSleepData(daysAgo = 0) {
    if (this.isAvailable()) {
      try {
        const sleep = await HealthConnectModule.getSleepData(daysAgo);
        return {
          ...sleep,
          isNativeData: true,
        };
      } catch (err) {
        console.warn('HealthConnect getSleepData failed:', err);
        throw err;
      }
    }

    // Fallback when Health Connect is not supported on older phone or emulator
    return {
      duration_hours: 7.25,
      sleep_sessions_count: 1,
      sleep_consistency_score: 82.0,
      start_time: new Date(Date.now() - 8 * 3600 * 1000).toISOString(),
      end_time: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
      data_source: 'ESTIMATED',
      isNativeData: false,
    };
  }

  async getActivityData(daysAgo = 0) {
    if (this.isAvailable()) {
      try {
        const activity = await HealthConnectModule.getActivityData(daysAgo);
        return {
          ...activity,
          isNativeData: true,
        };
      } catch (err) {
        console.warn('HealthConnect getActivityData failed:', err);
        throw err;
      }
    }

    // Fallback
    return {
      steps: 7240,
      active_duration_minutes: 40.0,
      calories_burned: 380.0,
      distance_meters: 5100.0,
      workout_types: ['Walking', 'Campus Commute'],
      exercise_sessions: [
        {
          title: 'Morning Walk',
          workout_type: 'Walking',
          duration_minutes: 25.0,
        },
      ],
      data_source: 'ESTIMATED',
      isNativeData: false,
    };
  }
}

export default new HealthConnectService();
