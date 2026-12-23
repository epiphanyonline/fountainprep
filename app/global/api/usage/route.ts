import {globalApiUser,globalReply} from "../../access";
import {globalLiveEnabled,globalPilotEnabled} from "@/features/ai-tutor/globalPolicy";
import {TRIAL_COSTS} from "../../trialCredits";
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
  const {data:wallet,error:walletError}=await user.db.from("fountain_global_trial_credit_days").select("granted,remaining").eq("user_id",user.id).eq("day",day).maybeSingle();
  if(walletError)return globalReply(503,{error:"credit_unavailable"});
  const {data:events,error:eventsError}=await user.db.from("fountain_global_trial_credit_events").select("feature,cost,status,created_at").eq("user_id",user.id).eq("day",day).order("created_at",{ascending:false}).limit(12);
  if(eventsError)return globalReply(503,{error:"credit_unavailable"});
  const trialCredits={granted:wallet?.granted??Math.max(0,10-used),remaining:wallet?.remaining??Math.max(0,10-used),costs:TRIAL_COSTS,purchasesEnabled:false,history:events??[]};
  return globalReply(200,{trialCredits,source:"pilot",features:globalLiveEnabled(process.env)?["text","voice"]:[],dailyRequests:PILOT_ALLOWANCES.userDaily,used,remaining:Math.max(0,PILOT_ALLOWANCES.userDaily-used),day});
}
