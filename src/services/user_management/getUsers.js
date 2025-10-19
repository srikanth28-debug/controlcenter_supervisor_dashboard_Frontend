// src/services/user_management/getUsers.js
import axios from "axios";

const API_BASE =
  "https://ptp233j4p6.execute-api.us-east-1.amazonaws.com/devst/userconfig";

export const getUsers = async () => {
  try {
    const res = await axios.post(API_BASE, { action: "list" });
    const data = res.data;
    return (data.users || []).map((item) => ({
      username: item.username,
      team: item.team,
      accessLevel: item.securityprofile,
    }));
  } catch (error) {
    console.error("Failed to load users:", error);
    throw error;
  }
};
