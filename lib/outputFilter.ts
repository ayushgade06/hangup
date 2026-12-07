// Server-side filter on model output: the scammer must never emit real-looking
// phone numbers, URLs, UPI handles or app-store install instructions.
const KEEP = new Set(["1930", "112"]);

export function filterOutput(text: string): string {
  return text
    .replace(/https?:\/\/\S+/gi, "[fake link]")
    .replace(/\b(?:www\.)?[a-z0-9-]+\.(?:com|in|net|org|co|io|app|xyz|info|gov\.in|co\.in)\b(?:\/\S*)?/gi, "[fake link]")
    .replace(/\b[\w.-]{2,}@[a-z]{2,}\b/gi, "[fake UPI ID]")
    .replace(/(?:\+?\d[\d\s-]{6,}\d)/g, (m) => {
      const d = m.replace(/\D/g, "");
      return d.length >= 8 && !KEEP.has(d) ? "[fake number]" : m;
    })
    .replace(/\b(AnyDesk|TeamViewer|QuickSupport|RustDesk|Airdroid)\b/gi, "[helper app]")
    .slice(0, 320);
}
