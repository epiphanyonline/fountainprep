import {runtimePilotSettings,isReviewedPilotBranch} from "@/features/ai-tutor/pilotEnvironment";
import { handleMemoryRequest } from "@/features/ai-tutor/unifiedMemoryBoundary";
import { createLocalMemoryStore, createHostedMemoryStore } from "@/features/ai-tutor/localMemoryStore";
export const runtime="nodejs";
export const dynamic="force-dynamic";
function handle(request:Request){
  const settings={
    nodeEnv:process.env.NODE_ENV,vercel:process.env.VERCEL,
    enabled:process.env.AYO_LOCAL_MEMORY_ENABLED,url:process.env.AYO_LOCAL_SUPABASE_URL,
    anonKey:process.env.AYO_LOCAL_SUPABASE_ANON_KEY,serviceKey:process.env.AYO_LOCAL_SUPABASE_SERVICE_KEY,
  };
  const hosted={...runtimePilotSettings(process.env),enabled:process.env.AYO_HOSTED_MEMORY_ENABLED,url:process.env.NEXT_PUBLIC_SUPABASE_URL,anonKey:process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,serviceKey:process.env.SUPABASE_SERVICE_ROLE_KEY};
  if(isReviewedPilotBranch(hosted)&&hosted.enabled==="true")return handleMemoryRequest(request,settings,()=>createHostedMemoryStore(hosted),(process.env.AYO_HOSTED_MEMORY_USERS??"").split(",").map(x=>x.trim()).filter(Boolean),hosted);
  return handleMemoryRequest(request,settings,()=>createLocalMemoryStore(settings),
    (process.env.AYO_LOCAL_MEMORY_USERS??"").split(",").map(x=>x.trim()).filter(Boolean));
}
export const GET=handle;
export const POST=handle;
export const DELETE=handle;
