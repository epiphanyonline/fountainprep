import {describe,it,expect,vi} from "vitest";
import type Stripe from "stripe";
import {verifiedCreditPayment,fulfilCreditPayment,creditWebhook} from "./creditPayments";
import {CREDIT_PACKS,PAYMENT_TYPE} from "./creditPacks";
const user="11111111-1111-4111-8111-111111111111",order="22222222-2222-4222-8222-222222222222";
const session={id:"cs_test_example",mode:"payment",status:"complete",payment_status:"paid",livemode:false,amount_total:299,currency:"gbp",payment_intent:"pi_example",client_reference_id:user,metadata:{payment_type:PAYMENT_TYPE,environment:"test",pack:"starter",user_id:user,order_id:order}} as unknown as Stripe.Checkout.Session;
const charge={id:"ch_example",livemode:false,metadata:session.metadata,payment_intent:"pi_example",disputed:false,refunded:false,amount_refunded:0,captured:true,paid:true,amount_captured:299,currency:"gbp"};
const intent={id:"pi_example",livemode:false,metadata:session.metadata,amount:299,currency:"gbp",amount_received:299,status:"succeeded",latest_charge:charge};
function gateway(changes:Record<string,unknown>={}){
 return {paymentIntents:{retrieve:vi.fn().mockResolvedValue({...intent,...changes})},charges:{retrieve:vi.fn().mockResolvedValue(charge)}};
}
function event(type:string,object:unknown){return {type,livemode:false,data:{object}} as Stripe.Event;}
describe("AI credit payment isolation",()=>{
 it("offers twice the original credits without changing the GBP prices",()=>expect(CREDIT_PACKS.map(p=>[p.credits,p.amount])).toEqual([[40,299],[120,699],[300,1499]]));
 it("accepts exact Stripe-confirmed test payment",()=>expect(verifiedCreditPayment(session,"test",user)).toEqual({p_id:order,p_environment:"test",p_user_id:user,p_session:session.id,p_intent:"pi_example",p_amount:299,p_currency:"gbp"}));
 it("keeps GBP fulfilment with Stripe local currency presentment metadata",async()=>{
  const localized={...session,presentment_details:{presentment_amount:419,presentment_currency:"usd"}} as Stripe.Checkout.Session;
  const rpc=vi.fn().mockResolvedValue({data:true,error:null});
  expect(await fulfilCreditPayment({rpc} as never,gateway({presentment_details:{presentment_amount:419,presentment_currency:"usd"}}) as never,localized,"test",user)).toBe(true);
  expect(rpc).toHaveBeenCalledExactlyOnceWith("fountain_global_fulfil_credit_order",{p_id:order,p_environment:"test",p_user_id:user,p_session:session.id,p_intent:"pi_example",p_amount:299,p_currency:"gbp"});
 });
 it("fulfils exact USD amounts and rejects tampered currency or amount",async()=>{
  const usdSession={...session,amount_total:399,currency:"usd"} as Stripe.Checkout.Session;
  const usdCharge={...charge,currency:"usd",amount_captured:399};
  const g=gateway({amount:399,amount_received:399,currency:"usd",latest_charge:usdCharge});
  const rpc=vi.fn().mockResolvedValue({data:true,error:null});
  expect(await fulfilCreditPayment({rpc} as never,g as never,usdSession,"test",user)).toBe(true);
  expect(rpc).toHaveBeenCalledExactlyOnceWith("fountain_global_fulfil_credit_order",{p_id:order,p_environment:"test",p_user_id:user,p_session:session.id,p_intent:"pi_example",p_amount:399,p_currency:"usd"});
  expect(verifiedCreditPayment({...usdSession,amount_total:299},"test")).toBeNull();
  expect(verifiedCreditPayment({...usdSession,currency:"gbp"},"test")).toBeNull();
  expect(await fulfilCreditPayment({rpc} as never,gateway() as never,usdSession,"test",user)).toBe(false);
 });
 it("routes USD refunds to review in original currency",async()=>{
  const s={...session,currency:"usd",amount_total:399} as Stripe.Checkout.Session;
  const g=gateway({currency:"usd",amount:399,amount_received:399,latest_charge:{...charge,currency:"usd",amount_captured:399,refunded:true,amount_refunded:399}});
  const rpc=vi.fn().mockResolvedValue({data:true,error:null});
  expect(await fulfilCreditPayment({rpc} as never,g as never,s,"test",user)).toBe(false);
  expect(rpc).toHaveBeenCalledExactlyOnceWith("fountain_global_review_credit_intent",{p_id:order,p_user_id:user,p_environment:"test",p_intent:"pi_example",p_amount:399,p_currency:"usd"});
 });
 it("rejects live/test mismatch, unpaid, tampered total, currency, ownership, and unrelated bookings",()=>{
  expect(verifiedCreditPayment(session,"live")).toBeNull();
  for(const update of [{amount_total:1},{payment_status:"unpaid"},{status:"open"},{currency:"usd"},{client_reference_id:"someone-else"},{metadata:{...session.metadata,payment_type:"academy_purchase"}},{metadata:{...session.metadata,pack:"max"}},{livemode:true},{payment_intent:null}])expect(verifiedCreditPayment({...session,...update} as Stripe.Checkout.Session,"test",user)).toBeNull();
  expect(verifiedCreditPayment(session,"test",order)).toBeNull();
 });
 it("never touches the wallet for existing booking or academy checkouts",async()=>{
  const rpc=vi.fn();const db={rpc} as never;
  for(const payment_type of ["booking","academy_purchase","academy_subscription"]){
   const event={type:"checkout.session.completed",livemode:true,data:{object:{...session,metadata:{payment_type}}}} as unknown as Stripe.Event;
   expect(await creditWebhook(db,gateway() as never,event)).toBe(false);
  }
  expect(rpc).not.toHaveBeenCalled();
 });
 it("uses one atomic fulfillment RPC for both webhook and return confirmation",async()=>{
  const rpc=vi.fn().mockResolvedValue({data:true,error:null}),db={rpc} as never;
  expect(await fulfilCreditPayment(db,gateway() as never,session,"test",user)).toBe(true);
  expect(await creditWebhook(db,gateway() as never,{type:"checkout.session.completed",livemode:false,data:{object:session}} as unknown as Stripe.Event)).toBe(true);
  expect(rpc.mock.calls[0]).toEqual(rpc.mock.calls[1]);
 });
 it("never mints credits for a reversed or disputed charge even when Checkout still says paid",async()=>{
  for(const reversal of [{amount_refunded:1},{refunded:true},{disputed:true}]){
   const rpc=vi.fn().mockResolvedValue({data:true,error:null});
   expect(await fulfilCreditPayment({rpc} as never,gateway({latest_charge:{...charge,...reversal}}) as never,session,"test",user)).toBe(false);
   expect(rpc).toHaveBeenCalledExactlyOnceWith("fountain_global_review_credit_intent",{p_id:order,p_user_id:user,p_environment:"test",p_intent:"pi_example",p_amount:299,p_currency:"gbp"});
  }
 });
 it("acknowledges a delayed completed webhook for a reviewed charge without minting credits",async()=>{
  const rpc=vi.fn().mockResolvedValue({data:true,error:null}),g=gateway({latest_charge:{...charge,refunded:true,amount_refunded:299}});
  expect(await creditWebhook({rpc} as never,g as never,event("checkout.session.completed",session))).toBe(true);
  expect(rpc.mock.calls.map(c=>c[0])).toEqual(["fountain_global_review_credit_intent"]);
 });
 it("rejects an intent associated with a different order or mismatched amount",async()=>{
  const rpc=vi.fn();
  for(const mismatch of [{metadata:{...intent.metadata,order_id:user}},{amount:2},{amount_received:1},{livemode:true},{status:"processing"}]){
   expect(await fulfilCreditPayment({rpc} as never,gateway(mismatch) as never,session,"test",user)).toBe(false);
  }
  expect(rpc).not.toHaveBeenCalled();
 });
 it("handles a reversal arriving before credit fulfilment by order metadata",async()=>{
  const rpc=vi.fn().mockResolvedValue({data:true,error:null}),g=gateway();
  expect(await creditWebhook({rpc} as never,g as never,event("charge.refunded",{...charge,amount_refunded:299}))).toBe(true);
  expect(await creditWebhook({rpc} as never,g as never,event("charge.dispute.created",{charge:"ch_example"}))).toBe(true);
  expect(rpc.mock.calls[0]).toEqual(rpc.mock.calls[1]);
  expect(rpc.mock.calls[0][0]).toBe("fountain_global_review_credit_intent");
 });
 it("does not access wallets for unrelated lesson refunds or disputes",async()=>{
  const rpc=vi.fn(),g=gateway();
  const unrelated={...charge,metadata:{payment_type:"booking"}};
  g.charges.retrieve.mockResolvedValue(unrelated);
  expect(await creditWebhook({rpc} as never,g as never,event("charge.refunded",unrelated))).toBe(false);
  expect(await creditWebhook({rpc} as never,g as never,event("charge.dispute.created",{charge:"ch_example"}))).toBe(false);
  expect(rpc).not.toHaveBeenCalled();
  expect(g.paymentIntents.retrieve).not.toHaveBeenCalled();
 });
});
