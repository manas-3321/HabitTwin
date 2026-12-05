import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Robust JSON-aware key-value storage service with in-memory fallback.
 */
class StorageService {
  constructor() {
    this.memoryStore = {};
  }

  async setItem(key, value) {
    try {
      const serialized = typeof value === 'string' ? value : JSON.stringify(value);
      await AsyncStorage.setItem(key, serialized);
      this.memoryStore[key] = serialized;
    } catch {
      this.memoryStore[key] = typeof value === 'string' ? value : JSON.stringify(value);
    }
  }

  async getItem(key) {
    try {
      const val = await AsyncStorage.getItem(key);
      if (val !== null) {
        try {
          return JSON.parse(val);
        } catch {
          return val;
        }
      }
    } catch {
      // ignore
    }
    const memVal = this.memoryStore[key];
    if (memVal) {
      try {
        return JSON.parse(memVal);
      } catch {
        return memVal;
      }
    }
    return null;
  }

  async removeItem(key) {
    try {
      await AsyncStorage.removeItem(key);
    } catch {
      // ignore
    }
    delete this.memoryStore[key];
  }

  async hasKey(key) {
    const val = await this.getItem(key);
    return val !== null && val !== undefined;
  }

  async mergeObject(key, partialObj) {
    const current = (await this.getItem(key)) || {};
    const merged = { ...(typeof current === 'object' ? current : {}), ...partialObj };
    await this.setItem(key, merged);
    return merged;
  }

  async clear() {
    try {
      await AsyncStorage.clear();
    } catch {
      // ignore
    }
    this.memoryStore = {};
  }
}

export default new StorageService();
