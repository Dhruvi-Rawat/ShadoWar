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
            headers: { 
                "Content-Type": "application/json",
                "Authorization": `Bearer ${SHADOWAR_CONFIG.API_TOKEN}`
            },
            body: JSON.stringify({ url: targetUrl })
        });

        let predictionData = {};
        let isMalicious = false;
        if (response.ok) {
            predictionData = await response.json();
            // ONLY explicitly block if score > 80
            isMalicious = predictionData.prediction === "malicious" && predictionData.risk_score > 80;
        }

        if (isMalicious) {
            const reasonsString = encodeURIComponent(JSON.stringify(predictionData.reasons || []));
            const score = predictionData.risk_score || 99;
            chrome.runtime.sendMessage({ action: "maliciousCaught", url: targetUrl }, () => {
                window.location.replace(`blocked.html?url=${encodeURIComponent(targetUrl)}&severity=malicious&score=${score}&reasons=${reasonsString}`);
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
