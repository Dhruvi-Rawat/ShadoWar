importScripts('config.js');

// Function to check URL with VirusTotal via secure backend proxy
async function checkUrlWithVirusTotal(url) {
  console.log(`Checking URL with Shadowar VT Proxy: ${url}`);
  try {
    const apiResponse = await fetch(SHADOWAR_CONFIG.vtProxyUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${SHADOWAR_CONFIG.API_TOKEN}`
      },
      body: JSON.stringify({ url: url })
    });

    if (!apiResponse.ok) {
      console.error('VirusTotal proxy submission failed:', apiResponse.statusText);
      return null;
    }

    const { status, data } = await apiResponse.json();
    if (status !== 'success') return null;

    // Simplified assumption: the proxy response contains VT stats directly if processed,
    // though our python proxy passes native VT 'data'. 
    // Usually extension will just rely on heuristic / predict endpoint entirely now.
    const stats = (data && data.attributes && data.attributes.stats) || {};
    return stats.malicious > 0 ? "malicious" : stats.suspicious > 0 ? "suspicious" : "safe";
  } catch (error) {
    console.error('Error checking URL with VirusTotal proxy:', error);
    return null;
  }
}

// Function to track daily threats
async function incrementThreatCount() {
  const today = new Date().toDateString();
  const result = await chrome.storage.local.get(["threatCountDate", "threatCountToday"]);
  let count = result.threatCountToday || 0;

  if (result.threatCountDate === today) {
    count++;
  } else {
    count = 1;
  }

  await chrome.storage.local.set({ threatCountDate: today, threatCountToday: count });
  console.log(`Threat count incremented to ${count} for ${today}`);
}

// Function to add a blocking rule for a URL
async function blockUrl(url) {
  console.log(`Blocking malicious URL: ${url}`);

  // Generate a unique integer ID for the rule — keep it within safe DNR range
  const ruleId = (Date.now() % 1000000) + 1; // Modulo to stay within safe int range
  console.log(`Generated rule ID: ${ruleId}`);

  const rule = {
    id: ruleId,
    priority: 1,
    action: { type: "block" },
    condition: {
      urlFilter: url.replace(/https?:\/\//, ""), // Remove protocol
      resourceTypes: ["main_frame"] // Block only main frame requests
    }
  };

  try {
    // Add the rule dynamically
    await chrome.declarativeNetRequest.updateDynamicRules({
      addRules: [rule],
      removeRuleIds: [ruleId] // Ensure no duplicate rules
    });
    console.log(`Successfully blocked URL: ${url}`);
  } catch (error) {
    console.error('Error adding blocking rule:', error);
  }
}

async function callHeuristicEngine(url) {
  try {
    const response = await fetch(SHADOWAR_CONFIG.predictUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${SHADOWAR_CONFIG.API_TOKEN}`
      },
      body: JSON.stringify({ url: url })
    });

    if (response.ok) {
      const data = await response.json();
      return data.prediction === "malicious";
    }
  } catch (error) {
    console.log("Detection Engine offline or unreachable:", error);
  }
  return false;
}


const loadingCache = new Set(); // Prevent infinite loops
const sessionExpiryTime = 1000 * 60 * 60 * 2; // 2 hour cache

