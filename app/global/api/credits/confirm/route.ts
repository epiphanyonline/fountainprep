import {stripe} from "@/app/lib/stripe";
import {globalApiUser,globalReply} from "../../../access";
import {globalWalletMode,safeGlobalOrigin} from "@/features/ai-tutor/globalPolicy";
import {fulfilCreditPayment} from "../../../creditPayments";
import {readSmallJson} from "@/features/ai-tutor/unifiedMemoryBoundary";
export const dynamic="force-dynamic";
export async function POST(request:Request){
 const mode=globalWalletMode(process.env);
 if(!mode||!process.env.STRIPE_SECRET_KEY?.match(mode==="live"?/^(sk|rk)_live_/:/^(sk|rk)_test_/))return globalReply(503,{error:"confirmation_unavailable"});
 if(!safeGlobalOrigin(request))return globalReply(403,{error:"origin"});
 const user=await globalApiUser(request);if(!user)return globalReply(403,{error:"not_authorised"});
 try{
   const body=await readSmallJson(request) as {sessionId?:unknown};
   const id=body?.sessionId;
   if(typeof id!=="string"||id.length>255||!id.startsWith(mode==="live"?"cs_live_":"cs_test_"))return globalReply(400,{error:"invalid_session"});
   const {data:order,error}=await user.db.from("fountain_global_credit_orders").select("id,status").eq("user_id",user.id).eq("environment",mode).eq("stripe_session_id",id).maybeSingle();
   if(error||!order)return globalReply(404,{error:"unknown_payment"});
   if(order.status==="review")return globalReply(409,{error:"payment_review"});
   const session=await stripe.checkout.sessions.retrieve(id);
   if(session.payment_status!=="paid")return globalReply(409,{error:"payment_pending"});
   if(!await fulfilCreditPayment(user.db,stripe,session,mode,user.id))return globalReply(409,{error:"payment_review"});
   return globalReply(200,{status:"paid"});
 }catch{return globalReply(503,{error:"confirmation_unavailable"});}
}
