import axios from "axios";

const API_BASE =
  "https://ptp233j4p6.execute-api.us-east-1.amazonaws.com/devst/profileconfig";

export const deleteProfile = async (securityProfile, team) => {
  try {
    await axios.post(API_BASE, {
      action: "delete",
      securityprofile: securityProfile,
      team: team,
    });
  } catch (error) {
    console.error("Error deleting profile:", error);
    throw error;
  }
};