chrome.webNavigation.onBeforeNavigate.addListener(async (details) => {
  try {
    if (details.frameId !== 0) return; // Only main_frame requests
    const url = details.url;

    // Let extension pages load
    if (url.startsWith("chrome-extension://") || url.startsWith("chrome://")) return;

    let domain = "";
    try { domain = new URL(url).hostname; } catch (e) { return; }

    // Avoid scanning if currently loading it
    if (loadingCache.has(url)) return;

    const result = await chrome.storage.local.get(["protectionActive", "whitelist", "blacklist", "safelistCache"]);
    if (result.protectionActive === false) return; // Skip if disabled

    // ── BLACKLIST CHECK FIRST (highest priority) ──────────────────────
    const blacklist = result.blacklist || [];
    if (blacklist.includes(domain)) {
      console.log(`[SHADOWAR] Blacklisted domain detected: ${domain}`);
      await blockUrl(url);
      await incrementThreatCount();
      chrome.tabs.update(details.tabId, {
        url: chrome.runtime.getURL(`blocked.html?url=${encodeURIComponent(url)}&severity=malicious`)
      });
      return;
    }

    // ── WHITELIST CHECK ───────────────────────────────────────────────
    const whitelist = result.whitelist || [];
    if (whitelist.includes(domain)) {
      // Add to safelist cache as an array entry (NOT .add() — that's for Sets)
      const safelistCache = result.safelistCache || [];
      const alreadyCached = safelistCache.some(item => item.domain === domain);
      if (!alreadyCached) {
        safelistCache.push({ domain: domain, timestamp: Date.now() });
        if (safelistCache.length > 100) safelistCache.shift();
        await chrome.storage.local.set({ safelistCache });
      }
      return;
    }

    // ── SAFELIST CACHE CHECK (recently verified safe domains) ─────────
    const safelistCache = result.safelistCache || [];
    const cachedItem = safelistCache.find(item => item.domain === domain);
    if (cachedItem && (Date.now() - cachedItem.timestamp < sessionExpiryTime)) {
      return; // Already verified recently!
    }

    // ── OTHERWISE → Forward to Detection Engine ───────────────────────
    loadingCache.add(url);

    // Clear from cache after 15s to prevent permanent locks on failed loads
    setTimeout(() => loadingCache.delete(url), 15000);

    const scanUrl = chrome.runtime.getURL(`scanning.html?url=${encodeURIComponent(url)}`);
    chrome.tabs.update(details.tabId, { url: scanUrl });
  } catch (error) {
    console.error('[SHADOWAR] Error in onBeforeNavigate:', error);
  }
});

// Listen for bypass requests and scanning signals
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "markSafe") {
    let domain = "";
    try { domain = new URL(request.url).hostname; } catch (e) { }

    chrome.storage.local.get(["safelistCache"], (res) => {
      let cache = res.safelistCache || [];
      cache = cache.filter(item => item.domain !== domain);
      cache.push({ domain: domain, timestamp: Date.now() });
      if (cache.length > 100) cache.shift();
      chrome.storage.local.set({ safelistCache: cache });
    });

    loadingCache.delete(request.url);
    sendResponse({ success: true });
    return true;
  }

  if (request.action === "password_field_found") {
    (async () => {
      try {
        const response = await fetch(SHADOWAR_CONFIG.predictUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${SHADOWAR_CONFIG.API_TOKEN}`
          },
          body: JSON.stringify({ url: request.url, has_password_field: true })
        });
        if (response.ok) {
           const data = await response.json();
           if (data.prediction === "malicious") {
               const reasonsString = encodeURIComponent(JSON.stringify(data.reasons || []));
               const score = data.risk_score || 99;
               await blockUrl(request.url);
               await incrementThreatCount();
               chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
                 if (tabs[0] && tabs[0].url.includes(request.url)) {
                   chrome.tabs.update(tabs[0].id, {
                     url: chrome.runtime.getURL(`blocked.html?url=${encodeURIComponent(request.url)}&severity=malicious&score=${score}&reasons=${reasonsString}`)
                   });
                 }
               });
           }
        }
      } catch(e) { }
    })();
    sendResponse({ success: true });
    return true;
  }

  if (request.action === "maliciousCaught") {
    blockUrl(request.url).then(() => {
      incrementThreatCount().then(() => sendResponse({ success: true }));
    });
    return true;
  }

  if (request.action === "unblockAndWhitelist") {
    console.log(`Bypass requested for: ${request.url}`);
    let domain = "";
    try {
      domain = new URL(request.url).hostname;
    } catch (e) {
      console.error("Invalid URL in bypass request");
    }

    // Wrap in an async IIFE to handle promises cleanly
    (async () => {
      try {
        // 1. Add to Whitelist aggressively
        const result = await chrome.storage.local.get(["whitelist"]);
        let whitelist = result.whitelist || [];
        if (domain && !whitelist.includes(domain)) {
          whitelist.push(domain);
          await chrome.storage.local.set({ whitelist: whitelist });
          console.log(`Added ${domain} to Whitelist`);
        }

        // 2. Wipe the firewall rules to allow safe passage
        const rules = await chrome.declarativeNetRequest.getDynamicRules();
        const ruleIdsToRemove = rules.map(r => r.id);

        await chrome.declarativeNetRequest.updateDynamicRules({
          removeRuleIds: ruleIdsToRemove
        });

        console.log("Cleared DNR blocking rules for bypass.");
        sendResponse({ success: true });

      } catch (error) {
        console.error("Failed to complete bypass operations:", error);
        sendResponse({ success: false, error: error.message });
      }
    })();

    return true; // Keep the message channel open for the async response
  }
});
