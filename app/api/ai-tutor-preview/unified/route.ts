import { runtimePilotSettings } from "@/features/ai-tutor/pilotEnvironment";
import { assessmentTeachingContext } from "@/features/ai-tutor/assessmentTeachingContext";
import { buildSnapshot } from "@/features/ai-tutor/unifiedMemoryPersistence";
import { contextKey } from "@/features/ai-tutor/learningContext";
import { textPilotAccess } from "@/features/ai-tutor/textPilotAccess";
import { handleUnifiedPreviewRequest, TutorQuotaUnavailable, unifiedLiveAllowed } from "@/features/ai-tutor/unifiedPreviewBoundary";
import { queryTutorGateway, streamTutorGateway } from "@/features/ai-tutor/tutorGateway";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  const settings = {
    ...runtimePilotSettings(process.env),
    enabled: process.env.FOUNTAIN_UNIFIED_AI_ENABLED === "true",
    budgetApproved: process.env.FOUNTAIN_UNIFIED_BUDGET_APPROVED === "true",
    accessVerified: process.env.FOUNTAIN_UNIFIED_ACCESS_VERIFIED === "true",
  };
  if (unifiedLiveAllowed(settings)) {
    if(request.headers.get("origin")!==new URL(request.url).origin)return Response.json({error:"origin_not_allowed"},{status:403});
    try {
      const {userId,db}=await textPilotAccess(request);
      let enrollmentId:string|undefined;
      return handleUnifiedPreviewRequest(request,settings,async(prompt,messages)=>{
        const {data,error}=await db.rpc("ayo_reserve_pilot_usage",{p_user_id:userId,p_feature:"text"});
        if(error||data!==true)throw new TutorQuotaUnavailable();
        return queryTutorGateway(prompt,messages);
      },async input=>{
        if(process.env.AYO_HOSTED_MEMORY_ENABLED!=="true" || !(process.env.AYO_HOSTED_MEMORY_USERS??"").split(",").some(id=>id.trim()===userId))return "";
        const {data:enrollment,error}=await db.from("ayo_memory_pilot_enrollment").select("enrollment_id").eq("user_id",userId).maybeSingle();
        if(error||!enrollment)return "";
        enrollmentId=enrollment.enrollment_id;
        const {data:attempts,error:attemptError}=await db.from("ayo_memory_pilot_attempt").select("context_key,question_id,correct").eq("user_id",userId).eq("enrollment_id",enrollment.enrollment_id).eq("context_key",contextKey(input.context)).limit(100);
        if(attemptError)return "";
        return assessmentTeachingContext(input.context,buildSnapshot(attempts??[],[]).evidence);
      },async input=>{
        if(!enrollmentId)return;
        // The composite foreign key prevents writing after consent withdrawal.
        const {error}=await db.from("ayo_memory_pilot_exchange").insert({
          user_id:userId,enrollment_id:enrollmentId,event_id:crypto.randomUUID(),
          context_key:contextKey(input.context),mode:input.mode,
        });
        if(error)throw Error("Learning activity could not be recorded");
      },async function*(prompt,messages,signal){
        signal.throwIfAborted();
        const {data,error}=await db.rpc("ayo_reserve_pilot_usage",{p_user_id:userId,p_feature:"text"});
        if(error||data!==true)throw new TutorQuotaUnavailable();
        yield* streamTutorGateway(prompt,messages,signal);
      });
    }catch{return Response.json({error:"not_authorised"},{status:403,headers:{"Cache-Control":"no-store"}});}
  }
  return handleUnifiedPreviewRequest(request,settings);
}
