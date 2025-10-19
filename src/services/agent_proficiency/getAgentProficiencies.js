import axios from "axios";

/**
 * Fetch agent proficiencies for all users
 * Handles both plain JSON and Lambda proxy { body } shapes
 */
export const getAgentProficiencies = async () => {
  try {
    const apiBaseUrl = process.env.REACT_APP_API_BASE_URL;
    const response = await axios.get(`https://kvuc6rt4c8.execute-api.us-west-2.amazonaws.com/dev/business-configuration/users`);

    // Support either direct JSON or { body: stringified }
    const data = response.data;
    let parsed = data;
    if (data && typeof data.body !== "undefined") {
      parsed = typeof data.body === "string" ? JSON.parse(data.body) : data.body;
    }

    const items = parsed?.items ?? [];
    const count = parsed?.count ?? items.length;

    return {
      success: true,
      items,
      count,
      status: response.status,
    };
  } catch (error) {
    console.error("Error fetching agent proficiencies:", error);
    return {
      success: false,
      error: error.message,
      status: error.response?.status,
    };
  }
}; 