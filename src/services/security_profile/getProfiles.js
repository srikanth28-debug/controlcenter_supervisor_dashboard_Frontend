import axios from "axios";

const API_BASE =
  "https://ptp233j4p6.execute-api.us-east-1.amazonaws.com/devst/profileconfig";

export const getProfiles = async () => {
  try {
    const res = await axios.post(API_BASE, { action: "list" });
    const data = res.data;

    const formatted = (data.users || []).map((item) => ({
      securityProfile: item.securityprofile,
      team: item.team,
      tabNames: (item.tabnames || []).map((t) =>
        typeof t === "object" && t.S ? t.S : t
      ),
    }));

    return formatted;
  } catch (error) {
    console.error("Error loading profiles:", error);
    throw error;
  }
};
