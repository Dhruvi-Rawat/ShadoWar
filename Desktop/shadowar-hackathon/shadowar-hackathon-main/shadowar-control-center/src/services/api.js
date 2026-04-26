const API_BASE = "http://localhost:5001";

export const fetchThreats = async () => {
  try {
    const response = await fetch(`${API_BASE}/api/threats`);
    return await response.json();
  } catch (error) {
    console.error("Error fetching threats:", error);
    return [];
  }
};

export const fetchAnalytics = async () => {
  try {
    const response = await fetch(`${API_BASE}/api/analytics`);
    return await response.json();
  } catch (error) {
    console.error("Error fetching analytics:", error);
    return null;
  }
};

export const fetchSettings = async () => {
  try {
    const response = await fetch(`${API_BASE}/api/settings`);
    return await response.json();
  } catch (error) {
    console.error("Error fetching settings:", error);
    return null;
  }
};

export const updateSettings = async (settingsMapping) => {
  try {
    const response = await fetch(`${API_BASE}/api/settings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settingsMapping)
    });
    return response.ok;
  } catch (error) {
    console.error("Error updating settings:", error);
    return false;
  }
};