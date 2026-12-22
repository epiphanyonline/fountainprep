import {cookies} from "next/headers";
import {globalApiUser,globalReply,GLOBAL_COOKIE} from "../../access";
import {globalPilotEnabled,safeGlobalOrigin} from "@/features/ai-tutor/globalPolicy";
export const dynamic="force-dynamic";
export async function POST(request:Request){
  if(!globalPilotEnabled(process.env))return globalReply(404,{error:"not_found"});
  if(!safeGlobalOrigin(request))return globalReply(403,{error:"origin"});
  if(!(await globalApiUser(request)))return globalReply(403,{error:"not_authorised"});
  const token=request.headers.get("authorization")!.slice(7);
  (await cookies()).set(GLOBAL_COOKIE,token,{httpOnly:true,secure:true,sameSite:"strict",path:"/global",maxAge:1800});
  return globalReply(200,{status:"authorised"});
}
export async function DELETE(request:Request){
  if(!safeGlobalOrigin(request))return globalReply(403,{error:"origin"});
  (await cookies()).set(GLOBAL_COOKIE,"",{httpOnly:true,secure:true,sameSite:"strict",path:"/global",maxAge:0});
  return globalReply(200,{status:"closed"});
}
