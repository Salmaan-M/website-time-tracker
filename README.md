# Website Time Tracker

## Description
This Chrome extension tracks the time you spend on different websites. It records active browsing time per domain and provides periodic popup notifications telling you how long you have been using a particular website.

## Features
- Tracks active time spent on each website separately.
- Ignores system and internal Chrome pages.
- Periodic notifications (e.g., every 10 minutes) with the website favicon and time spent.
- Automatic clearing of stored time data on browser startup and shutdown.
- Stores data locally using Chrome's storage API.
- Robust handling of tab switching, window focus changes, and invalid page tracking.

## Installation
1. Clone or download the repository.
2. Open Chrome and navigate to `chrome://extensions`.
3. Enable Developer Mode (toggle switch top-right).
4. Click "Load unpacked" and select this project folder.
5. The extension will load and begin tracking time on websites.

## Usage
- Click the extension icon to see time spent on various websites.
- Notifications will pop up periodically with cumulative time.
- Time tracking automatically pauses when Chrome loses focus.
- Storage is cleared automatically on browser close or startup for privacy.

## Development
This project uses:
- JavaScript for background scripts and popup UI.
- Chrome Extensions Manifest V3.
- Chrome Storage API for local persistence.
- Chrome Notifications API for alerts.



## Contact
For questions or feedback, please open an issue on GitHub or contact the maintainer.

