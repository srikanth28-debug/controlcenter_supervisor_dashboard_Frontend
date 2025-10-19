// src/services/user_management/deleteUser.js
import axios from "axios";

const API_BASE =
  "https://ptp233j4p6.execute-api.us-east-1.amazonaws.com/devst/userconfig";

export const deleteUser = async (username) => {
  try {
    await axios.post(API_BASE, { action: "delete", username });
  } catch (error) {
    console.error("Failed to delete user:", error);
    throw error;
  }
};
