// src/services/user_management/getTeamsProfiles.js
import axios from "axios";

const API_BASE =
  "https://ptp233j4p6.execute-api.us-east-1.amazonaws.com/devst/userconfig";

export const getTeamsProfiles = async () => {
  try {
    const res = await axios.post(API_BASE, { action: "listTeamsProfiles" });
    const data = res.data;
    return {
      teams: data.teams || [],
      accessLevels: data.securityprofiles || [],
    };
  } catch (error) {
    console.error("Failed to load teams/profiles:", error);
    throw error;
  }
};
