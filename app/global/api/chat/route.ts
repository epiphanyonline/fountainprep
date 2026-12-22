import {globalApiUser,globalReply} from "../../access";
import {globalLiveEnabled,globalPilotEnabled,safeGlobalOrigin} from "@/features/ai-tutor/globalPolicy";
import {handleUnifiedPreviewRequest,TutorQuotaUnavailable} from "@/features/ai-tutor/unifiedPreviewBoundary";
import {queryTutorGateway,streamTutorGateway} from "@/features/ai-tutor/tutorGateway";
export const dynamic="force-dynamic";
export const maxDuration=45;
export async function POST(request:Request){
  if(!globalPilotEnabled(process.env))return globalReply(404,{error:"not_found"});
  if(!safeGlobalOrigin(request))return globalReply(403,{error:"origin"});
  const user=await globalApiUser(request);
  if(!user)return globalReply(403,{error:"not_authorised"});
  const enabled=globalLiveEnabled(process.env);
  async function reserve(){
    if(!globalLiveEnabled(process.env))throw new TutorQuotaUnavailable();
    const {data,error}=await user!.db.rpc("ayo_reserve_pilot_usage",{p_user_id:user!.id,p_feature:"text"});
    if(error||data!==true)throw new TutorQuotaUnavailable();
  }
  return handleUnifiedPreviewRequest(request,{globalVerified:true,enabled,accessVerified:true,budgetApproved:enabled},
    async(prompt,messages)=>{await reserve();return queryTutorGateway(prompt,messages);},undefined,undefined,
    async function*(prompt,messages,signal){signal.throwIfAborted();await reserve();yield* streamTutorGateway(prompt,messages,signal);});
}
