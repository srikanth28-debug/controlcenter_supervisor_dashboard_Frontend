import axios from "axios";

/**
 * Request speech synthesis from Polly API
 * @param {Object} params - Parameters for Polly speech
 * @param {string} params.text - Text to synthesize
 * @param {string} params.voice - Voice ID
 * @param {string} [params.outputFormat="mp3"] - Output format (default: mp3)
 * @param {string} [params.engine] - Polly engine (optional)
 * @param {string} [params.languageCode] - Language code (optional)
 * @param {string} [params.textType] - Text type (optional)
 * @returns {Promise<Object>} Response containing audio data or error
 */
export const postSpeech = async ({ text, voice, outputFormat = "mp3", engine, languageCode, textType }) => {
  try {
    const apiBaseUrl = "https://kvuc6rt4c8.execute-api.us-west-2.amazonaws.com";
    const response = await axios.post(
      `${apiBaseUrl}/dev/polly/speech`,
      {
        text,
        voice,
        output_format: outputFormat,
        engine,
        language_code: languageCode,
        text_type: textType
      },
      {
        headers: { "Content-Type": "application/json" }
      }
    );
    return {
      success: true,
      data: response.data,
      status: response.status
    };
  } catch (error) {
    console.error("Error synthesizing speech:", error);
    return {
      success: false,
      error: error.response?.data?.message || error.message,
      status: error.response?.status
    };
  }
};
