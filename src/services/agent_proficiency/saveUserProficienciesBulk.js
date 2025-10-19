import axios from "axios";

/**
 * Save user proficiencies in bulk via a single POST call.
 * Payload shape: { users: [{ username, user_id, associate: [...], update: [...], dissociate: [...] }] }
 */
export const saveUserProficienciesBulk = async (payload) => {
  try {
    const apiBaseUrl = process.env.REACT_APP_API_BASE_URL;
    const url = `https://kvuc6rt4c8.execute-api.us-west-2.amazonaws.com/dev/business-configuration/user-proficiencies-bulk`;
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