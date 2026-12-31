import {globalApiUser,globalReply} from "../../access";
import {globalPortalLiveEnabled,globalAudioEnabled,globalPortalEnabled,globalWalletMode,globalPurchasesEnabled,globalAdminCheckoutPilot} from "@/features/ai-tutor/globalPolicy";
import {readCapacity,sharedCapacityAvailable,usableCredits} from "../../launchSafeguards";
import {creditDisplayCurrency,creditLocalizationEnabled} from "../../creditLocalization";
import {TRIAL_COSTS} from "../../trialCredits";
import {PILOT_ALLOWANCES} from "@/features/ai-tutor/pilotEntitlements";
export const dynamic="force-dynamic";
export async function GET(request:Request){
  if(!globalPortalEnabled(process.env))return globalReply(404,{error:"not_found"});
  const user=await globalApiUser(request);
  if(!user)return globalReply(403,{error:"not_authorised"});
  const day=new Date().toISOString().slice(0,10);
  const mode=globalWalletMode(process.env);
  if(mode){
    const {data:init,error:initError}=await user.db.rpc("fountain_global_init_wallet",{p_user_id:user.id,p_environment:mode});
    if(initError||init!==true)return globalReply(503,{error:"credit_unavailable"});
    const {data:wallet,error:walletError}=await user.db.from("fountain_global_wallets").select("free_remaining,paid_remaining,review_required").eq("user_id",user.id).eq("environment",mode).single();
    const {data:events,error:eventsError}=await user.db.from("fountain_global_credit_debits").select("feature,free_cost,paid_cost,status,created_at,gateway_model").eq("user_id",user.id).eq("environment",mode).order("created_at",{ascending:false}).limit(12);
    const {data:orders,error:ordersError}=await user.db.from("fountain_global_credit_orders").select("id,pack,credits,amount_pence,status,created_at,stripe_session_id").eq("user_id",user.id).eq("environment",mode).order("created_at",{ascending:false}).limit(12);
    const capacity=await readCapacity(user,mode);
    if(walletError||eventsError||ordersError||!wallet||!capacity)return globalReply(503,{error:"credit_unavailable"});
    const pilotOrder=globalAdminCheckoutPilot(process.env,user);
    const localizedPricing=creditLocalizationEnabled(mode,Boolean(pilotOrder),process.env);
    const pilotStatus=pilotOrder?(orders??[]).find(order=>order.id===pilotOrder)?.status:undefined;
    const dailyRequests=capacity.dailyRequests,used=capacity.used,sharedAvailable=sharedCapacityAvailable(capacity);
    const available=usableCredits(wallet.free_remaining,wallet.paid_remaining,capacity);
    const capacityNotice=!sharedAvailable?(capacity.sharedMonthlyRemaining===0?"Monthly AI capacity has been reached. Top-ups are paused until capacity is renewed.":"Daily AI capacity has been reached. Top-ups are paused until capacity resets."):(capacity.personalRemaining===0?"Your daily AI request allowance has been reached. Your credits remain in your wallet.":wallet.free_remaining>0&&capacity.starterPoolRemaining<wallet.free_remaining?"Some starter credits are temporarily unavailable under the shared monthly allowance. Your purchased credits are not affected.":null);
    return globalReply(200,{source:"wallet",mode,localizedPricing,displayCurrency:localizedPricing?creditDisplayCurrency(request.headers):"GBP",trialCredits:{granted:10,remaining:wallet.free_remaining+wallet.paid_remaining,usable:available,free:wallet.free_remaining,paid:wallet.paid_remaining,reviewRequired:wallet.review_required,costs:TRIAL_COSTS,purchasesEnabled:(globalPurchasesEnabled(process.env)||Boolean(pilotOrder&&(!pilotStatus||pilotStatus==="pending")))&&!wallet.review_required&&sharedAvailable,purchasePilot:Boolean(pilotOrder),capacityNotice,history:(events??[]).map(event=>({feature:event.gateway_model==="fountain-kids-guided"?"kids_lesson":event.feature,free_cost:event.free_cost,paid_cost:event.paid_cost,status:event.status,created_at:event.created_at,cost:event.free_cost+event.paid_cost})),orders:orders??[]},features:globalPortalLiveEnabled(process.env)?["text",...(globalAudioEnabled(process.env)?["voice"]:[])]:[],dailyRequests,used,remaining:Math.min(capacity.personalRemaining,capacity.sharedDailyRemaining,capacity.sharedMonthlyRemaining),day});
  }
  const {data,error}=await user.db.from("ayo_pilot_usage").select("used").eq("day",day).eq("scope","user:"+user.id).maybeSingle();
  if(error)return globalReply(503,{error:"usage_unavailable"});
  const used=data?.used??0;
  const {data:wallet,error:walletError}=await user.db.from("fountain_global_trial_credit_days").select("granted,remaining").eq("user_id",user.id).eq("day",day).maybeSingle();
  if(walletError)return globalReply(503,{error:"credit_unavailable"});
  const {data:events,error:eventsError}=await user.db.from("fountain_global_trial_credit_events").select("feature,cost,status,created_at").eq("user_id",user.id).eq("day",day).order("created_at",{ascending:false}).limit(12);
  if(eventsError)return globalReply(503,{error:"credit_unavailable"});
  const trialCredits={granted:wallet?.granted??Math.max(0,10-used),remaining:wallet?.remaining??Math.max(0,10-used),costs:TRIAL_COSTS,purchasesEnabled:false,history:events??[]};
  return globalReply(200,{trialCredits,source:"pilot",features:globalPortalLiveEnabled(process.env)?["text","voice"]:[],dailyRequests:PILOT_ALLOWANCES.userDaily,used,remaining:Math.max(0,PILOT_ALLOWANCES.userDaily-used),day});
}
