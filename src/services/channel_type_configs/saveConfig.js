const API_BASE =
  "https://ptp233j4p6.execute-api.us-east-1.amazonaws.com/devst/chaneltypeconfigs";

export async function saveChannelTypeConfig(formData, isUpdate) {
  const action = isUpdate ? "update" : "create";
  const res = await fetch(API_BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, ...formData })
  });
  return res.json();
}
