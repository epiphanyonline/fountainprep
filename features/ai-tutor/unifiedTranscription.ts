import { MAX_VOICE_BYTES, voicePreviewAllowed, voicePlan } from "./unifiedVoice";

type Settings = Parameters<typeof voicePreviewAllowed>[0];
export type Transcriber = (audio: Uint8Array, mime: string, locale: string, signal: AbortSignal) => Promise<string>;

const reply = (status: number, body: object) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

const signatures: Record<string, { offset: number; bytes: number[] }> = {
  "audio/webm": { offset: 0, bytes: [0x1a, 0x45, 0xdf, 0xa3] },
  "audio/ogg": { offset: 0, bytes: [0x4f, 0x67, 0x67, 0x53] },
  "audio/mp4": { offset: 4, bytes: [0x66, 0x74, 0x79, 0x70] },
  "audio/wav": { offset: 8, bytes: [0x57, 0x41, 0x56, 0x45] },
};

export async function handleTranscription(
  request: Request,
  settings: Settings,
  authorize: () => Promise<boolean>,
  reserve: () => Promise<boolean>,
  provider?: Transcriber,
) {
  if (!voicePreviewAllowed(settings)) return reply(404, { error: "not_found" });
  if (request.method !== "POST") return reply(405, { error: "method_not_allowed" });
  if (request.headers.get("origin") !== new URL(request.url).origin) return reply(403, { error: "origin_not_allowed" });
  try {
    if (!await authorize()) return reply(403, { error: "not_authorised" });
  } catch {
    return reply(403, { error: "not_authorised" });
  }

  const mime = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() ?? "";
  const signature = Object.hasOwn(signatures, mime) ? signatures[mime] : undefined;
  if (!signature) return reply(415, { error: "unsupported_audio" });
  let context: unknown;
  try {
    context = JSON.parse(request.headers.get("x-learning-context") ?? "");
  } catch {
    return reply(400, { error: "invalid_context" });
  }
  const plan = voicePlan(context);
  if (!plan) return reply(400, { error: "invalid_context" });
  if (!provider) return reply(503, { error: "transcription_unavailable" });
  const reader = request.body?.getReader();
  if (!reader) return reply(400, { error: "missing_audio" });
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_VOICE_BYTES) {
        await reader.cancel().catch(() => undefined);
        return reply(413, { error: "audio_too_large" });
      }
      chunks.push(value);
    }
  } catch {
    return reply(400, { error: "invalid_audio" });
  } finally {
    reader.releaseLock();
  }
  const audio = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    audio.set(chunk, offset);
    offset += chunk.length;
  }
  if (!signature.bytes.every((byte, index) => audio[signature.offset + index] === byte)) {
    return reply(400, { error: "invalid_audio" });
  }

  try {
    request.signal.throwIfAborted();
    if (!await reserve()) return reply(429, { error: "quota_unavailable" });
    request.signal.throwIfAborted();
    const transcript = await provider(audio, mime, plan.locale, request.signal);
    if (typeof transcript !== "string" || !transcript.trim()) return reply(422, { error: "no_speech" });
    return reply(200, { status: "transcribed", transcript: transcript.trim().slice(0, 700) });
  } catch {
    return reply(502, { error: "transcription_unavailable" });
  }
}
