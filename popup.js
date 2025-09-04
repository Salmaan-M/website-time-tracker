chrome.storage.local.get(null, (data) => {
  const list = document.getElementById("site-list");
  list.innerHTML = '';  // Clear existing list if any

  Object.keys(data).forEach(domain => {
    const time = data[domain];
    // Filter out internal Chrome pages and very small times (less than 1 second)
    if (!domain.startsWith('chrome://') && !domain.startsWith('chrome-extension://') && time > 1000) {
      
      const totalSeconds = Math.floor(time / 1000);
      const minutes = Math.floor(totalSeconds / 60);
      const seconds = totalSeconds % 60;
      
      const li = document.createElement("li");
      li.textContent = `${domain}: ${minutes}m ${seconds}s`;
      list.appendChild(li);
    }
  });

  // Show message if no valid data found
  if (list.children.length === 0) {
    const li = document.createElement("li");
    li.textContent = "No tracked time available yet.";
    list.appendChild(li);
  }
});
