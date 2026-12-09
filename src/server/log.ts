import pino from "pino";

/**
 * Field names whose values must never reach logs (CLAUDE.md, SPEC §9.2):
 * receiver ids, wishlist fields, reveal card text, tokens, secrets.
 * Matched at any depth up to 3 levels.
 */
export const REDACTED_KEYS = [
  "receiver",
  "receiverId",
  "receiver_id",
  "receiverEnc",
  "receiver_enc",
  "receiverBidx",
  "wishlist",
  "likes",
  "dislikes",
  "sizes",
  "allergies",
  "avoid",
  "links",
  "publicText",
  "public_text",
  "privateText",
  "private_text",
  "privateEnc",
  "privateMessage",
  "note",
  "token",
  "sessionToken",
  "nonce",
  "password",
  "secret",
  "authorization",
  "cookie",
  "wrappedRoomKey",
  "pickupCode",
  "pickup_code",
] as const;

const paths = REDACTED_KEYS.flatMap((k) => [k, `*.${k}`, `*.*.${k}`, `*.*.*.${k}`]);

export function createLogger(destination?: pino.DestinationStream) {
  return pino(
    {
      level: process.env.LOG_LEVEL ?? (process.env.NODE_ENV === "production" ? "info" : "debug"),
      redact: { paths, censor: "[redacted]" },
      base: undefined,
    },
    destination,
  );
}

export const log = createLogger();
