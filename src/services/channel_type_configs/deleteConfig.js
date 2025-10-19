const API_BASE =
  "https://ptp233j4p6.execute-api.us-east-1.amazonaws.com/devst/chaneltypeconfigs";

export async function deleteChannelTypeConfig(config) {
  const res = await fetch(API_BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action: "delete",
      business_group_id: config.business_group_id,
      "config_type#channel_type":
        config["config_type#channel_type"] || config.config_type_channel_type
    })
  });
  return res.json();
}
