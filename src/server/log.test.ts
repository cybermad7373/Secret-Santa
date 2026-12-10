import { describe, expect, it } from "vitest";
import { Writable } from "node:stream";
import { createLogger } from "./log";

function capture() {
  const lines: string[] = [];
  const stream = new Writable({
    write(chunk, _enc, cb) {
      lines.push(chunk.toString());
      cb();
    },
  });
  return { logger: createLogger(stream), lines };
}

describe("logger redaction", () => {
  it("redacts secret fields at top level and nested", () => {
    const { logger, lines } = capture();
    logger.info(
      {
        receiverId: "r-123",
        room: { id: "room-1", card: { messageEnc: "socks" } },
        assignment: { giver: { receiver_enc: "abc" } },
        token: "t",
      },
      "event",
    );
    const out = lines.join("");
    expect(out).not.toContain("r-123");
    expect(out).not.toContain("socks");
    expect(out).not.toContain("abc");
    expect(out).toContain("room-1");
    expect(out).toContain("[redacted]");
  });
});
