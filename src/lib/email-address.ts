/**
 * Canonical form of an email address used as the login identifier.
 * Used both by the magic-link provider and by the browser-binding check,
 * so the two always agree on the key.
 */
export function normalizeEmail(input: string): string {
  const email = input.normalize("NFKC").trim().toLowerCase();
  const parts = email.split("@");
  if (parts.length !== 2 || !parts[0] || !parts[1]) throw new Error("Invalid email address");
  if (/[\s,;<>"'()]/.test(email)) throw new Error("Invalid email address");
  if (email.length > 254) throw new Error("Invalid email address");
  return email;
}
