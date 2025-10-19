import axios from "axios";

/**
 * Delete a predefined attribute by name
 */
export const deletePredefinedAttribute = async (attributeName) => {
  try {
    const apiBaseUrl = process.env.REACT_APP_API_BASE_URL;
    const url = `https://ptp233j4p6.execute-api.us-east-1.amazonaws.com/devst/admin-configuration/predefined-attributes/${encodeURIComponent(attributeName)}`;
    const response = await axios.delete(url);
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