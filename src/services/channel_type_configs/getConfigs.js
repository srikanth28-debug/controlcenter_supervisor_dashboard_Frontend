const API_BASE =
  "https://ptp233j4p6.execute-api.us-east-1.amazonaws.com/devst/chaneltypeconfigs";

export async function getChannelTypeConfigs(businessGroup, channelType) {
  const res = await fetch(API_BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      businessGroup,
      channelType,
      action: "list"
    })
  });
  return res.json();
}
