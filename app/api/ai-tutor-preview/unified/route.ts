import { assessmentTeachingContext } from "@/features/ai-tutor/assessmentTeachingContext";
import { buildSnapshot } from "@/features/ai-tutor/unifiedMemoryPersistence";
import { contextKey } from "@/features/ai-tutor/learningContext";
import { textPilotAccess } from "@/features/ai-tutor/textPilotAccess";
import { handleUnifiedPreviewRequest, unifiedLiveAllowed } from "@/features/ai-tutor/unifiedPreviewBoundary";
import { queryTutorGateway } from "@/features/ai-tutor/tutorGateway";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  const settings = {
    environment: process.env.VERCEL_ENV,
    branch: process.env.VERCEL_GIT_COMMIT_REF,
    enabled: process.env.FOUNTAIN_UNIFIED_AI_ENABLED === "true",
    budgetApproved: process.env.FOUNTAIN_UNIFIED_BUDGET_APPROVED === "true",
    accessVerified: process.env.FOUNTAIN_UNIFIED_ACCESS_VERIFIED === "true",
  };
  if (unifiedLiveAllowed(settings)) {
    if(request.headers.get("origin")!==new URL(request.url).origin)return Response.json({error:"origin_not_allowed"},{status:403});
    try {
      const {userId,db}=await textPilotAccess(request);
      return handleUnifiedPreviewRequest(request,settings,async(prompt,messages)=>{
        const {data,error}=await db.rpc("ayo_reserve_pilot_usage",{p_user_id:userId,p_feature:"text"});
        if(error||data!==true)throw Error("Quota unavailable");
        return queryTutorGateway(prompt,messages);
      },async input=>{
        if(process.env.AYO_HOSTED_MEMORY_ENABLED!=="true")return "";
        const {data:enrollment,error}=await db.from("ayo_memory_pilot_enrollment").select("enrollment_id").eq("user_id",userId).maybeSingle();
        if(error||!enrollment)return "";
        const {data:attempts,error:attemptError}=await db.from("ayo_memory_pilot_attempt").select("context_key,question_id,correct").eq("user_id",userId).eq("enrollment_id",enrollment.enrollment_id).eq("context_key",contextKey(input.context)).limit(100);
        if(attemptError)return "";
        return assessmentTeachingContext(input.context,buildSnapshot(attempts??[],[]).evidence);
      });
    }catch{return Response.json({error:"not_authorised"},{status:403,headers:{"Cache-Control":"no-store"}});}
  }
  return handleUnifiedPreviewRequest(request,settings);
}
