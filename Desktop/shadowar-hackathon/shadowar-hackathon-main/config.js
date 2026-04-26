// ─── SHADOWAR CONFIGURATION ─────────────────────────────────────────
// Central configuration for the Shadowar extension.
// Change API_BASE_URL to your deployed backend URL when publishing.
// ─────────────────────────────────────────────────────────────────────

const SHADOWAR_CONFIG = {
  // Set this to your deployed Render URL when publishing to Chrome Web Store
  // Example: "https://shadowar-api.onrender.com"
  // For local development, use: "http://localhost:5001"
  API_BASE_URL: "http://localhost:5001",

  // API Endpoints
  PREDICT_ENDPOINT: "/api/predict",
  REPORT_ENDPOINT: "/api/report",

  // Security
  API_TOKEN: "shadowar_super_secret_token_2026",

  // Convenience getters
  get predictUrl() {
    return this.API_BASE_URL + this.PREDICT_ENDPOINT;
  },
  get reportUrl() {
    return this.API_BASE_URL + this.REPORT_ENDPOINT;
  }
};
