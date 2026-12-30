import {TutorQuotaUnavailable} from "@/features/ai-tutor/unifiedPreviewBoundary";
import {globalPortalLiveEnabled,globalWalletMode} from "@/features/ai-tutor/globalPolicy";
import {mergeGatewayCost,type GatewayCost} from "@/features/ai-tutor/gatewayCost";
import type {SupabaseClient} from "@supabase/supabase-js";
export type TrialFeature="text"|"deep"|"voice";
export const TRIAL_COSTS={text:1,deep:2,voice:2} as const;
export async function reserveTrialCredit(user:{id:string;db:SupabaseClient},feature:TrialFeature){
 if(!globalPortalLiveEnabled(process.env))throw new TutorQuotaUnavailable();
 const id=crypto.randomUUID();
 const mode=globalWalletMode(process.env);
 if(mode){
   const {data,error}=await user.db.rpc("fountain_global_reserve_credit",{p_user_id:user.id,p_environment:mode,p_id:id,p_feature:feature});
   if(error||data!==true)throw new TutorQuotaUnavailable();
   let usage:GatewayCost|undefined;
   const settle=async(delivered:boolean)=>{
     try{await user.db.rpc("fountain_global_settle_credit",{p_user_id:user.id,p_environment:mode,p_id:id,p_delivered:delivered});}catch{/* reserved until reconciled */}
     if(usage)try{await user.db.from("fountain_global_credit_debits").update({gateway_model:usage.model,gateway_generation_id:usage.generationId??null,gateway_cost_usd:usage.costUsd??null,gateway_input_tokens:usage.inputTokens??null,gateway_output_tokens:usage.outputTokens??null}).eq("id",id).eq("user_id",user.id).eq("environment",mode);}catch{/* missing cost is reported as unknown, never zero */}
   };
   return Object.assign(settle,{observeCost:(next:GatewayCost)=>{usage=mergeGatewayCost(usage,next);}});
 }
 const {data,error}=await user.db.rpc("fountain_global_reserve_trial_credit",{p_user_id:user.id,p_request_id:id,p_feature:feature});
 if(error||data!==true)throw new TutorQuotaUnavailable();
 return Object.assign(async (delivered:boolean)=>{
  // If settling fails, the debit remains reserved and no client can grant itself credit.
  try{await user.db.rpc("fountain_global_settle_trial_credit",{p_user_id:user.id,p_request_id:id,p_delivered:delivered});}catch{/* do not leak billing details */}
 },{observeCost:(_next:GatewayCost)=>{}});
}
