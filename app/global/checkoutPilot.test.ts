import {afterEach,beforeEach,describe,expect,it,vi} from "vitest";
import {CREDIT_TERMS_VERSION} from "./purchaseTerms";
const mocks=vi.hoisted(()=>({identity:vi.fn(),create:vi.fn(),upsert:vi.fn()}));
vi.mock("./access",()=>({globalApiUser:mocks.identity,globalReply:(status:number,body:object)=>Response.json(body,{status})}));
vi.mock("@/app/lib/stripe",()=>({stripe:{checkout:{sessions:{create:mocks.create}}}}));
vi.mock("./launchSafeguards",()=>({readCapacity:async()=>({sharedDailyRemaining:1,sharedMonthlyRemaining:1}),sharedCapacityAvailable:()=>true}));
import {POST} from "./api/credits/checkout/route";
const adminId="11111111-1111-4111-8111-111111111111",orderId="22222222-2222-4222-8222-222222222222";
const request=(pack:string,id="33333333-3333-4333-8333-333333333333")=>new Request("https://example.test/global/api/credits/checkout",{method:"POST",headers:{origin:"https://example.test","Content-Type":"application/json"},body:JSON.stringify({pack,requestId:id,acceptedTerms:true,termsVersion:CREDIT_TERMS_VERSION})});
const db={rpc:vi.fn().mockResolvedValue({data:true,error:null}),from:vi.fn((table:string)=>table==="fountain_global_wallets"?{select:()=>({eq:()=>({eq:()=>({single:async()=>({data:{review_required:false},error:null})})})})}:{upsert:mocks.upsert})};
describe("admin-only live checkout verification",()=>{
 beforeEach(()=>{
  vi.resetAllMocks();
  const env={NEXT_PUBLIC_SUPABASE_URL:"https://cxuizqygogdzhcehhbmc.supabase.co",NEXT_PUBLIC_SUPABASE_ANON_KEY:"placeholder",SUPABASE_SERVICE_ROLE_KEY:"placeholder",VERCEL_ENV:"production",FOUNTAIN_GLOBAL_PUBLIC_ENABLED:"true",FOUNTAIN_GLOBAL_PUBLIC_POLICY_APPROVED:"true",FOUNTAIN_GLOBAL_PUBLIC_AI_ENABLED:"true",FOUNTAIN_GLOBAL_LIVE_PURCHASES_ENABLED:"false",FOUNTAIN_GLOBAL_STRIPE_EVENTS_VERIFIED:"false",FOUNTAIN_GLOBAL_PILOT_USERS:adminId,FOUNTAIN_GLOBAL_LIVE_CHECKOUT_PILOT_ORDER:orderId+"|"+new Date(Date.now()+60*60*1000).toISOString(),STRIPE_SECRET_KEY:"sk_live_placeholder"};
  for(const [key,value] of Object.entries(env))vi.stubEnv(key,value);
  mocks.identity.mockResolvedValue({id:adminId,admin:true,db});
  mocks.upsert.mockResolvedValue({error:new Error("stop before Stripe")});
  db.rpc.mockResolvedValue({data:true,error:null});
  db.from.mockImplementation((table:string)=>table==="fountain_global_wallets"?{select:()=>({eq:()=>({eq:()=>({single:async()=>({data:{review_required:false},error:null})})})})}:{upsert:mocks.upsert});
 });
 afterEach(()=>vi.unstubAllEnvs());
 it("blocks non-admin learners and larger packs before any order is created",async()=>{
  mocks.identity.mockResolvedValueOnce({id:adminId,admin:false,db});
  expect((await POST(request("starter"))).status).toBe(503);
  expect((await POST(request("plus"))).status).toBe(400);
  expect(mocks.upsert).not.toHaveBeenCalled();
  expect(mocks.create).not.toHaveBeenCalled();
 });
 it("uses a fixed server-owned order on every attempt, regardless of submitted request IDs",async()=>{
  expect((await POST(request("starter"))).status).toBe(503);
  expect((await POST(request("starter","44444444-4444-4444-8444-444444444444"))).status).toBe(503);
  expect(mocks.upsert).toHaveBeenCalledTimes(2);
  for(const [payload,opts] of mocks.upsert.mock.calls){
   expect(payload).toMatchObject({id:orderId,user_id:adminId,amount_pence:299,credits:40,pack:"starter",environment:"live"});
   expect(opts).toMatchObject({onConflict:"id",ignoreDuplicates:true});
  }
  expect(mocks.create).not.toHaveBeenCalled();
 });
});
