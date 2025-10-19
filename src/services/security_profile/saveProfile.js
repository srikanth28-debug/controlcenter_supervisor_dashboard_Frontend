import axios from "axios";

const API_BASE =
  "https://ptp233j4p6.execute-api.us-east-1.amazonaws.com/devst/profileconfig";

export const saveProfile = async (formData, isUpdate = false) => {
  const action = isUpdate ? "update" : "create";
  try {
    await axios.post(API_BASE, {
      action,
      securityprofile: formData.securityProfile,
      team: formData.team,
      tabnames: formData.tabNames,
    });
  } catch (error) {
    console.error("Error saving profile:", error);
    throw error;
  }
};
