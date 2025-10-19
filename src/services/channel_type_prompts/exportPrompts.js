export function exportChannelTypePrompts(businessGroup, selectedChannel, prompts) {
  const text = `export const PROMPTS = ${JSON.stringify(prompts, null, 2)};`;
  const blob = new Blob([text], { type: "text/javascript" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${businessGroup}-${selectedChannel}-prompts.js`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
