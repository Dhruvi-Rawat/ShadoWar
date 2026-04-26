document.addEventListener("DOMContentLoaded", async () => {
    const params = new URLSearchParams(window.location.search);
    const targetUrl = params.get('url');

    if (!targetUrl) {
        window.history.back();
        return;
    }

    try {
        const response = await fetch(SHADOWAR_CONFIG.predictUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url: targetUrl })
        });

        const isMalicious = response.ok && (await response.json()).prediction === "malicious";

        if (isMalicious) {
            chrome.runtime.sendMessage({ action: "maliciousCaught", url: targetUrl }, () => {
                window.location.replace(`blocked.html?url=${encodeURIComponent(targetUrl)}&severity=malicious`);
            });
        } else {
            chrome.runtime.sendMessage({ action: "markSafe", url: targetUrl }, () => {
                window.location.replace(targetUrl);
            });
        }
    } catch (e) {
        console.error("ML Backend Offline: ", e);
        // Fail-open safely if backend is unreachable 
        chrome.runtime.sendMessage({ action: "markSafe", url: targetUrl }, () => {
            window.location.replace(targetUrl);
        });
    }
});
