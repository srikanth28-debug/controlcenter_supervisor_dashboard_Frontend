import axios from "axios";

/**
 * Create a predefined attribute
 * @param {string} name - attribute name (e.g., 'skill_name')
 * @param {string[]} values - optional list of values
 */
export const createPredefinedAttribute = async (name, values = []) => {
  try {
    const apiBaseUrl = process.env.REACT_APP_API_BASE_URL;
    const url = `https://ptp233j4p6.execute-api.us-east-1.amazonaws.com/devst/admin-configuration/predefined-attributes`;
    const payload = { name, values };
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