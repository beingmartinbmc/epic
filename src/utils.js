/**
 * Robust URL cleaner that handles various URL formats from AI responses
 * @param {string} url - The URL to clean
 * @returns {string|null} Cleaned URL or null if invalid
 */
export function cleanUrl(url) {
  if (!url) return null;

  try {
    // Try parsing directly
    const u = new URL(url.trim());
    return u.toString();
  } catch (e) {
    // Fallback: AI sometimes returns "example.com" without scheme
    try {
      const fixed = "https://" + url.trim().replace(/^https?:\/\//, "");
      const u = new URL(fixed);
      return u.toString();
    } catch {
      return null; // can't be fixed
    }
  }
}
