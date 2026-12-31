import type Stripe from "stripe";
import type {SupabaseClient} from "@supabase/supabase-js";
import {creditPack,isCreditCurrency,PAYMENT_TYPE,validUuid} from "./creditPacks";

export type CreditEnvironment="test"|"live";
export function verifiedCreditPayment(session:Stripe.Checkout.Session,mode:CreditEnvironment,expectedUser?:string){
 const m=session.metadata,currency=session.currency;
 if(!isCreditCurrency(currency))return null;
 const pack=creditPack(m?.pack,currency);
 if(m?.payment_type!==PAYMENT_TYPE||m.environment!==mode||session.livemode!==(mode==="live")||
   session.mode!=="payment"||session.payment_status!=="paid"||session.status!=="complete"||
   !validUuid(m.user_id)||!validUuid(m.order_id)||!pack||session.client_reference_id!==m.user_id||
   (expectedUser&&m.user_id!==expectedUser)||session.amount_total!==pack.amount||
   typeof session.payment_intent!=="string"||!session.payment_intent.startsWith("pi_")||!session.id.startsWith(mode==="live"?"cs_live_":"cs_test_"))return null;
 return {p_id:m.order_id,p_environment:mode,p_user_id:m.user_id,p_session:session.id,p_intent:session.payment_intent,p_amount:pack.amount,p_currency:currency};
}
type StripeReader=Pick<Stripe,"paymentIntents"|"charges">;
function creditIntentMetadata(intent:Stripe.PaymentIntent,mode:CreditEnvironment){
 const m=intent.metadata,currency=intent.currency;
 if(!isCreditCurrency(currency))return null;
 const pack=creditPack(m?.pack,currency);
 if(m?.payment_type!==PAYMENT_TYPE||m.environment!==mode||intent.livemode!==(mode==="live")||
   !validUuid(m.user_id)||!validUuid(m.order_id)||!pack||intent.amount!==pack.amount)return null;
 return {p_id:m.order_id,p_user_id:m.user_id,p_environment:mode,p_intent:intent.id,p_amount:pack.amount,p_currency:currency};
}
async function reviewCreditIntent(db:SupabaseClient,intent:Stripe.PaymentIntent,mode:CreditEnvironment){
 const metadata=creditIntentMetadata(intent,mode);
 if(!metadata)return false;
 const {data,error}=await db.rpc("fountain_global_review_credit_intent",metadata);
 if(error||data!==true)throw new Error("Credit refund/dispute requires reconciliation");
 return true;
}
async function settleCreditPayment(db:SupabaseClient,gateway:StripeReader,session:Stripe.Checkout.Session,mode:CreditEnvironment,expectedUser?:string):Promise<"paid"|"review"|"invalid">{
 const verified=verifiedCreditPayment(session,mode,expectedUser);
 if(!verified)return "invalid";
 // A historical Checkout event or return URL may still say paid after a reversal.
 const intent=await gateway.paymentIntents.retrieve(verified.p_intent,{expand:["latest_charge.balance_transaction"]});
 const metadata=creditIntentMetadata(intent,mode);
 if(!metadata||metadata.p_id!==verified.p_id||metadata.p_user_id!==verified.p_user_id||
   metadata.p_intent!==verified.p_intent||metadata.p_amount!==verified.p_amount||metadata.p_currency!==verified.p_currency)return "invalid";
 const charge=intent.latest_charge;
 if(!charge||typeof charge==="string"||charge.livemode!==intent.livemode)return "invalid";
 if(charge.disputed||charge.refunded||charge.amount_refunded>0){
   await reviewCreditIntent(db,intent,mode);
   return "review";
 }
 if(intent.status!=="succeeded"||intent.amount_received!==verified.p_amount||!charge.paid||!charge.captured||
   charge.amount_captured!==verified.p_amount||charge.currency!==verified.p_currency)return "invalid";
 const {data,error}=await db.rpc("fountain_global_fulfil_credit_order",verified);
 if(error)throw new Error("Credit payment reconciliation failed");
 if(data===true){
   const balance=charge.balance_transaction;
   if(balance&&typeof balance!=="string"&&balance.currency==="gbp"&&Number.isSafeInteger(balance.fee)&&balance.fee>=0){
     // Finance telemetry must not invalidate an already committed fulfilment.
     try{const telemetry=verified.p_currency==="usd"?Number.isSafeInteger(balance.amount)&&balance.amount>0?{stripe_fee_pence:balance.fee,settled_gbp_amount_pence:balance.amount}:null:{stripe_fee_pence:balance.fee};
       if(telemetry)await db.from("fountain_global_credit_orders").update(telemetry).eq("id",verified.p_id).eq("environment",mode).eq("stripe_intent_id",verified.p_intent);}catch{/* dashboard shows a fee estimate until reconciled */}
   }
 }
 return data===true?"paid":"invalid";
}
export async function fulfilCreditPayment(db:SupabaseClient,gateway:StripeReader,session:Stripe.Checkout.Session,mode:CreditEnvironment,expectedUser?:string){
 return await settleCreditPayment(db,gateway,session,mode,expectedUser)==="paid";
}
export async function creditWebhook(db:SupabaseClient,gateway:StripeReader,event:Stripe.Event){
 // Only credit checkout sessions are intercepted; all bookings and academy events retain the original switch.
 const mode:CreditEnvironment=event.livemode?"live":"test";
 if(["checkout.session.completed","checkout.session.async_payment_succeeded","checkout.session.expired","checkout.session.async_payment_failed"].includes(event.type)){
   const session=event.data.object as Stripe.Checkout.Session;
   if(session.metadata?.payment_type!==PAYMENT_TYPE)return false;
   if(event.type==="checkout.session.completed"||event.type==="checkout.session.async_payment_succeeded"){
     if(session.payment_status==="paid"&&await settleCreditPayment(db,gateway,session,mode)==="invalid")throw new Error("Credit checkout requires reconciliation");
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
   // Disputes do not inherit the payment metadata; retrieve their underlying
   // Charge. Non-credit charges never invoke the credit wallet database.
   const charge=event.type==="charge.refunded"?obj as Stripe.Charge:
     await gateway.charges.retrieve(typeof (obj as Stripe.Dispute).charge==="string"?
       (obj as Stripe.Dispute).charge as string:((obj as Stripe.Dispute).charge as Stripe.Charge).id);
   if(charge.metadata?.payment_type!==PAYMENT_TYPE)return false;
   const intentId=typeof charge.payment_intent==="string"?charge.payment_intent:charge.payment_intent?.id;
   if(!intentId)throw new Error("Credit reversal missing payment intent");
   const intent=await gateway.paymentIntents.retrieve(intentId);
   if(intent.id!==intentId||!await reviewCreditIntent(db,intent,mode))throw new Error("Credit reversal metadata mismatch");
   return true;
 }
 return false;
}
