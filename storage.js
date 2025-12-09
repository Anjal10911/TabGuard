/**
 * Storage utility with automatic fallback from sync to local
 */
const StorageManager = {
  /**
   * Set a value with sync fallback
   */
  async set(key, value) {
    try {
      await chrome.storage.sync.set({ [key]: value });
    } catch (error) {
      console.warn('Sync storage failed, falling back to local:', error);
      await chrome.storage.local.set({ [key]: value });
    }
  },

  /**
   * Get a value with fallback
   */
  async get(key) {
    try {
      const result = await chrome.storage.sync.get(key);
      if (result[key] !== undefined) {
        return result[key];
      }
    } catch (error) {
      console.warn('Sync storage read failed, trying local:', error);
    }

    const result = await chrome.storage.local.get(key);
    return result[key];
  },

  /**
   * Get multiple values with fallback
   */
  async getMultiple(keys) {
    try {
      const result = await chrome.storage.sync.get(keys);
      if (Object.keys(result).length > 0) {
        return result;
      }
    } catch (error) {
      console.warn('Sync storage read failed, trying local:', error);
    }

    return await chrome.storage.local.get(keys);
  },

  /**
   * Remove a value from both storages
   */
  async remove(key) {
    try {
      await chrome.storage.sync.remove(key);
    } catch (error) {
      console.warn('Sync storage remove failed:', error);
    }
    await chrome.storage.local.remove(key);
  },

  /**
   * Clear all data
   */
  async clear() {
    try {
      await chrome.storage.sync.clear();
    } catch (error) {
      console.warn('Sync storage clear failed:', error);
    }
    await chrome.storage.local.clear();
  }
};
