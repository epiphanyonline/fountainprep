import { isReviewedPilotBranch, type PilotBranchSettings } from "./pilotEnvironment";
import { isUnifiedWorkspacePreview } from "./previewScope";
import { contextKey } from "./learningContext";
import { buildUnifiedTutorPrompt, validateUnifiedChat, type UnifiedChatInput } from "./unifiedConversation";
import { MAX_RESPONSE_CHARS, GLOBAL_CHAT_LIMITS, type TutorChatMessage } from "./conversationBoundary";

export function isUnifiedPreview(environment: string | undefined, branch: string | undefined): boolean {
  return environment === "preview" && branch === "feature/unified-ai-tutor";
}
export function unifiedLiveAllowed(settings: PilotBranchSettings & { enabled?: boolean; budgetApproved?: boolean; accessVerified?: boolean }): boolean {
  return isReviewedPilotBranch(settings) &&
    settings.enabled === true && settings.budgetApproved === true && settings.accessVerified === true;
}
export class TutorQuotaUnavailable extends Error {}

const MAX_BYTES = 12000;
function reply(status: number, body: object): Response {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

/** Preview transport: validation by default, generation only after all independent gates. */
export async function handleUnifiedPreviewRequest(
  request: Request, settings: PilotBranchSettings & { enabled?: boolean; budgetApproved?: boolean; accessVerified?: boolean },
  provider?: (prompt:string,messages:readonly TutorChatMessage[],input:UnifiedChatInput)=>Promise<string>,
  teachingContext?: (input: UnifiedChatInput) => Promise<string>,
  onCompleted?: (input: UnifiedChatInput) => Promise<void>,
  streamProvider?: (prompt:string,messages:UnifiedChatInput["messages"],signal:AbortSignal,input:UnifiedChatInput)=>AsyncIterable<string>,
): Promise<Response> {
  if (!settings.globalVerified && !isUnifiedWorkspacePreview(settings.environment, settings.branch)) return reply(404, { error: "not_found" });
  if (request.method !== "POST") return reply(405, { error: "method_not_allowed" });
  try {
    const origin = new URL(request.headers.get("origin") ?? "");
    if (origin.protocol !== "https:" || origin.origin !== new URL(request.url).origin) {
      return reply(403, { error: "origin_not_allowed" });
    }
  } catch { return reply(403, { error: "origin_not_allowed" }); }
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return reply(415, { error: "unsupported_media_type" });
  }
  const maxBytes=settings.globalVerified?GLOBAL_CHAT_LIMITS.requestBytes:MAX_BYTES;
  const length = Number(request.headers.get("content-length") ?? "0");
  if (!Number.isSafeInteger(length) || length < 0 || length > maxBytes) return reply(413, { error: "payload_too_large" });
  let input: UnifiedChatInput | null;
  try {
    const reader = request.body?.getReader();
    if (!reader) return reply(400, { error: "invalid_json" });
    const decoder = new TextDecoder("utf-8", { fatal: true });
    let size = 0, raw = "";
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > maxBytes) {
          await reader.cancel().catch(() => undefined);
          return reply(413, { error: "payload_too_large" });
        }
        raw += decoder.decode(value, { stream: true });
      }
      raw += decoder.decode();
    } finally { reader.releaseLock(); }
    input = validateUnifiedChat(JSON.parse(raw) as unknown,settings.globalVerified===true);
  } catch { return reply(400, { error: "invalid_json" }); }
  if (!input) return reply(400, { error: "invalid_chat" });
  const responseLimit=settings.globalVerified?(input.depth==="deep"?GLOBAL_CHAT_LIMITS.responseChars:2400):MAX_RESPONSE_CHARS;
  const metadata = { context: contextKey(input.context), mode: input.mode };
  if (!unifiedLiveAllowed(settings)) return reply(200, { status: "validated", ...metadata, live: false });
  if (!provider) return reply(503, { error: "model_unavailable" });
  try {
    const guidance = teachingContext ? await teachingContext(input) : "";
    const prompt=[buildUnifiedTutorPrompt(input),guidance].filter(Boolean).join("\n\n");
    if(streamProvider && request.headers.get("accept")==="application/x-ndjson"){
      const ctrl=new AbortController();const abort=()=>ctrl.abort();request.signal.addEventListener("abort",abort,{once:true});if(request.signal.aborted)abort();
      const encoder=new TextEncoder();
      const stream=new ReadableStream<Uint8Array>({
        async start(controller){
          const send=(value:object)=>controller.enqueue(encoder.encode(JSON.stringify(value)+"\n"));
          try{
            ctrl.signal.throwIfAborted();
            let total=0;
            for await(const delta of streamProvider(prompt,input.messages,ctrl.signal,input)){
              if(ctrl.signal.aborted)break;
              const chunk=delta.slice(0,responseLimit-total);total+=chunk.length;if(chunk)send({delta:chunk});if(total>=responseLimit)break;
            }
            if(!ctrl.signal.aborted){if(!total)throw Error("Empty reply");if(onCompleted)await onCompleted(input).catch(()=>undefined);send({status:"answered",...metadata,live:true});}
          }catch(error){if(!ctrl.signal.aborted)send({error:error instanceof TutorQuotaUnavailable?"quota_unavailable":"model_unavailable"});}
          finally{request.signal.removeEventListener("abort",abort);try{controller.close();}catch{}}
        },
        cancel(){ctrl.abort();}
      });
      return new Response(stream,{headers:{"Content-Type":"application/x-ndjson","Cache-Control":"no-store","X-Accel-Buffering":"no"}});
    }
    const result = await provider(prompt, input.messages,input);
    if (typeof result !== "string" || !result.trim()) return reply(502, { error: "model_unavailable" });
    if (onCompleted) await onCompleted(input).catch(() => undefined);
    return reply(200, { status: "answered", ...metadata, live: true, response: result.trim().slice(0, responseLimit) });
  } catch (error) {
    return error instanceof TutorQuotaUnavailable ? reply(429, { error: "quota_unavailable" }) : reply(502, { error: "model_unavailable" });
  }
}
