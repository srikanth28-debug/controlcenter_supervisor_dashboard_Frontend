const API_BASE =
  "https://ptp233j4p6.execute-api.us-east-1.amazonaws.com/devst/chaneltypeprompts";

export async function deleteChannelTypePrompt(prompt) {
  const res = await fetch(API_BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action: "delete",
      callflow_name: prompt.callflow_name,
      prompt_id: prompt.prompt_id
    })
  });
  return res.json();
}
