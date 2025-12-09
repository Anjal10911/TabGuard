/**
 * Background service worker: Handles storage and tab events
 */

// Listen for messages from content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'saveText') {
    saveTextData(request.data, sender.tab.id);
    sendResponse({ success: true });
  }
});

/**
 * Save text data with sync fallback
 */
async function saveTextData(data, tabId) {
  try {
    // Get existing saved texts
    const result = await chrome.storage.sync.get('savedTexts');
    let savedTexts = result.savedTexts || {};

    // Add or update the entry
    const key = `${data.url}_${data.timestamp}`;
    savedTexts[key] = {
      ...data,
      tabId: tabId
    };

    // Try to save to sync storage
    try {
      await chrome.storage.sync.set({ savedTexts });
    } catch (syncError) {
      console.warn('Sync storage failed, using local:', syncError);
      // Fallback to local storage
      await chrome.storage.local.set({ savedTexts });
    }

    // Update badge with count
    updateBadge();
  } catch (error) {
    console.error('Error saving text:', error);
  }
}

/**
 * Update badge with number of saved texts
 */
async function updateBadge() {
  try {
    let result = await chrome.storage.sync.get('savedTexts');
    let savedTexts = result.savedTexts;

    if (!savedTexts) {
      result = await chrome.storage.local.get('savedTexts');
      savedTexts = result.savedTexts;
    }

    const count = savedTexts ? Object.keys(savedTexts).length : 0;

    if (count > 0) {
      chrome.action.setBadgeText({ text: count.toString() });
      chrome.action.setBadgeBackgroundColor({ color: '#667eea' });
    } else {
      chrome.action.setBadgeText({ text: '' });
    }
  } catch (error) {
    console.error('Error updating badge:', error);
  }
}

/**
 * Clean up old entries (keep last 50)
 */
async function cleanupOldEntries() {
  try {
    let result = await chrome.storage.sync.get('savedTexts');
    let savedTexts = result.savedTexts;

    if (!savedTexts) {
      result = await chrome.storage.local.get('savedTexts');
      savedTexts = result.savedTexts;
    }

    if (savedTexts && Object.keys(savedTexts).length > 50) {
      const entries = Object.entries(savedTexts)
        .sort((a, b) => b[1].timestamp - a[1].timestamp)
        .slice(0, 50);

      const cleaned = Object.fromEntries(entries);

      try {
        await chrome.storage.sync.set({ savedTexts: cleaned });
      } catch (error) {
        await chrome.storage.local.set({ savedTexts: cleaned });
      }
    }
  } catch (error) {
    console.error('Error cleaning up entries:', error);
  }
}

// Cleanup periodically (every hour)
setInterval(cleanupOldEntries, 60 * 60 * 1000);

// Update badge on startup
updateBadge();

// Update badge when storage changes
chrome.storage.onChanged.addListener(() => {
  updateBadge();
});
