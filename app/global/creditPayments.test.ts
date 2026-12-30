import {describe,it,expect,vi} from "vitest";
import type Stripe from "stripe";
import {verifiedCreditPayment,fulfilCreditPayment,creditWebhook} from "./creditPayments";
import {PAYMENT_TYPE} from "./creditPacks";
const user="11111111-1111-4111-8111-111111111111",order="22222222-2222-4222-8222-222222222222";
const session={id:"cs_test_example",mode:"payment",status:"complete",payment_status:"paid",livemode:false,amount_total:299,currency:"gbp",payment_intent:"pi_example",client_reference_id:user,metadata:{payment_type:PAYMENT_TYPE,environment:"test",pack:"starter",user_id:user,order_id:order}} as unknown as Stripe.Checkout.Session;
describe("AI credit payment isolation",()=>{
 it("accepts exact Stripe-confirmed test payment",()=>expect(verifiedCreditPayment(session,"test",user)).toEqual({p_id:order,p_environment:"test",p_user_id:user,p_session:session.id,p_intent:"pi_example",p_amount:299,p_currency:"gbp"}));
 it("rejects live/test mismatch, unpaid, tampered total, currency, ownership, and unrelated bookings",()=>{
  expect(verifiedCreditPayment(session,"live")).toBeNull();
  for(const update of [{amount_total:1},{payment_status:"unpaid"},{status:"open"},{currency:"usd"},{client_reference_id:"someone-else"},{metadata:{...session.metadata,payment_type:"academy_purchase"}},{metadata:{...session.metadata,pack:"max"}},{livemode:true},{payment_intent:null}])expect(verifiedCreditPayment({...session,...update} as Stripe.Checkout.Session,"test",user)).toBeNull();
  expect(verifiedCreditPayment(session,"test",order)).toBeNull();
 });
 it("never touches the wallet for existing booking or academy checkouts",async()=>{
  const rpc=vi.fn();const db={rpc} as never;
  for(const payment_type of ["booking","academy_purchase","academy_subscription"]){
   const event={type:"checkout.session.completed",livemode:true,data:{object:{...session,metadata:{payment_type}}}} as unknown as Stripe.Event;
   expect(await creditWebhook(db,event)).toBe(false);
  }
  expect(rpc).not.toHaveBeenCalled();
 });
 it("uses one atomic fulfillment RPC for both webhook and return confirmation",async()=>{
  const rpc=vi.fn().mockResolvedValue({data:true,error:null}),db={rpc} as never;
  expect(await fulfilCreditPayment(db,session,"test",user)).toBe(true);
  expect(await creditWebhook(db,{type:"checkout.session.completed",livemode:false,data:{object:session}} as unknown as Stripe.Event)).toBe(true);
  expect(rpc.mock.calls[0]).toEqual(rpc.mock.calls[1]);
 });
});
