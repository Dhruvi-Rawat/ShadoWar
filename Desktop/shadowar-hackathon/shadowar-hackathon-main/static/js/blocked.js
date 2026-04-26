document.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(window.location.search);
  const targetUrl = params.get('url');
  const bypassData = JSON.parse(localStorage.getItem('shadowar-bypass'));

  // Check for valid bypass
  if (bypassData && bypassData.url === targetUrl && Date.now() - bypassData.timestamp < 300000) {
    window.location.href = targetUrl;
    return;
  }

  const severity = params.get('severity') || 'suspicious';

  const severityConfig = {
    malicious: {
      title: "CRITICAL THREAT DETECTED",
      message: "Immediate termination of connection recommended",
      color: "var(--danger)",
      animation: "pulse 1.5s ease infinite"
    },
    suspicious: {
      title: "SUSPICIOUS ACTIVITY IDENTIFIED",
      message: "Proceed with extreme caution",
      color: "var(--warning)",
      animation: "pulse 2s ease infinite"
    },
    safe: {
      title: "SECURITY SCAN COMPLETE",
      message: "No immediate threats detected",
      color: "var(--safe)",
      animation: "pulse 3s ease infinite"
    }
  };

  const config = severityConfig[severity] || severityConfig.suspicious;
  const indicator = document.getElementById('warning-indicator');

  indicator.style.background = `conic-gradient(${config.color} 0%, transparent 100%)`;
  indicator.querySelector('.glow-pulse').style.background = config.color;

  document.getElementById('warning-title').textContent = config.title;
  document.getElementById('warning-message').textContent = config.message;

  const score = params.get('score');
  const reasonsParam = params.get('reasons');
  let reasons = [];
  try { if (reasonsParam) reasons = JSON.parse(decodeURIComponent(reasonsParam)); } catch (e) {}

  if (score) {
    const scoreEl = document.createElement('span');
    scoreEl.className = "alert-meta__chip alert-meta__chip--danger";
    scoreEl.innerHTML = `RISK SCORE: ${score}/100`;
    document.querySelector('.alert-meta').appendChild(scoreEl);
  }

  if (reasons && reasons.length > 0) {
    const rDiv = document.createElement('div');
    rDiv.style.marginTop = "20px";
    rDiv.innerHTML = `<h3 style="font-family:'Orbitron'; color:var(--text); font-size:12px; margin-bottom:10px; text-align:left;">// WHY BLOCKED:</h3><ul style="font-family:'JetBrains Mono'; font-size:12px; color:#aaa; text-align:left; background:rgba(0,0,0,0.5); padding:15px 30px; border-radius:5px; border:1px solid rgba(255,255,255,0.1);">` + 
                     reasons.map(r => `<li style="margin-bottom:6px;">${r}</li>`).join('') + `</ul>`;
    document.querySelector('.alert-card').appendChild(rDiv);
  }

  const handleContinue = () => {
    if (!targetUrl) return;

    if (severity === 'safe') {
      chrome.runtime.sendMessage({ action: "unblockAndWhitelist", url: targetUrl }, () => {
        window.location.href = targetUrl;
      });
    } else {
      const confirmation = confirm(
        `SECURITY WARNING:\n\n` +
        `You are attempting to access a potentially risky website.\n` +
        `Threat Level: ${severity.toUpperCase()}\n\n` +
        `Are you absolutely sure you want to proceed?\n` +
        `Proceeding will add this domain to your Whitelist.`
      );
      if (confirmation) {
        chrome.runtime.sendMessage({ action: "unblockAndWhitelist", url: targetUrl }, () => {
          window.location.href = targetUrl;
        });
      }
    }
  };

  document.querySelectorAll('.action-button').forEach(button => {
    button.addEventListener('click', function () {
      this.style.transform = 'scale(0.98)';
      setTimeout(() => { this.style.transform = '' }, 100);
    });
  });

  document.getElementById('go-back-button').addEventListener('click', () => window.history.back());
  document.getElementById('close-tab-button').addEventListener('click', () => window.close());
  document.getElementById('report-phish-button').addEventListener('click', () => {
    if (!targetUrl) return;

    fetch(SHADOWAR_CONFIG.reportUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: targetUrl, type: 'phishing_report' })
    })
      .then(() => {
        alert(`Threat reported to security team\nCase ID: ${Date.now().toString(16)}`);
      })
      .catch(err => {
        console.error('Report failed:', err);
        alert('Failed to send report. Check if ML backend is running.');
      });
  });
  document.getElementById('continue-button').addEventListener('click', handleContinue);

  document.querySelectorAll('[data-aos]').forEach(el => {
    el.style.opacity = 1;
    el.style.transform = 'translateY(0)';
    el.style.transition = 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
  });
});
