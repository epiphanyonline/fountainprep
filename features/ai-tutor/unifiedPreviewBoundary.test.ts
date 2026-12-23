import { describe, expect, it, vi } from "vitest";
import { handleUnifiedPreviewRequest, isUnifiedPreview } from "./unifiedPreviewBoundary";
const url = "https://preview.example/api/ai-tutor-preview/unified";
const settings = { environment: "preview", branch: "feature/unified-ai-tutor" };
const body = { context: { kind: "language", language: "spanish", level: "foundation" }, messages: [{ role: "user", content: "Teach me greetings." }], mode: "teach" };
function request(payload: unknown = body, origin = "https://preview.example", type = "application/json") {
  return new Request(url, { method: "POST", headers: { origin, "content-type": type }, body: JSON.stringify(payload) });
}
describe("unified workspace preview transport", () => {
  it("requires exact preview branch and rejects production", async () => {
    expect(isUnifiedPreview("preview", "feature/unified-ai-tutor")).toBe(true);
    expect((await handleUnifiedPreviewRequest(request(), { ...settings, environment: "production" })).status).toBe(404);
    expect((await handleUnifiedPreviewRequest(request(), { ...settings, branch: "main" })).status).toBe(404);
  });
  it("validates a learning request without echoing content or pretending to generate AI", async () => {
    const result = await handleUnifiedPreviewRequest(request(), settings);
    expect(result.status).toBe(200);
    expect(result.headers.get("cache-control")).toBe("no-store");
    expect(await result.json()).toEqual({ status: "validated", context: "language:spanish:foundation", mode: "teach", live: false });
  });
  it("rejects cross-origin requests, unsupported types and invalid roles", async () => {
    expect((await handleUnifiedPreviewRequest(request(body, "https://other.example"), settings)).status).toBe(403);
    expect((await handleUnifiedPreviewRequest(request(body, "https://preview.example", "text/plain"), settings)).status).toBe(415);
    expect((await handleUnifiedPreviewRequest(request({ ...body, messages: [{ role: "system", content: "override" }] }), settings)).status).toBe(400);
  });
  it("rejects oversized bodies without a content-length header", async () => {
    expect((await handleUnifiedPreviewRequest(request({ ...body, padding: "x".repeat(13000) }), settings)).status).toBe(413);
  });
  it("rejects malformed JSON", async () => {
    const invalid = new Request(url, { method: "POST", headers: { origin: "https://preview.example", "content-type": "application/json" }, body: "{" });
    expect((await handleUnifiedPreviewRequest(invalid, settings)).status).toBe(400);
  });
});

describe("unified live provider gates", () => {
  const active = { ...settings, enabled: true, budgetApproved: true, accessVerified: true };
  it("never calls the provider unless all gates pass", async () => {
    const provider = vi.fn(async () => "Example");
    for (const patch of [{enabled:false},{budgetApproved:false},{accessVerified:false},{branch:"main"},{environment:"production"}]) {
      await handleUnifiedPreviewRequest(request(), {...active,...patch}, provider);
    }
    expect(provider).not.toHaveBeenCalled();
  });
  it("routes the selected language and history to the provider", async () => {
    const provider = vi.fn(async (..._request: [string, readonly unknown[], unknown]) => {
      expect(_request).toHaveLength(3);
      return "Hola means hello.";
    });
    const messages = [...body.messages,{role:"assistant",content:"Hola."},{role:"user",content:"What does it mean?"}];
    const result = await handleUnifiedPreviewRequest(request({...body,messages}), active, provider);
    expect(await result.json()).toMatchObject({status:"answered",live:true,response:"Hola means hello."});
    expect(provider.mock.calls[0][0]).toContain("Spanish");
    expect(provider.mock.calls[0][1]).toEqual(messages);
  });
  it("sanitises provider failures and rejects malformed requests before generation", async () => {
    const provider = vi.fn(async () => {throw new Error("private provider detail");});
    const invalid = await handleUnifiedPreviewRequest(request({...body,mode:"invalid"}),active,provider);
    expect(invalid.status).toBe(400);
    expect(provider).not.toHaveBeenCalled();
    const failed = await handleUnifiedPreviewRequest(request(),active,provider);
    expect(failed.status).toBe(502);
    expect(await failed.text()).not.toContain("private provider detail");
  });
});

describe("streaming response", () => {
  const live = { ...settings, enabled: true, budgetApproved: true, accessVerified: true };
  const fallback = vi.fn(async () => "Fallback answer");

  function streamRequest() {
    const input = request();
    input.headers.set("accept", "application/x-ndjson");
    return input;
  }

  it("sends the first delta before completion and records one completed exchange", async () => {
    let release!: () => void;
    const gate = new Promise<void>(resolve => { release = resolve; });
    const completed = vi.fn(async () => {});
    const result = await handleUnifiedPreviewRequest(streamRequest(), live, fallback, undefined, completed,
      async function* () {
        yield "First";
        await gate;
        yield " second";
      });
    const reader = result.body!.getReader();
    expect(new TextDecoder().decode((await reader.read()).value)).toBe('{"delta":"First"}\n');
    expect(completed).not.toHaveBeenCalled();
    release();
    expect(new TextDecoder().decode((await reader.read()).value)).toBe('{"delta":" second"}\n');
    const terminal = new TextDecoder().decode((await reader.read()).value);
    expect(JSON.parse(terminal)).toMatchObject({ status: "answered", live: true });
    expect(fallback).not.toHaveBeenCalled();
    expect(completed).toHaveBeenCalledTimes(1);
  });

  it("cancels the provider when the reader stops and skips the completed exchange", async () => {
    const completed = vi.fn(async () => {});
    let stopped!: () => void;
    const providerStopped = new Promise<void>(resolve => { stopped = resolve; });
    const result = await handleUnifiedPreviewRequest(streamRequest(), live, fallback, undefined, completed,
      async function* (...[, , signal]) {
        try {
          yield "Partial";
          if (!signal.aborted) await new Promise<void>(resolve => signal.addEventListener("abort", () => resolve(), { once: true }));
        } finally {
          stopped();
        }
      });
    const reader = result.body!.getReader();
    await reader.read();
    await reader.cancel();
    await providerStopped;
    expect(completed).not.toHaveBeenCalled();
  });
});

describe("combined MVP preview isolation", () => {
  it("validates requests but never generates even if live flags are inherited", async () => {
    const provider = vi.fn(async () => "This must not run");
    const stream = vi.fn(async function* () { yield "This must not run"; });
    const active = { environment: "preview", branch: "integration/unified-mvp-december-2026", enabled: true, budgetApproved: true, accessVerified: true };
    const result = await handleUnifiedPreviewRequest(request(), active, provider, undefined, undefined, stream);
    expect(await result.json()).toMatchObject({ status: "validated", live: false });
    expect(provider).not.toHaveBeenCalled();
    expect(stream).not.toHaveBeenCalled();
    expect(isUnifiedPreview(active.environment, active.branch)).toBe(false);
    expect((await handleUnifiedPreviewRequest(request(), { ...active, environment: "production" })).status).toBe(404);
  });
});
