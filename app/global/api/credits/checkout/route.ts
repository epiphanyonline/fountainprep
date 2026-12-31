import {stripe} from "@/app/lib/stripe";
import {globalApiUser,globalReply} from "../../../access";
import {globalWalletMode,globalPurchasesEnabled,globalAdminCheckoutPilot,safeGlobalOrigin} from "@/features/ai-tutor/globalPolicy";
import {acceptedCreditTerms,creditTermsVersion} from "../../../purchaseTerms";
import {creditPack,creditSalesCurrency,PAYMENT_TYPE,validUuid} from "../../../creditPacks";
import {readCapacity,sharedCapacityAvailable} from "../../../launchSafeguards";
import {readSmallJson} from "@/features/ai-tutor/unifiedMemoryBoundary";
export const dynamic="force-dynamic";
export async function POST(request:Request){
 const mode=globalWalletMode(process.env);
 if(!mode)return globalReply(503,{error:"purchases_unavailable"});
 if(!safeGlobalOrigin(request))return globalReply(403,{error:"origin"});
 const user=await globalApiUser(request);if(!user)return globalReply(403,{error:"not_authorised"});
 const pilotOrder=globalAdminCheckoutPilot(process.env,user);
 if(!globalPurchasesEnabled(process.env)&&!pilotOrder)return globalReply(503,{error:"purchases_unavailable"});
 try{
   const currency=creditSalesCurrency(Boolean(pilotOrder),process.env);
   const body=await readSmallJson(request) as {pack?:unknown;requestId?:unknown;quotedAmount?:unknown;quotedCurrency?:unknown},pack=creditPack(body?.pack,currency);
   if(!pack||!validUuid(body?.requestId)||pilotOrder&&pack.id!=="starter")return globalReply(400,{error:"invalid_pack"});
   const termsVersion=creditTermsVersion(currency);
   if(!acceptedCreditTerms(body,termsVersion))return globalReply(400,{error:"purchase_terms_required"});
   // A stale browser or future catalogue update cannot create a differently priced USD checkout.
   if(currency==="usd"&&(body.quotedCurrency!==currency||body.quotedAmount!==pack.amount))return globalReply(409,{error:"price_changed"});
   const id=pilotOrder??body.requestId; // Pilot order is fixed server-side, independent of client retries.
   const capacity=await readCapacity(user,mode);
   if(!capacity||!sharedCapacityAvailable(capacity))return globalReply(503,{error:"capacity_unavailable"});
   const {data:init,error:initError}=await user.db.rpc("fountain_global_init_wallet",{p_user_id:user.id,p_environment:mode});
   if(initError||init!==true)return globalReply(503,{error:"wallet_unavailable"});
   const {data:wallet,error:walletError}=await user.db.from("fountain_global_wallets").select("review_required").eq("environment",mode).eq("user_id",user.id).single();
   if(walletError||!wallet||wallet.review_required)return globalReply(409,{error:"wallet_review"});
   const {error:insertError}=await user.db.from("fountain_global_credit_orders").upsert({id,user_id:user.id,environment:mode,pack:pack.id,credits:pack.credits,amount_pence:pack.amount,currency,purchase_terms_version:termsVersion,purchase_terms_accepted_at:new Date().toISOString()},{onConflict:"id",ignoreDuplicates:true});
   if(insertError)return globalReply(503,{error:"checkout_unavailable"});
   const {data:order,error}=await user.db.from("fountain_global_credit_orders").select("id,pack,credits,amount_pence,currency,status,stripe_session_id,created_at,purchase_terms_version").eq("id",id).eq("environment",mode).eq("user_id",user.id).single();
   if(error||!order||order.pack!==pack.id||order.credits!==pack.credits||order.amount_pence!==pack.amount||order.currency!==currency||order.purchase_terms_version!==termsVersion||order.status!=="pending")return globalReply(409,{error:"checkout_not_pending"});
   if(order.stripe_session_id){
     const previous=await stripe.checkout.sessions.retrieve(order.stripe_session_id);
     if(previous.status==="open"&&previous.payment_status==="unpaid"&&previous.url&&previous.livemode===(mode==="live")&&previous.metadata?.order_id===id&&previous.metadata?.user_id===user.id&&previous.currency===currency&&previous.amount_total===pack.amount)return globalReply(200,{url:previous.url});
     return globalReply(409,{error:"checkout_not_pending"});
   }
   // Do not reuse a Stripe idempotency key after its minimum retention window.
   if(Date.now()-Date.parse(order.created_at)>20*60000)return globalReply(409,{error:"checkout_not_pending"});
   const origin=new URL(request.url).origin;
   const metadata={payment_type:PAYMENT_TYPE,user_id:user.id,order_id:id,pack:pack.id,environment:mode};
   const session=await stripe.checkout.sessions.create({
     // USD checkout must not present converted amounts, regardless of account defaults.
     ...(currency==="usd"?{adaptive_pricing:{enabled:false}}:{}),
     mode:"payment",payment_method_types:["card"],client_reference_id:user.id,customer_email:user.email,
     success_url:origin+"/global?learn=credits&session_id={CHECKOUT_SESSION_ID}",cancel_url:origin+"/global?learn=credits&cancelled=1",
     line_items:[{quantity:1,price_data:{currency,unit_amount:pack.amount,product_data:{name:"Fountain Prep · "+pack.label,description:"One-time AI learning credit pack. Live tutoring is separate."}}}],
     metadata,payment_intent_data:{metadata},expires_at:Math.floor(Date.parse(order.created_at)/1000)+3600,
   },{idempotencyKey:"fountain-credit-"+mode+"-"+id});
   if(!session.url||session.livemode!==(mode==="live")||(currency==="usd"&&(session.currency!==currency||session.amount_total!==pack.amount)))return globalReply(503,{error:"checkout_unavailable"});
   const {data:linked,error:linkError}=await user.db.from("fountain_global_credit_orders").update({stripe_session_id:session.id}).eq("id",id).eq("user_id",user.id).eq("environment",mode).eq("status","pending").select("id").single();
   if(linkError||!linked)return globalReply(503,{error:"checkout_unavailable"});
   return globalReply(200,{url:session.url});
 }catch{return globalReply(503,{error:"checkout_unavailable"});}
}
