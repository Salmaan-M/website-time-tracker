// background.js

let activeTabId = null;
let activeStartTime = null;
let totalTimeMs = 0;
let lastNotifiedMinutes = 0;

function isValidUrl(url) {
  return url &&
    !url.startsWith('chrome://') &&
    !url.startsWith('chrome-extension://') &&
    !url.startsWith('about:blank');
}

function saveTime(domain, duration) {
  chrome.storage.local.get([domain], (result) => {
    const prev = result[domain] || 0;
    chrome.storage.local.set({ [domain]: prev + duration }, () => {
      console.log(`Saved ${duration} ms for domain ${domain}. Total now: ${prev + duration} ms`);
    });
  });
}

function showNotification(domain, minutes) {
  const iconUrl = `https://s2.googleusercontent.com/s2/favicons?domain=${domain}`;
  chrome.notifications.create({
    type: 'basic',
    iconUrl: iconUrl,
    title: 'Time Usage Alert',
    message: `You have used ${domain} for ${minutes} minutes.`,
    priority: 1
  }, (id) => {
    console.log(`Notification shown: ${id} for ${domain} - ${minutes} minutes`);
  });
}

async function getStoredValue(key, defaultValue) {
  return new Promise(resolve => {
    chrome.storage.local.get([key], result => {
      resolve(result[key] ?? defaultValue);
    });
  });
}

async function setStoredValue(key, value) {
  return new Promise(resolve => {
    chrome.storage.local.set({ [key]: value }, () => {
      console.log(`Stored ${key} with value ${value}`);
      resolve();
    });
  });
}

async function initialize() {
  totalTimeMs = await getStoredValue('totalTimeMs', 0);
  lastNotifiedMinutes = await getStoredValue('lastNotifiedMinutes', 0);
  console.log(`Initialized totalTimeMs: ${totalTimeMs}, lastNotifiedMinutes: ${lastNotifiedMinutes}`);
}

async function recordTime() {
  if (activeTabId === null || activeStartTime === null) {
    console.log('No active tab or start time - skipping recordTime');
    return;
  }

  chrome.tabs.get(activeTabId, async (tab) => {
    if (!tab || !isValidUrl(tab.url)) {
      console.log('Invalid tab or URL:', tab ? tab.url : 'No tab');
      activeStartTime = Date.now();  // Reset start time to avoid huge gaps
      return;
    }

    const now = Date.now();
    const duration = now - activeStartTime;

    if (duration <= 0 || duration > 600000) {  // Max 10 minutes chunk
      console.log(`Ignoring invalid duration: ${duration} ms`);
      activeStartTime = now;  // Reset start time
      return;
    }

    const url = new URL(tab.url);
    saveTime(url.hostname, duration);

    totalTimeMs += duration;
    await setStoredValue('totalTimeMs', totalTimeMs);

    const totalMinutes = Math.floor(totalTimeMs / 60000);
    if (totalMinutes >= lastNotifiedMinutes + 1) {  // Notify every 2 minutes for testing
      lastNotifiedMinutes = totalMinutes;
      await setStoredValue('lastNotifiedMinutes', lastNotifiedMinutes);
      showNotification(url.hostname, totalMinutes);
    }

    activeStartTime = now;
  });
}

// Clear storage on suspend (browser close) or on startup
chrome.runtime.onSuspend.addListener(() => {
  chrome.storage.local.clear(() => {
    console.log('Storage cleared on extension suspend (browser close)');
  });
});

chrome.runtime.onStartup.addListener(() => {
  chrome.storage.local.clear(() => {
    console.log('Storage cleared on browser startup');
  });
});

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.clear(() => {
    console.log('Storage cleared on extension install/update');
  });
});

chrome.runtime.onStartup.addListener(initialize);
chrome.runtime.onInstalled.addListener(initialize);

chrome.tabs.onActivated.addListener((activeInfo) => {
  console.log(`Tab activated: ${activeInfo.tabId}`);
  recordTime();
  activeTabId = activeInfo.tabId;
  activeStartTime = Date.now();
  console.log(`Set activeTabId to ${activeTabId}, activeStartTime to ${activeStartTime}`);
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  console.log(`Tab updated: ${tabId}, status: ${changeInfo.status}`);
  if (tabId === activeTabId && changeInfo.status === 'complete' && isValidUrl(tab.url)) {
    activeStartTime = Date.now();
    console.log(`Reset activeStartTime to ${activeStartTime} for tab ${tabId}`);
  }
});

chrome.windows.onFocusChanged.addListener((windowId) => {
  console.log(`Window focus changed: ${windowId}`);
  recordTime();
  if (windowId === chrome.windows.WINDOW_ID_NONE) {
    activeTabId = null;
    activeStartTime = null;
    console.log('Browser lost focus, cleared activeTabId and activeStartTime');
  } else {
    chrome.tabs.query({active: true, windowId: windowId}, (tabs) => {
      if (tabs.length > 0 && isValidUrl(tabs[0].url)) {
        activeTabId = tabs[0].id;
        activeStartTime = Date.now();
        console.log(`Browser gained focus, set activeTabId to ${activeTabId} and activeStartTime to ${activeStartTime}`);
      }
    });
  }
});
