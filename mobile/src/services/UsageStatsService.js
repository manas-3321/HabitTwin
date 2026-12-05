import { NativeModules, Platform } from 'react-native';

const { UsageStatsModule } = NativeModules;

class UsageStatsService {
  isAvailable() {
    return Platform.OS === 'android' && !!UsageStatsModule;
  }

  async isUsageAccessGranted() {
    if (this.isAvailable()) {
      try {
        return await UsageStatsModule.isUsageAccessGranted();
      } catch (err) {
        console.warn('Error checking usage access:', err);
        return false;
      }
    }
    // Web or non-Android fallback
    return false;
  }

  async requestUsageAccess() {
    if (this.isAvailable()) {
      return UsageStatsModule.requestUsageAccess();
    }
    return false;
  }

  async getDailyUsageStats(daysAgo = 0) {
    if (this.isAvailable()) {
      try {
        const stats = await UsageStatsModule.getDailyUsageStats(daysAgo);
        return {
          ...stats,
          isNativeData: true,
        };
      } catch (err) {
        console.warn('Native getDailyUsageStats failed:', err);
        throw err;
      }
    }

    // Fallback when native module is unavailable (e.g., development preview)
    return {
      total_screen_time_hours: 4.8,
      social_media_minutes: 85.0,
      study_app_minutes: 135.0,
      entertainment_minutes: 60.0,
      most_used_app: 'GitHub Mobile',
      data_source: 'ESTIMATED',
      isNativeData: false,
      app_usage: [
        {
          package_name: 'com.github.android',
          app_name: 'GitHub Mobile',
          category: 'productivity',
          usage_minutes: 75.0,
          launch_count: 9,
        },
        {
          package_name: 'org.coursera.android',
          app_name: 'Coursera',
          category: 'education',
          usage_minutes: 60.0,
          launch_count: 3,
        },
        {
          package_name: 'com.instagram.android',
          app_name: 'Instagram',
          category: 'social_media',
          usage_minutes: 55.0,
          launch_count: 14,
        },
        {
          package_name: 'com.google.android.youtube',
          app_name: 'YouTube',
          category: 'entertainment',
          usage_minutes: 40.0,
          launch_count: 5,
        },
      ],
    };
  }

  async setAppCategoryOverride(packageName, category) {
    if (this.isAvailable()) {
      return UsageStatsModule.setAppCategoryOverride(packageName, category);
    }
    return true;
  }

  async getAppCategoryOverrides() {
    if (this.isAvailable()) {
      return UsageStatsModule.getAppCategoryOverrides();
    }
    return {};
  }
}

export default new UsageStatsService();
