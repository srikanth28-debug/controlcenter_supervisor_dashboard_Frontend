import axios from "axios";

/**
 * Save a new greeting for a user
 * @param {string} greetingBase64 - Base64 encoded audio data
 * @param {string} language - Language of the greeting ('english' or 'spanish')
 * @param {string} agentId - The agent/user ID
 * @returns {Promise<Object>} Response containing save result
 */
export const postGreetings = async (greetingBase64, language, username) => {
  try {
    const apiBaseUrl = process.env.REACT_APP_API_BASE_URL;

    console.log('Language: ', language)
    console.log('Username: ', username)

    const response = await axios.post(`https://kvuc6rt4c8.execute-api.us-west-2.amazonaws.com/dev/agent-greeting`, {
      greeting: greetingBase64,
      language: language,
      username: username
    }, {
      headers: { 'Content-Type': 'application/json' }
    });

    return {
      success: true,
      data: response.data,
      status: response.status
    };
  } catch (error) {
    console.error('Error saving greeting:', error);
    return {
      success: false,
      error: error.response?.data?.message || error.message,
      status: error.response?.status
    };
  }
};
