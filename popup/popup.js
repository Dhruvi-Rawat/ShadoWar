document.addEventListener("DOMContentLoaded", async () => {
  const statusIndicator = document.getElementById("status-indicator");
  const statusMessage = document.getElementById("status-message");
  const toggleButton = document.getElementById("toggle-protection");

  let isProtectionActive = true;
  chrome.storage.local.get(["protectionActive", "threatCountDate", "threatCountToday"], (result) => {
    isProtectionActive = result.protectionActive !== undefined ? result.protectionActive : true;
    updateUI();

    // Load threat tracker
    const today = new Date().toDateString();
    let count = 0;
    if (result.threatCountDate === today && result.threatCountToday) {
      count = result.threatCountToday;
    }
    document.getElementById("threats-today").textContent = count;
  });

  function updateUI() {
    if (isProtectionActive) {
      statusIndicator.className = "indicator green";
      statusMessage.textContent = "Protection is active.";
      toggleButton.querySelector(".action-button__label").textContent = "Stop Protection";
    } else {
      statusIndicator.className = "indicator yellow";
      statusMessage.textContent = "Protection is inactive.";
      toggleButton.querySelector(".action-button__label").textContent = "Start Protection";
    }
  }

  toggleButton.addEventListener("click", async () => {
    isProtectionActive = !isProtectionActive;
    await chrome.storage.local.set({ protectionActive: isProtectionActive });
    updateUI();
  });

  document.getElementById("refresh-button").addEventListener("click", () => {
    updateUI();
    alert("Status refreshed!");
  });

  document.getElementById("options-button").addEventListener("click", () => {
    chrome.tabs.create({ url: chrome.runtime.getURL("options/options.html") });
  });
});