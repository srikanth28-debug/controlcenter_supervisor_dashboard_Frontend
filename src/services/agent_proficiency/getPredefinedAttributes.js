import axios from "axios";

const CACHE_KEY = "predefinedAttributes";
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes in ms

/**
 * Fetch predefined attributes bundle for the edit modal.
 * Uses sessionStorage caching to avoid repeated API calls.
 */
export const getPredefinedAttributes = async (forceRefresh = false) => {
  try {
    // 1️⃣ Check local cache first
    const cached = sessionStorage.getItem(CACHE_KEY);
    if (cached && !forceRefresh) {
      const parsedCache = JSON.parse(cached);
      const age = Date.now() - parsedCache.timestamp;
      if (age < CACHE_TTL) {
        // Return cached data instantly
        return { success: true, ...parsedCache.data, cached: true };
      }
    }

    // 2️⃣ Fetch from backend only if needed
    const apiBaseUrl = "https://ptp233j4p6.execute-api.us-east-1.amazonaws.com/devst";
    const url = `${apiBaseUrl}/admin-configuration/predefined-attributes`;
    const response = await axios.get(url, { timeout: 8000 });

    // Lambda (proxy integration) returns JSON directly after your backend fix
    const data = response.data;
    const parsed =
      typeof data?.body === "string" ? JSON.parse(data.body) : data;

    const attributeOptions = parsed?.attributeOptions || [];
    const valueOptionsByAttribute = parsed?.valueOptionsByAttribute || {};

    const payload = { attributeOptions, valueOptionsByAttribute };

    // 3️⃣ Store in sessionStorage for next time
    sessionStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ data: payload, timestamp: Date.now() })
    );

    return { success: true, ...payload };
  } catch (error) {
    console.error("Error fetching predefined attributes:", error);
    return { success: false, error: error.message };
  }
};
