import {globalApiIdentity,globalReply} from "../../access";
import {globalWalletMode,safeGlobalOrigin} from "@/features/ai-tutor/globalPolicy";
import {readSmallJson} from "@/features/ai-tutor/unifiedMemoryBoundary";
import {GLOBAL_ACK_VERSION} from "../../launchSafeguards";
export const dynamic="force-dynamic";
export async function POST(request:Request){
 const mode=globalWalletMode(process.env);
 if(!mode)return globalReply(404,{error:"not_found"});
 if(!safeGlobalOrigin(request))return globalReply(403,{error:"origin"});
 const user=await globalApiIdentity(request);if(!user)return globalReply(403,{error:"not_authorised"});
 try{
  const body=await readSmallJson(request) as {version?:unknown;adult?:unknown;responsible?:unknown};
  if(body?.version!==GLOBAL_ACK_VERSION||body.adult!==true||body.responsible!==true)return globalReply(400,{error:"acknowledgement_required"});
  const {error}=await user.db.from("fountain_global_release_acknowledgements").upsert({user_id:user.id,environment:mode,version:GLOBAL_ACK_VERSION},{onConflict:"user_id,environment,version",ignoreDuplicates:true});
  if(error)return globalReply(503,{error:"acknowledgement_unavailable"});
  return globalReply(200,{status:"accepted"});
 }catch{return globalReply(503,{error:"acknowledgement_unavailable"});}
}
