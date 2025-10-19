// src/services/user_management/saveUser.js
import axios from "axios";

const API_BASE =
  "https://ptp233j4p6.execute-api.us-east-1.amazonaws.com/devst/userconfig";

export const saveUser = async (formData, isUpdate = false) => {
  try {
    const action = isUpdate ? "update" : "create";
    await axios.post(API_BASE, {
      action,
      username: formData.username,
      team: formData.team,
      securityprofile: formData.accessLevel,
    });
  } catch (error) {
    console.error("Failed to save user:", error);
    throw error;
  }
};
