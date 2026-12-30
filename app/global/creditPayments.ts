import type Stripe from "stripe";
import type {SupabaseClient} from "@supabase/supabase-js";
import {creditPack,PAYMENT_TYPE,validUuid} from "./creditPacks";

export type CreditEnvironment="test"|"live";
export function verifiedCreditPayment(session:Stripe.Checkout.Session,mode:CreditEnvironment,expectedUser?:string){
 const m=session.metadata,pack=creditPack(m?.pack);
 if(m?.payment_type!==PAYMENT_TYPE||m.environment!==mode||session.livemode!==(mode==="live")||
   session.mode!=="payment"||session.payment_status!=="paid"||session.status!=="complete"||
   !validUuid(m.user_id)||!validUuid(m.order_id)||!pack||session.client_reference_id!==m.user_id||
   (expectedUser&&m.user_id!==expectedUser)||session.amount_total!==pack.amount||session.currency!=="gbp"||
   typeof session.payment_intent!=="string"||!session.payment_intent.startsWith("pi_")||!session.id.startsWith(mode==="live"?"cs_live_":"cs_test_"))return null;
 return {p_id:m.order_id,p_environment:mode,p_user_id:m.user_id,p_session:session.id,p_intent:session.payment_intent,p_amount:pack.amount,p_currency:"gbp"};
}
export async function fulfilCreditPayment(db:SupabaseClient,session:Stripe.Checkout.Session,mode:CreditEnvironment,expectedUser?:string){
 const verified=verifiedCreditPayment(session,mode,expectedUser);
 if(!verified)return false;
 const {data,error}=await db.rpc("fountain_global_fulfil_credit_order",verified);
 if(error)throw new Error("Credit payment reconciliation failed");
 return data===true;
}
export async function creditWebhook(db:SupabaseClient,event:Stripe.Event){
 // Only credit checkout sessions are intercepted; all bookings and academy events retain the original switch.
 const mode:CreditEnvironment=event.livemode?"live":"test";
 if(["checkout.session.completed","checkout.session.async_payment_succeeded","checkout.session.expired","checkout.session.async_payment_failed"].includes(event.type)){
   const session=event.data.object as Stripe.Checkout.Session;
   if(session.metadata?.payment_type!==PAYMENT_TYPE)return false;
   if(event.type==="checkout.session.completed"||event.type==="checkout.session.async_payment_succeeded"){
     if(session.payment_status==="paid"&&!await fulfilCreditPayment(db,session,mode))throw new Error("Credit checkout requires reconciliation");
   }else{
     const m=session.metadata;
     if(validUuid(m.order_id)&&validUuid(m.user_id)&&m.environment===mode&&session.livemode===event.livemode){
       const {error}=await db.from("fountain_global_credit_orders").update({status:"expired"}).eq("id",m.order_id).eq("user_id",m.user_id).eq("environment",mode).eq("stripe_session_id",session.id).eq("status","pending");
       if(error)throw new Error("Credit checkout expiration requires reconciliation");
     }
   }
   return true;
 }
 if(event.type==="charge.refunded"||event.type==="charge.dispute.created"){
   const obj=event.data.object as Stripe.Charge|Stripe.Dispute;
   const intent=typeof obj.payment_intent==="string"?obj.payment_intent:obj.payment_intent?.id;
   if(intent){
     // Existing gateway only processes these events for credit orders if the payment intent matches.
     const {error}=await db.rpc("fountain_global_review_credit_order",{p_intent:intent,p_environment:mode});
     if(error)throw new Error("Credit refund/dispute review failed");
   }
 }
 return false;
}
