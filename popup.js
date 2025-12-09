/**
 * Popup script: Display saved texts with restore, delete, and copy options
 */

const emptyState = document.getElementById('empty-state');
const entriesContainer = document.getElementById('entries-container');

/**
 * Format timestamp to readable format
 */
function formatTime(timestamp) {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now - date;

  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;

  return date.toLocaleDateString();
}

/**
 * Show toast notification
 */
function showToast(message) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = 'slideOut 0.3s ease forwards';
    setTimeout(() => toast.remove(), 300);
  }, 2000);
}

/**
 * Load and display saved texts
 */
async function loadEntries() {
  try {
    // Try sync storage first
    let result = await chrome.storage.sync.get('savedTexts');
    let savedTexts = result.savedTexts;

    // Fallback to local storage
    if (!savedTexts) {
      result = await chrome.storage.local.get('savedTexts');
      savedTexts = result.savedTexts;
    }

    if (!savedTexts || Object.keys(savedTexts).length === 0) {
      emptyState.style.display = 'flex';
      entriesContainer.style.display = 'none';
      return;
    }

    emptyState.style.display = 'none';
    entriesContainer.style.display = 'block';
    entriesContainer.innerHTML = '';

    // Sort by timestamp (newest first)
    const entries = Object.entries(savedTexts)
      .sort((a, b) => b[1].timestamp - a[1].timestamp);

    entries.forEach(([key, data]) => {
      const entry = createEntryElement(key, data);
      entriesContainer.appendChild(entry);
    });
  } catch (error) {
    console.error('Error loading entries:', error);
    emptyState.style.display = 'flex';
  }
}

/**
 * Create entry element
 */
function createEntryElement(key, data) {
  const entry = document.createElement('div');
  entry.className = 'entry';

  const preview = data.text.substring(0, 150);
  const hasMore = data.text.length > 150;

  entry.innerHTML = `
    <div class="entry-header">
      <div class="entry-title">${escapeHtml(data.title || 'Untitled')}</div>
      <div class="entry-timestamp">${formatTime(data.timestamp)}</div>
    </div>
    <a class="entry-url" href="${escapeHtml(data.url)}" target="_blank" title="${escapeHtml(data.url)}">
      ${escapeHtml(data.url.substring(0, 60))}${data.url.length > 60 ? '...' : ''}
    </a>
    <div class="entry-preview">${escapeHtml(preview)}${hasMore ? '...' : ''}</div>
    <div class="entry-actions">
      <button class="btn btn-copy" data-key="${key}">📋 Copy</button>
      <button class="btn btn-restore" data-key="${key}">✓ Restore</button>
      <button class="btn btn-delete" data-key="${key}">🗑️ Delete</button>
    </div>
  `;

  // Copy button
  entry.querySelector('.btn-copy').addEventListener('click', () => {
    navigator.clipboard.writeText(data.text).then(() => {
      showToast('Copied to clipboard!');
    });
  });

  // Restore button
  entry.querySelector('.btn-restore').addEventListener('click', () => {
    restoreText(data);
  });

  // Delete button
  entry.querySelector('.btn-delete').addEventListener('click', () => {
    deleteEntry(key);
  });

  return entry;
}

/**
 * Restore text to the original tab
 */
async function restoreText(data) {
  try {
    // Find the tab with matching URL
    const tabs = await chrome.tabs.query({ url: new URL(data.url).origin + '/*' });
    let targetTab = tabs.find((tab) => tab.url === data.url);

    if (!targetTab) {
      // If exact tab not found, open it
      targetTab = await chrome.tabs.create({ url: data.url });
    }

    // Activate the tab
    await chrome.tabs.update(targetTab.id, { active: true });

    // Send restore message to content script
    setTimeout(() => {
      chrome.tabs.sendMessage(targetTab.id, {
        action: 'restoreText',
        text: data.text
      }).then(() => {
        showToast('Text restored!');
      }).catch((error) => {
        console.warn('Could not restore to tab:', error);
        showToast('Text copied to clipboard (tab may need refresh)');
        navigator.clipboard.writeText(data.text);
      });
    }, 500);
  } catch (error) {
    console.error('Error restoring text:', error);
    showToast('Error restoring text');
  }
}

/**
 * Delete an entry
 */
async function deleteEntry(key) {
  try {
    let result = await chrome.storage.sync.get('savedTexts');
    let savedTexts = result.savedTexts;

    if (!savedTexts) {
      result = await chrome.storage.local.get('savedTexts');
      savedTexts = result.savedTexts;
    }

    if (savedTexts) {
      delete savedTexts[key];

      try {
        await chrome.storage.sync.set({ savedTexts });
      } catch (error) {
        await chrome.storage.local.set({ savedTexts });
      }

      loadEntries();
      showToast('Entry deleted');
    }
  } catch (error) {
    console.error('Error deleting entry:', error);
  }
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Load entries on popup open
loadEntries();

// Listen for storage changes
chrome.storage.onChanged.addListener(() => {
  loadEntries();
});
