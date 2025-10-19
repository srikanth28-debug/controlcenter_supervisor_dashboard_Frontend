const API_ASSIGNMENT =
  "https://ptp233j4p6.execute-api.us-east-1.amazonaws.com/devst/agent-proficiency-assignment";

export async function deleteAgentProfile(agentLogin) {
  const res = await fetch(API_ASSIGNMENT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "delete", agent_login: agentLogin }),
  });

  if (!res.ok) throw new Error("Failed to delete agent");
  return res.json();
}
