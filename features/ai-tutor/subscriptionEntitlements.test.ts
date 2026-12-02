import {describe,it,expect} from "vitest";
import {resolveSubscriptionAccess,type PlanPolicy} from "./subscriptionEntitlements";
const now=Date.parse("2026-12-01T00:00:00Z");
const plans:PlanPolicy[]=[{productId:"synthetic-test",features:["text"],dailyRequests:20}];
const subscription={userId:"a",status:"active",productId:"synthetic-test",expiresAt:"2026-12-02T00:00:00Z"};
const input={userId:"a",commercialEnabled:true,plans,subscription,now};
describe("subscription entitlement",()=>{
 it("accepts verified active matching subscription",()=>expect(resolveSubscriptionAccess(input)?.dailyRequests).toBe(20));
 it("rejects disabled commercial access",()=>expect(resolveSubscriptionAccess({...input,commercialEnabled:false})).toBeNull());
 it("rejects another user's subscription",()=>expect(resolveSubscriptionAccess({...input,userId:"b"})).toBeNull());
 it("rejects expired and unknown products",()=>{
 expect(resolveSubscriptionAccess({...input,now:now+86400000})).toBeNull();
 expect(resolveSubscriptionAccess({...input,plans:[]})).toBeNull();
 });
 it("preserves explicitly authorised pilot access",()=>expect(resolveSubscriptionAccess({...input,commercialEnabled:false,pilotUsers:"a"})?.source).toBe("pilot"));
});
