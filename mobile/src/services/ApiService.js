import StorageService from './StorageService';
import { DEFAULT_DEV_API, API_CONFIG } from '../config/apiConfig';

class ApiService {
  constructor() {
    this.baseUrl = DEFAULT_DEV_API;
    this.token = null;
    this.init();
  }

  async init() {
    const savedUrl = await StorageService.getItem(API_CONFIG.storageKeys.API_URL);
    if (savedUrl) {
      this.baseUrl = savedUrl;
    }
    const savedToken = await StorageService.getItem(API_CONFIG.storageKeys.AUTH_TOKEN);
    if (savedToken) {
      this.token = savedToken;
    }
  }

  async setBaseUrl(url) {
    this.baseUrl = url.replace(/\/$/, '');
    await StorageService.setItem(API_CONFIG.storageKeys.API_URL, this.baseUrl);
  }

  async getBaseUrl() {
    const saved = await StorageService.getItem(API_CONFIG.storageKeys.API_URL);
    return saved || this.baseUrl;
  }

  async setAuthToken(token) {
    this.token = token;
    if (token) {
      await StorageService.setItem(API_CONFIG.storageKeys.AUTH_TOKEN, token);
    } else {
      await StorageService.removeItem(API_CONFIG.storageKeys.AUTH_TOKEN);
    }
  }

  async getAuthToken() {
    if (!this.token) {
      this.token = await StorageService.getItem(API_CONFIG.storageKeys.AUTH_TOKEN);
    }
    return this.token;
  }

  async request(endpoint, options = {}) {
    const token = await this.getAuthToken();
    const url = `${this.baseUrl}${endpoint}`;

    const headers = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    };

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), API_CONFIG.timeoutMs);

    try {
      const response = await fetch(url, {
        ...options,
        headers,
        signal: controller.signal,
      });

      clearTimeout(timer);

      if (!response.ok) {
        let errorMsg = `Server error (${response.status})`;
        try {
          const errData = await response.json();
          errorMsg = errData.detail || errorMsg;
        } catch {
          // ignore
        }
        throw new Error(errorMsg);
      }

      return await response.json();
    } catch (err) {
      clearTimeout(timer);
      if (err.name === 'AbortError') {
        throw new Error('Connection timed out. Check backend URL or server status.');
      }
      throw err;
    }
  }

  async requestWithRetry(endpoint, options = {}, attempts = API_CONFIG.retryAttempts) {
    let lastError = null;
    for (let i = 0; i < Math.max(1, attempts); i++) {
      try {
        return await this.request(endpoint, options);
      } catch (err) {
        lastError = err;
        if (i < attempts - 1) {
          await new Promise((resolve) => setTimeout(resolve, 400 * (i + 1)));
        }
      }
    }
    throw lastError;
  }

  // --- Auth Endpoints ---
  async login(email, password) {
    const data = await this.request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (data.token) {
      await this.setAuthToken(data.token);
      await StorageService.setItem(API_CONFIG.storageKeys.USER_DATA, data.user);
    }
    return data;
  }

  async register(name, email, password) {
    const data = await this.request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
    if (data.token) {
      await this.setAuthToken(data.token);
      await StorageService.setItem(API_CONFIG.storageKeys.USER_DATA, data.user);
    }
    return data;
  }

  async getProfile() {
    return this.request('/api/auth/me');
  }

  // --- Mobile Smartphone Endpoints ---
  async getMobileStatus() {
    return this.request('/api/mobile/status');
  }

  async updatePermissions(permissionsPayload) {
    return this.request('/api/mobile/permissions', {
      method: 'POST',
      body: JSON.stringify(permissionsPayload),
    });
  }

  async getDailySummary(dateStr) {
    const query = dateStr ? `?date=${encodeURIComponent(dateStr)}` : '';
    return this.request(`/api/mobile/summary${query}`);
  }

  async syncTelemetry(payload) {
    return this.request('/api/mobile/sync', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async recordStudySession(sessionData) {
    return this.request('/api/mobile/study-session', {
      method: 'POST',
      body: JSON.stringify(sessionData),
    });
  }

  async getStudySessions(dateStr = null) {
    const query = dateStr ? `?date=${encodeURIComponent(dateStr)}` : '';
    return this.request(`/api/mobile/study-sessions${query}`);
  }

  async saveFinancialEntry(dateStr, financialData) {
    return this.syncTelemetry({
      date: dateStr,
      financial: financialData,
      sync_mode: 'manual_refresh',
    });
  }

  async getSyncHistory(limit = 30) {
    return this.request(`/api/mobile/sync-history?limit=${limit}`);
  }

  async getRoutineConsistency(days = 14) {
    return this.request(`/api/mobile/routine-consistency?days=${days}`);
  }

  async getAiInsights(dateStr) {
    const query = dateStr ? `?date=${encodeURIComponent(dateStr)}` : '';
    return this.request(`/api/mobile/ai-insights${query}`, {
      method: 'POST',
    });
  }

  async deleteMobileData() {
    return this.request('/api/mobile/data', {
      method: 'DELETE',
    });
  }

  // --- Prediction & AI Letters ---
  async getPredictions(horizon = '6_months', whatIf = null, monthlyIncome = 15000.0) {
    return this.request('/api/predict', {
      method: 'POST',
      body: JSON.stringify({
        horizon,
        what_if: whatIf,
        monthly_income: monthlyIncome,
      }),
    });
  }

  async getFutureLetter(payload) {
    return this.request('/api/future-letter', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }
}

export default new ApiService();
