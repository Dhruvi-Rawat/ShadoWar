# 🛡️ SHADOWAR: Real-Time Phishing Detection System

SHADOWAR is an advanced browser extension designed to protect users from phishing attacks and malicious websites in real-time. Featuring a sleek cyberpunk interface and a powerful dual-engine detection system, SHADOWAR ensures a safe and confident browsing experience.

---

## 🌟 Key Features

✅ **Dual-Engine URL Scanning** – Combines the VirusTotal API with a locally hosted Heuristic Engine for deep analysis.

✅ **Real-Time Protection** – Automatically monitors navigation events and blocks suspicious traffic before it loads.

✅ **Cyberpunk Dashboard** – A modern, interactive interface to toggle protection, view threat telemetry, and manage lists.

✅ **Heuristic Analysis** – A backend analysis server processes URL patterns to identify zero-day phishing threats without purely relying on known blacklists.

✅ **Crowdsourced Intelligence** – Integrated reporting system to log and track emerging threats in a local database.

✅ **Dynamic Firewall** – Automatically updates browser-level blocking rules based on detection results.

---

## 🚀 Setup & Activation

To use SHADOWAR, you must install the extension and activate the backend detection engine.

### 1️⃣ Activate the Detection Engine (Backend)
The backend engine provides the heuristic analysis required for real-time detection.

**Prerequisites:**
- [Python 3.8+](https://www.python.org/downloads/) installed.

**Installation Steps:**
1. Navigate to the `backend/` directory.
2. Run the setup script:
   - **Windows:** Double-click `setup_and_run.bat`.
   - **Linux/macOS:** Run `bash setup_and_run.sh` in your terminal.
3. The engine is ready when you see `[*] Shadowar Heuristic Engine starting on http://localhost:5000`.

### 2️⃣ Install the Browser Extension
1. Open Google Chrome and go to `chrome://extensions/`.
2. Enable **Developer Mode** in the top-right corner.
3. Click **Load Unpacked**.
4. Select the root folder of this repository (`Shadowar`).
5. SHADOWAR is now active! Pin it to your toolbar for easy access.

---

## 🛠️ Internal Architecture

1. **Traffic Interception**: The `background.js` script monitors `onBeforeNavigate` events.
2. **Heuristic Filter**: URLs are first compared against local whitelist/blacklist rules and then sent to the local Heuristic Engine.
3. **External Verification**: Suspicious URLs are cross-referenced with the VirusTotal API for high-fidelity verification.
4. **Active Blocking**: Malicious sites are blocked using the `declarativeNetRequest` API, redirecting users to a secure `blocked.html` warning.
5. **Telemetry Logger**: All detections are logged to a local SQLite database (`telemetry.db`) for administrative review via the `/admin` dashboard.

---

## 🔧 Customization

- **VirusTotal API**: To enable cloud-based scanning, add your API key to `background.js` (variable `VIRUSTOTAL_API_KEY`).
- **Whitelisting**: Frequent sites can be added to the whitelist through the extension's Options page or directly in the popup.

---

## 🎨 Design Philosophy

🌌 **Cyberpunk Aesthetic** – Designed with high-contrast neon accents and fluid motion for a premium "hacker-tool" feel.  
⚡ **Micro-Animations** – Interactive elements pulse and glow based on the security status.

---

## 📸 Interface Preview

### 🖥️ Dashboard Control
![Dashboard](icons/pop_up.png)

### 🚫 Threat Neutralized
![Blocked Page](icons/blocked_page.png)

---

Thank you for choosing **SHADOWAR**. Stay safe in the digital abyss. 🌑🛡️
