import {globalApiUser,globalReply} from "../../access";
import {globalLiveEnabled,globalPilotEnabled} from "@/features/ai-tutor/globalPolicy";
import {PILOT_ALLOWANCES} from "@/features/ai-tutor/pilotEntitlements";
export const dynamic="force-dynamic";
export async function GET(request:Request){
  if(!globalPilotEnabled(process.env))return globalReply(404,{error:"not_found"});
  const user=await globalApiUser(request);
  if(!user)return globalReply(403,{error:"not_authorised"});
  const day=new Date().toISOString().slice(0,10);
  const {data,error}=await user.db.from("ayo_pilot_usage").select("used").eq("day",day).eq("scope","user:"+user.id).maybeSingle();
  if(error)return globalReply(503,{error:"usage_unavailable"});
  const used=data?.used??0;
  return globalReply(200,{source:"pilot",features:globalLiveEnabled(process.env)?["text","voice"]:[],dailyRequests:PILOT_ALLOWANCES.userDaily,used,remaining:Math.max(0,PILOT_ALLOWANCES.userDaily-used),day});
}
