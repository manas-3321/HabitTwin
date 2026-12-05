/**
 * HabitTwin Mobile API Configuration
 * Supports Android Emulator (10.0.2.2:8000), Local LAN (e.g. 192.168.1.X:8000),
 * and Cloud Production (https://habittwin.onrender.com).
 */

export const DEFAULT_DEV_API = 'http://10.0.2.2:8000';
export const DEFAULT_PROD_API = 'https://habittwin.onrender.com';

export const BACKEND_PRESETS = [
  { label: 'Android Emulator', url: DEFAULT_DEV_API },
  { label: 'Cloud Production', url: DEFAULT_PROD_API },
];

export const API_CONFIG = {
  timeoutMs: 15000,
  retryAttempts: 3,
  storageKeys: {
    AUTH_TOKEN: 'habittwin_mobile_token',
    USER_DATA: 'habittwin_mobile_user',
    API_URL: 'habittwin_mobile_api_url',
    OFFLINE_QUEUE: 'habittwin_offline_queue',
    CATEGORY_OVERRIDES: 'habittwin_category_overrides',
    SAVED_STUDY_SESSIONS: 'habittwin_study_sessions',
    PENDING_FINANCIAL: 'habittwin_pending_financial',
  },
};
