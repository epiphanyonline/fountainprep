import { MAX_RESPONSE_CHARS } from "./conversationBoundary";

export const UNIFIED_STREAM_TYPE = "application/x-ndjson";

export async function readUnifiedReply(
  response: Response,
  expected: { context: string; mode: string },
  onProgress: (answer: string) => void,
  maxResponseChars=MAX_RESPONSE_CHARS,
): Promise<string> {
  if (!response.body || response.headers.get("content-type")?.split(";")[0] !== UNIFIED_STREAM_TYPE) {
    throw Error("Unexpected reply format");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let buffer = "";
  let answer = "";
  let completed = false;
  let bytes = 0;

  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) {
        buffer += decoder.decode();
        break;
      }
      bytes += value.byteLength;
      if (bytes > 65_536) throw Error("Reply exceeded the transport limit");
      buffer += decoder.decode(value, { stream: true });
      let newline = buffer.indexOf("\n");
      while (newline !== -1) {
        const event = JSON.parse(buffer.slice(0, newline));
        buffer = buffer.slice(newline + 1);
        if (!event || completed) throw Error("Unexpected reply event");
        if (event.error) throw Error(event.error);
        if (typeof event.delta === "string") {
          answer += event.delta;
          if (answer.length > maxResponseChars) throw Error("Reply too long");
          onProgress(answer);
        } else if (event.status === "answered" && event.live === true &&
          event.context === expected.context && event.mode === expected.mode) {
          completed = true;
        } else {
          throw Error("Unexpected reply event");
        }
        newline = buffer.indexOf("\n");
      }
    }
    if (buffer || !completed || !answer.trim()) throw Error("Incomplete reply");
    return answer.trim();
  } finally {
    await reader.cancel().catch(() => undefined);
    reader.releaseLock();
  }
}
