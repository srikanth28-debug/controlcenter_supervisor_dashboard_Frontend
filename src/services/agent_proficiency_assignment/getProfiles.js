const API_PROFILES =
  "https://ptp233j4p6.execute-api.us-east-1.amazonaws.com/devst/agent-proficiency-profiles";

export async function getProfiles() {
  const res = await fetch(API_PROFILES, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "list" }),
  });
  return res.json();
}
