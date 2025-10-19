import axios from "axios";

/**
 * Fetch pre-signed S3 URL for a specific user's greeting
 * @param {string} username - The username to fetch greetings for
 * @param {string} language - The language of the greeting ('english' or 'spanish')
 * @returns {Promise<Object>} Response containing pre-signed URL
 */
export const getGreetings = async (username, language) => {
  try {
    const apiBaseUrl = process.env.REACT_APP_API_BASE_URL;

    console.log('Username: ', username)
    console.log('Language: ', language)
    
    const response = await axios.get(`https://kvuc6rt4c8.execute-api.us-west-2.amazonaws.com/dev/agent-greeting?username=${username}&language=${language}`);
    console.log(response)

    return {
      success: true,
      data: response.data,
      status: response.status
    };
  } catch (error) {
    console.error('Error fetching greetings:', error);
    return {
      success: false,
      error: error.message,
      status: error.response?.status
    };
  }
};
