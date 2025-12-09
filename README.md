# TabGuard - Prevent Accidental Tab Closure

A Chrome extension that automatically saves unsaved text when you close a tab, preventing data loss from accidental closures.

## Features

✨ **Smart Text Detection**
- Monitors all input fields and textareas on any webpage
- Automatically saves text when you close a tab
- Configurable minimum text length threshold

💾 **Intelligent Storage**
- Syncs across your devices via Chrome Sync
- Automatic fallback to local storage if sync fails or quota is exceeded
- Keeps last 50 entries to manage storage efficiently

🎨 **Beautiful UI**
- Clean, modern popup interface showing all recovered text
- Preview of saved text with timestamps
- One-click restore, copy, or delete actions

⚙️ **Customizable Settings**
- Adjust autosave debounce delay (500ms - 5000ms)
- Set minimum text length threshold (5 - 100 characters)
- Clear all saved data anytime

## Installation

### Option 1: From Chrome Web Store (Recommended)
Coming soon! Once published, install directly from the Chrome Web Store with one click.

### Option 2: From GitHub (For Developers)
1. Clone this repository:
   ```bash
   git clone https://github.com/yourusername/tabguard
   cd tabguard
   ```
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode" (top right toggle)
4. Click "Load unpacked"
5. Select the `tabguard` folder
6. The extension is now installed!

### Option 3: Manual Installation
1. Download this repository as ZIP
2. Extract the ZIP file
3. Follow steps 2-5 from Option 2 above

## How It Works

1. **Detection**: TabGuard monitors all text input fields and textareas on every page
2. **Debouncing**: Text is saved after you stop typing (configurable delay)
3. **Saving**: When you close a tab, any unsaved text is automatically saved
4. **Storage**: Data is synced to your Chrome account (with local fallback)
5. **Recovery**: Access saved text from the popup, restore to original page, or copy to clipboard

## File Structure

```
tabguard/
├── manifest.json          # Extension configuration
├── background.js          # Service worker for storage management
├── content.js             # Content script for text detection
├── popup.html             # Popup UI
├── popup.css              # Popup styles
├── popup.js               # Popup functionality
├── options.html           # Settings page
├── options.css            # Settings styles
├── options.js             # Settings functionality
├── storage.js             # Storage utility with sync/local fallback
└── README.md              # This file
```

## Configuration

### Autosave Debounce
- **Default**: 1000ms
- **Range**: 500ms - 5000ms
- Lower values save more frequently, higher values reduce storage writes

### Prompt Threshold
- **Default**: 10 characters
- **Range**: 5 - 100 characters
- Text shorter than this won't be saved automatically

## Privacy & Security

- All data is stored locally on your device (or synced via Chrome Sync if enabled)
- No data is sent to external servers
- No tracking or analytics
- You can clear all data anytime from settings

## Troubleshooting

### Text not being saved?
1. Check if the minimum text length threshold is set too high
2. Verify the page allows content scripts (some pages block them)
3. Check Chrome's storage quota hasn't been exceeded

### Restore not working?
1. The original tab must be on the same domain
2. If the page structure changed, copy the text and paste manually
3. Some pages with strict CSP policies may not allow restoration

### Sync not working?
1. Check your Chrome Sync settings
2. TabGuard automatically falls back to local storage
3. You can still access saved text from the popup

## Development

To modify the extension:

1. Edit the relevant files
2. Go to `chrome://extensions/`
3. Click the refresh icon on TabGuard
4. Test your changes

## License

MIT License - Feel free to use and modify for personal use.

## Distribution & Contributing

### Want to Share TabGuard?

**GitHub Setup:**
See [GITHUB_SETUP.md](GITHUB_SETUP.md) for step-by-step instructions to:
- Create a GitHub repository
- Push your code
- Share with others

**Chrome Web Store:**
See [CHROME_STORE_GUIDE.md](CHROME_STORE_GUIDE.md) for:
- Preparing assets (icons, screenshots)
- Writing store listing content
- Submitting for review
- Managing updates

**Branding & Marketing:**
See [BRANDING.md](BRANDING.md) for:
- Brand guidelines
- Marketing copy
- Social media templates
- Screenshot guides

### Contributing

Contributions are welcome! To contribute:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Commit your changes (`git commit -m 'Add amazing feature'`)
5. Push to the branch (`git push origin feature/amazing-feature`)
6. Open a Pull Request

## Support

For issues or feature requests:
1. Check [existing issues](https://github.com/yourusername/tabguard/issues)
2. Create a new issue with:
   - Steps to reproduce
   - Expected vs actual behavior
   - Chrome version
   - Extension version (from manifest.json)
3. Include screenshots if helpful
