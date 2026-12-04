import { describe, expect, it } from "vitest";
import { readUnifiedReply, UNIFIED_STREAM_TYPE } from "./unifiedReplyStream";

const expected = { context: "language:yoruba:foundation", mode: "teach" };
const completed = JSON.stringify({ status: "answered", ...expected, live: true }) + "\n";

function reply(body: ReadableStream<Uint8Array> | string) {
  return new Response(body, { headers: { "Content-Type": UNIFIED_STREAM_TYPE } });
}

describe("unified reply stream", () => {
  it("publishes decoded text before the terminal event arrives", async () => {
    const encoder = new TextEncoder();
    let streamController!: ReadableStreamDefaultController<Uint8Array>;
    const stream = new ReadableStream<Uint8Array>({ start(controller) { streamController = controller; } });
    let progress!: (answer: string) => void;
    const first = new Promise<string>(resolve => { progress = resolve; });
    const result = readUnifiedReply(reply(stream), expected, progress);
    const bytes = encoder.encode(JSON.stringify({ delta: "Ẹ káàárọ̀" }) + "\n");
    for (const byte of bytes) streamController.enqueue(Uint8Array.of(byte));
    expect(await first).toBe("Ẹ káàárọ̀");
    streamController.enqueue(encoder.encode(completed));
    streamController.close();
    await expect(result).resolves.toBe("Ẹ káàárọ̀");
  });

  it("rejects a dropped connection and a quota rejection", async () => {
    await expect(readUnifiedReply(reply('{"delta":"Partial"}\n'), expected, () => {})).rejects.toThrow("Incomplete");
    await expect(readUnifiedReply(reply('{"error":"quota_unavailable"}\n'), expected, () => {})).rejects.toThrow("quota_unavailable");
  });
});
