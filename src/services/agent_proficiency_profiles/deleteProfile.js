const API_BASE =
  "https://ptp233j4p6.execute-api.us-east-1.amazonaws.com/devst/agent-proficiency-profiles";

export async function deleteAgentProfile(profileName) {
  const res = await fetch(API_BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "delete", profile_name: profileName }),
  });

  if (!res.ok) throw new Error("Failed to delete profile");
  return res.json();
}
