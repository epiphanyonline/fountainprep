import {globalLiveEnabled} from "./globalPolicy";
import {runtimePilotSettings} from "./pilotEnvironment";
import {unifiedLiveAllowed} from "./unifiedPreviewBoundary";
/**
 * Preview-only Vercel AI Gateway provider.
 *
 * Only Vercel's project-scoped OIDC token is accepted: this ensures the
 * existing $5/month Fountain Prep PROJECT budget applies. API keys are
 * deliberately not accepted, as their spend does not count against it.
 * Confirm account model eligibility before spending any free credits.
 */
import type { TutorChatMessage } from "./conversationBoundary";

const GATEWAY = "https://ai-gateway.vercel.sh/v1";
const CANDIDATE_MODELS = [
  "openai/gpt-4.1-mini",
  "openai/gpt-5-mini",
  "google/gemini-2.5-flash",
] as const;
let cached: { model: string; expiresAt: number } | null = null;

async function oidcToken(): Promise<string> {
  // Restrict the experiment to the reviewed Fountain Prep branch.
  if (!globalLiveEnabled(process.env) && (process.env.VERCEL_ENV !== "preview" ||
      (process.env.VERCEL_GIT_COMMIT_REF !== "feature/personal-ai-exam-tutor" &&
       !unifiedLiveAllowed({...runtimePilotSettings(process.env),enabled:process.env.FOUNTAIN_UNIFIED_AI_ENABLED==="true",budgetApproved:process.env.FOUNTAIN_UNIFIED_BUDGET_APPROVED==="true",accessVerified:process.env.FOUNTAIN_UNIFIED_ACCESS_VERIFIED==="true"})))) {
    throw new Error("Preview branch not permitted");
  }
  // Vercel makes the rotating OIDC token available on incoming function
  // requests via x-vercel-oidc-token. VERCEL_OIDC_TOKEN is normally build-time
  // or local-development only. Never fall back to a standalone API key.
  if (process.env.VERCEL_OIDC_TOKEN) return process.env.VERCEL_OIDC_TOKEN;
  try {
    const { headers } = await import("next/headers");
    const token = (await headers()).get("x-vercel-oidc-token");
    if (token) return token;
  } catch {
    // Not in an active Next.js request context, or OIDC not enabled.
  }
  throw new Error("Missing project-scoped AI Gateway OIDC token");
}

type ModelAvailability = {
  data?: Array<{
    id?: string;
    model_eligibility?: { status?: string };
  }>;
};
function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

/** GET is a no-spend availability check, not a text generation. */
export async function getEligibleTutorModel(signal?: AbortSignal): Promise<string> {
  const token = await oidcToken();
  signal?.throwIfAborted();
  if (cached && Date.now() < cached.expiresAt) return cached.model;

  const ctrl = new AbortController();
  const timeout = setTimeout(() => ctrl.abort(), 8000);
  try {
    const response = await fetch(`${GATEWAY}/models?include_availability`, {
      method: "GET", cache: "no-store", signal: signal ? AbortSignal.any([signal, ctrl.signal]) : ctrl.signal,
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) throw new Error("Model eligibility unavailable");
    const result: unknown = await response.json();
    if (!record(result) || !Array.isArray(result.data)) {
      throw new Error("Unexpected eligibility data");
    }
    const models = result as ModelAvailability;
    const selection = CANDIDATE_MODELS.find(candidate =>
      models.data?.some(model =>
        model.id === candidate && model.model_eligibility?.status === "eligible"
      )
    );
    if (!selection) throw new Error("No eligible low-cost preview model");
    cached = { model: selection, expiresAt: Date.now() + 60_000 };
    return selection;
  } finally { clearTimeout(timeout); }
}

export async function queryTutorGateway(
  systemPrompt: string,
  messages: readonly TutorChatMessage[],
): Promise<string> {
  const token = await oidcToken();
  const model = await getEligibleTutorModel();

  const ctrl = new AbortController();
  const timeout = setTimeout(() => ctrl.abort(), 18_000);
  try {
    const response = await fetch(`${GATEWAY}/chat/completions`, {
      method: "POST", cache: "no-store", signal: ctrl.signal,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: systemPrompt },
          ...messages.map(m => ({ role: m.role, content: m.content })),
        ],
        max_completion_tokens: 520,
        stream: false,
      }),
    });
    if (!response.ok) throw new Error("AI Gateway generation unavailable");
    const result: unknown = await response.json();
    if (!record(result) || !Array.isArray(result.choices)) {
      throw new Error("Unexpected gateway result");
    }
    const first: unknown = result.choices[0];
    if (!record(first) || !record(first.message) ||
        typeof first.message.content !== "string" ||
        !first.message.content.trim()) throw new Error("Missing tutor reply");
    return first.message.content;
  } finally { clearTimeout(timeout); }
}

/** Genuine upstream SSE streaming, bounded and cancellable. */
export async function* streamTutorGateway(prompt:string,messages:readonly TutorChatMessage[],signal:AbortSignal):AsyncGenerator<string>{
 const token=await oidcToken(),model=await getEligibleTutorModel(signal);
 signal.throwIfAborted();
 const ctrl=new AbortController();
 const cancel=()=>ctrl.abort();
 signal.addEventListener("abort",cancel,{once:true});if(signal.aborted)cancel();
 const timer=setTimeout(cancel,30000);
 try{
 const response=await fetch(GATEWAY+"/chat/completions",{method:"POST",cache:"no-store",signal:ctrl.signal,headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},body:JSON.stringify({model,messages:[{role:"system",content:prompt},...messages],max_completion_tokens:520,stream:true})});
 if(!response.ok||!response.body)throw Error("Streaming unavailable");
 const reader=response.body.getReader(),decoder=new TextDecoder();let buffer="",total=0,doneMarker=false;
 try{
 while(!doneMarker){
 const next=await reader.read();if(next.done)break;
 buffer+=decoder.decode(next.value,{stream:true});if(buffer.length>65536)throw Error("Invalid stream");
 let end:number;
 while((end=buffer.indexOf("\n"))>=0){
 const line=buffer.slice(0,end).trim();buffer=buffer.slice(end+1);
 if(!line.startsWith("data:"))continue;const raw=line.slice(5).trim();
 if(raw==="[DONE]"){doneMarker=true;break;}
 const event=JSON.parse(raw);if(event.error)throw Error("Gateway stream error");
 const delta=event.choices?.[0]?.delta?.content;
 if(typeof delta==="string"&&delta){const chunk=delta.slice(0,1300-total);total+=chunk.length;if(chunk)yield chunk;if(total>=1300)return;}
 }
 }
 if(!doneMarker||!total)throw Error("Incomplete stream");
 }finally{await reader.cancel().catch(()=>undefined);reader.releaseLock();}
 }finally{clearTimeout(timer);signal.removeEventListener("abort",cancel);ctrl.abort();}
}
