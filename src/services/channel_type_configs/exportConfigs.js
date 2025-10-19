export function exportChannelTypeConfigs(businessGroup, selectedChannel, configs) {
  const text = `export const CONFIGS = ${JSON.stringify(configs, null, 2)};`;
  const blob = new Blob([text], { type: "text/javascript" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${businessGroup}-${selectedChannel}-configs.js`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
