/**
 * Options page script: Handle settings configuration
 */

const debounceInput = document.getElementById('debounceDelay');
const thresholdInput = document.getElementById('promptThreshold');
const debounceValue = document.getElementById('debounceValue');
const thresholdValue = document.getElementById('thresholdValue');
const clearButton = document.getElementById('clearButton');
const statusMessage = document.getElementById('statusMessage');

/**
 * Load saved settings
 */
async function loadSettings() {
  try {
    const result = await chrome.storage.local.get(['debounceDelay', 'promptThreshold']);

    if (result.debounceDelay) {
      debounceInput.value = result.debounceDelay;
      debounceValue.textContent = result.debounceDelay;
    }

    if (result.promptThreshold) {
      thresholdInput.value = result.promptThreshold;
      thresholdValue.textContent = result.promptThreshold;
    }
  } catch (error) {
    console.error('Error loading settings:', error);
  }
}

/**
 * Save settings
 */
async function saveSettings() {
  try {
    const settings = {
      debounceDelay: parseInt(debounceInput.value),
      promptThreshold: parseInt(thresholdInput.value)
    };

    await chrome.storage.local.set(settings);

    // Show success message
    statusMessage.textContent = '✓ Settings saved';
    statusMessage.className = 'status-message success';

    setTimeout(() => {
      statusMessage.textContent = '';
      statusMessage.className = 'status-message';
    }, 3000);
  } catch (error) {
    console.error('Error saving settings:', error);
    statusMessage.textContent = '✗ Error saving settings';
    statusMessage.className = 'status-message error';
  }
}

/**
 * Clear all saved text
 */
async function clearAllData() {
  const confirmed = confirm(
    'Are you sure you want to delete all saved text? This cannot be undone.'
  );

  if (!confirmed) return;

  try {
    // Clear from both storages
    try {
      await chrome.storage.sync.remove('savedTexts');
    } catch (error) {
      console.warn('Could not clear sync storage:', error);
    }

    await chrome.storage.local.remove('savedTexts');

    statusMessage.textContent = '✓ All data cleared';
    statusMessage.className = 'status-message success';

    setTimeout(() => {
      statusMessage.textContent = '';
      statusMessage.className = 'status-message';
    }, 3000);
  } catch (error) {
    console.error('Error clearing data:', error);
    statusMessage.textContent = '✗ Error clearing data';
    statusMessage.className = 'status-message error';
  }
}

// Event listeners
debounceInput.addEventListener('input', (e) => {
  debounceValue.textContent = e.target.value;
  saveSettings();
});

thresholdInput.addEventListener('input', (e) => {
  thresholdValue.textContent = e.target.value;
  saveSettings();
});

clearButton.addEventListener('click', clearAllData);

// Load settings on page load
loadSettings();
