/**
 * Validates a post-login return path from a query string or form field.
 * Only same-origin absolute paths are allowed, so `?next=` cannot become an
 * open redirect ("//evil.com", "/\evil.com", "https://…").
 */
export function safeNext(input: unknown, fallback = "/"): string {
  if (typeof input !== "string" || input.length === 0 || input.length > 200) return fallback;
  if (!input.startsWith("/") || input.startsWith("//") || input.includes("\\")) return fallback;
  if (/[\u0000-\u001f\u007f]/.test(input)) return fallback;
  return input;
}
