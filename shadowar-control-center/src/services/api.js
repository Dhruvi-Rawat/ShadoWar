export const fetchThreats = async () => {
  try {
    const response = await fetch("http://localhost:5001/api/threats");
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching threats:", error);
    return [];
  }
};