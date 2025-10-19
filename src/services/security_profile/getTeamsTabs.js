import axios from "axios";

const API_BASE =
  "https://ptp233j4p6.execute-api.us-east-1.amazonaws.com/devst/profileconfig";

export const getTeamsTabs = async () => {
  try {
    const res = await axios.post(API_BASE, { action: "listTeamsTabs" });
    const data = res.data;
    return {
      teams: data.teams || [],
      tabs: data.tabs || [],
    };
  } catch (error) {
    console.error("Error loading teams/tabs:", error);
    throw error;
  }
};
