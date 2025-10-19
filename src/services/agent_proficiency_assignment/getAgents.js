const API_ASSIGNMENT =
  "https://ptp233j4p6.execute-api.us-east-1.amazonaws.com/devst/agent-proficiency-assignment";

export async function getAgents() {
  const res = await fetch(API_ASSIGNMENT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "list" }),
  });
  return res.json();
}
