import axios from "axios";

/**
 * Fetch available Polly voices from the backend
 * @returns {Promise<Object>} Response containing voices array
 */
export const getVoices = async () => {
  try {
    const apiBaseUrl = process.env.REACT_APP_API_BASE_URL;

    const response = await axios.get(`https://kvuc6rt4c8.execute-api.us-west-2.amazonaws.com/dev/polly/languages`); // Update path if needed
    console.log(response);

    // The backend returns { statusCode, body }, where body is a JSON string
    const data = response.data;
    console.log(data);

    return {
      success: true,
      voices: data.voices,
      status: response.status
    };
  } catch (error) {
    console.error('Error fetching voices:', error);
    return {
      success: false,
      error: error.message,
      status: error.response?.status
    };
  }
};
