import { expect, it, vi } from "vitest";
import { handleTranscription } from "./unifiedTranscription";

const settings = {
  environment: "preview", branch: "feature/unified-ai-tutor",
  enabled: true, accessVerified: true, budgetApproved: true,
};
const webm = new Uint8Array([0x1a, 0x45, 0xdf, 0xa3, 0x01]);
const allow = async () => true;

function recording(body = webm) {
  return new Request("https://preview.example/transcribe", {
    method: "POST", body: new Uint8Array(body),
    headers: {
      origin: "https://preview.example",
      "content-type": "audio/webm;codecs=opus",
      "x-learning-context": JSON.stringify({ kind: "language", language: "yoruba", level: "foundation" }),
    },
  });
}

it("validates authenticated recordings before reserving voice quota", async () => {
  const reserve = vi.fn(allow);
  const provider = vi.fn(async () => "Ẹ káàrọ̀");
  expect((await handleTranscription(recording(), settings, async () => false, reserve, provider)).status).toBe(403);
  expect((await handleTranscription(recording(new Uint8Array([1, 2, 3])), settings, allow, reserve, provider)).status).toBe(400);
  expect(reserve).not.toHaveBeenCalled();
  expect(provider).not.toHaveBeenCalled();
});

it("passes the selected voice locale and cancellation signal only after reservation", async () => {
  const provider = vi.fn(async () => "Ẹ káàrọ̀");
  expect((await handleTranscription(recording(), settings, allow, async () => false, provider)).status).toBe(429);
  expect(provider).not.toHaveBeenCalled();
  const input = recording();
  const response = await handleTranscription(input, settings, allow, allow, provider);
  expect(await response.json()).toEqual({ status: "transcribed", transcript: "Ẹ káàrọ̀" });
  expect(provider).toHaveBeenCalledWith(webm, "audio/webm", "yo-NG", input.signal);
});
