import axios from "axios";

/**
 * Save user proficiencies via a single POST call.
 * Payload shape:
 * {
 *   username: string,
 *   associate: [{ attributeName, attributeValue, level }],
 *   update: [{ attributeName, attributeValue, level }],
 *   dissociate: [{ attributeName, attributeValue }]
 * }
 */
export const saveUserProficiencies = async (payload) => {
  try {
    const apiBaseUrl = process.env.REACT_APP_API_BASE_URL;
    const url = `https://kvuc6rt4c8.execute-api.us-west-2.amazonaws.com/dev/business-configuration/user-proficiencies`;
    const response = await axios.post(url, payload);
    return { success: true, status: response.status, data: response.data };
  } catch (error) {
    const data = error.response?.data || {};
    return {
      success: false,
      status: error.response?.status,
      error: data.error || error.message,
      message: data.message,
      data,
    };
  }
}; 