const API_BASE =
  "https://ptp233j4p6.execute-api.us-east-1.amazonaws.com/devst/agent-proficiency-profiles";

export async function saveAgentProfile({ profileName, proficiencies, action }) {
  const payload = {
    action,
    profile_name: profileName,
    proficiencies,
  };

  const res = await fetch(API_BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) throw new Error("Failed to save profile");
  return res.json();
}
