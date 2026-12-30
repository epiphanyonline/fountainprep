import {TutorQuotaUnavailable} from "@/features/ai-tutor/unifiedPreviewBoundary";
import {globalPortalLiveEnabled,globalWalletMode} from "@/features/ai-tutor/globalPolicy";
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
   return async(delivered:boolean)=>{try{await user.db.rpc("fountain_global_settle_credit",{p_user_id:user.id,p_environment:mode,p_id:id,p_delivered:delivered});}catch{/* reserved until reconciled */}};
 }
 const {data,error}=await user.db.rpc("fountain_global_reserve_trial_credit",{p_user_id:user.id,p_request_id:id,p_feature:feature});
 if(error||data!==true)throw new TutorQuotaUnavailable();
 return async (delivered:boolean)=>{
  // If settling fails, the debit remains reserved and no client can grant itself credit.
  try{await user.db.rpc("fountain_global_settle_trial_credit",{p_user_id:user.id,p_request_id:id,p_delivered:delivered});}catch{/* do not leak billing details */}
 };
}
