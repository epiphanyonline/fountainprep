import {beforeEach,describe,expect,it,vi} from "vitest";
const mock=vi.hoisted(()=>({
  user:null as null|{id:string;email:string;email_confirmed_at:string},
  role:"PARENT", preference:null as null|Record<string,unknown>,
  lastUpdate:null as unknown, sent:vi.fn(),
}));
const db=vi.hoisted(()=>({from:vi.fn(),auth:{getUser:vi.fn(),admin:{getUserById:vi.fn()}}}));
vi.mock("../../lib/supabaseAdmin",()=>({supabaseAdmin:db}));
vi.mock("@supabase/supabase-js",()=>({createClient:()=>db}));
vi.mock("resend",()=>({Resend:class{emails={send:mock.sent}}}));
const token="a5d13e41-892e-49bc-ad7d-32f7c445de8e";
const user={id:"customer",email:"customer@example.com",email_confirmed_at:"2026-11-01"};
const pref={user_id:"customer",email:user.email,opted_in:true,consented_at:"2027-01-01",consent_version:"v1",unsubscribe_token:token};
const authHeader={authorization:"Bearer test","Content-Type":"application/json"};
const request=(url:string,body?:unknown)=>new Request("https://www.fountainprep.com"+url,{method:body!==undefined?"POST":"GET",headers:authHeader,...(body!==undefined?{body:JSON.stringify(body)}:{})});
beforeEach(()=>{
  vi.resetModules();vi.stubEnv("RESEND_API_KEY","test");vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL","https://example.com");vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY","test");
  mock.user=user;mock.role="PARENT";mock.preference=null;mock.lastUpdate=null;mock.sent.mockReset().mockResolvedValue({data:{id:"sent"},error:null});
  db.auth.getUser.mockImplementation(async()=>({data:{user:mock.user},error:null}));
  db.auth.admin.getUserById.mockResolvedValue({data:{user},error:null});
  db.from.mockImplementation((table:string)=>{
    const result=()=>({data:table==="user_profiles"?{role:mock.role}:table==="customer_marketing_preferences"?mock.preference:table==="customer_communications"?{id:"campaign"}:null,error:null});
    const chain={select:()=>chain,eq:()=>chain,in:()=>chain,maybeSingle:async()=>result(),single:async()=>result(),insert:()=>chain,update:(value:unknown)=>{mock.lastUpdate=value;return chain},upsert:async(value:unknown)=>{mock.lastUpdate=value;return {error:null}},then:(resolve:(value:unknown)=>void)=>resolve(table==="customer_marketing_preferences"?{data:mock.preference?[mock.preference]:[],error:null}:result())};return chain;
  });
});
describe("customer marketing preferences",()=>{
 it("unsubscribed is the default for an existing account",async()=>{
   const route=await import("../../api/marketing/preferences/route");
   const res=await route.GET(request("/api/marketing/preferences"));
   expect(await res.json()).toEqual({optedIn:false});expect(mock.lastUpdate).toBeNull();
 });
 it("requires a confirmed customer and explicit choice",async()=>{
   const route=await import("../../api/marketing/preferences/route");
   mock.user=null;expect((await route.POST(request("/api/marketing/preferences",{optedIn:true}))).status).toBe(401);
   mock.user=user;expect((await route.POST(request("/api/marketing/preferences",{}))).status).toBe(400);
   mock.role="TUTOR";expect((await route.POST(request("/api/marketing/preferences",{optedIn:true}))).status).toBe(401);
 });
 it("records affirmative consent for the verified address",async()=>{
   const route=await import("../../api/marketing/preferences/route");
   expect((await route.POST(request("/api/marketing/preferences",{optedIn:true}))).status).toBe(200);
   expect(mock.lastUpdate).toMatchObject({user_id:user.id,email:user.email,opted_in:true,consent_version:"2027-01-learning-updates-v1",unsubscribed_at:null});
 });
 it("email link GET is nonmutating, POST unsubscribes without a sign-in",async()=>{
   const route=await import("../../email/unsubscribe/route");
   const req=()=>new Request("https://www.fountainprep.com/email/unsubscribe?token="+token);
   expect((await route.GET(req())).status).toBe(200);expect(mock.lastUpdate).toBeNull();
   mock.preference={user_id:user.id};
   expect((await route.POST(req())).status).toBe(200);expect(mock.lastUpdate).toMatchObject({opted_in:false});
 });
});
describe("admin promotional email",()=>{
 const body={subject:"2027 news",heading:"New Year",message:"Learn here https://www.fountainprep.com/global?learn=kids",recipients:[{userId:user.id,email:user.email}],purpose:"marketing"};
 it("blocks all emails where consent is absent",async()=>{
   mock.role="ADMIN";
   const route=await import("../../api/admin/customer-general-communication/route");
   const res=await route.POST(request("/api/admin/customer-general-communication",body));
   expect(res.status).toBe(400);expect(mock.sent).not.toHaveBeenCalled();
 });
 it("cannot send marketing to an email other than the consented address",async()=>{
   mock.role="ADMIN";mock.preference={...pref,email:"other@example.com"};
   const route=await import("../../api/admin/customer-general-communication/route");
   expect((await route.POST(request("/api/admin/customer-general-communication",body))).status).toBe(400);expect(mock.sent).not.toHaveBeenCalled();
 });
 it("adds opt-out headers and a functional link for a consented customer",async()=>{
   mock.role="ADMIN";mock.preference=pref;
   db.from.mockImplementation((table:string)=>{
     let id="";
     const result=()=>({data:table==="user_profiles"?{role:id===user.id?"PARENT":"ADMIN"}:table==="customer_marketing_preferences"?pref:table==="customer_communications"?{id:"campaign"}:null,error:null});
     const chain={select:()=>chain,eq:(_key:string,value:string)=>{id=value;return chain},in:()=>chain,maybeSingle:async()=>result(),single:async()=>result(),insert:()=>chain,update:()=>chain,then:(resolve:(value:unknown)=>void)=>resolve(table==="customer_marketing_preferences"?{data:[pref],error:null}:result())};return chain;
   });
   mock.user={...user,id:"admin"};
   const route=await import("../../api/admin/customer-general-communication/route");
   const response=await route.POST(request("/api/admin/customer-general-communication",body));
   expect(response.status).toBe(200);expect(mock.sent).toHaveBeenCalledOnce();
   const email=mock.sent.mock.calls[0][0];
   expect(email.from).toBe("Fountain Prep <support@fountainprep.com>");
   expect(email.headers["List-Unsubscribe"]).toContain(token);
   expect(email.html).toContain("/email/unsubscribe?token="+token);
   expect(email.html).toContain('href="https://www.fountainprep.com/global?learn=kids"');
 });
});
