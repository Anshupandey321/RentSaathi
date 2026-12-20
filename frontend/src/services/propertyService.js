const API_URL = "http://127.0.0.1:8000";

export async function getProperties() {
  try {
    const response = await fetch(`${API_URL}/properties/`);

    if (!response.ok) {
      throw new Error(`Failed to fetch properties: ${response.status}`);
    }

    const data = await response.json();

    // Support both array and object API responses
    if (Array.isArray(data)) {
      return data;
    }

    if (Array.isArray(data.properties)) {
      return data.properties;
    }

    if (Array.isArray(data.data)) {
      return data.data;
    }

    return [];
  } catch (error) {
    console.error("Property fetching error:", error);
    throw error;
  }
}

export { API_URL };