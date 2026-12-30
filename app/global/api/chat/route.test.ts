import {describe,it,expect,vi,beforeEach} from "vitest";
const {globalApiUser,streamTutorGateway,queryTutorGateway,rpc}=vi.hoisted(()=>({globalApiUser:vi.fn(),streamTutorGateway:vi.fn(),queryTutorGateway:vi.fn(),rpc:vi.fn()}));
vi.mock("../../access",()=>({globalApiUser,globalReply:(status:number,body:object)=>Response.json(body,{status})}));
vi.mock("@/features/ai-tutor/tutorGateway",()=>({streamTutorGateway,queryTutorGateway}));
vi.mock("@/features/ai-tutor/globalPolicy",()=>({globalPortalEnabled:()=>true,globalPortalLiveEnabled:()=>true,globalWalletMode:()=>null,safeGlobalOrigin:()=>true}));
import {POST} from "./route";
const request=()=>new Request("https://fountainprep.com/global/api/chat",{method:"POST",headers:{"Content-Type":"application/json",origin:"https://fountainprep.com"},body:JSON.stringify({context:{kind:"general",subject:"science"},mode:"teach",messages:[{role:"user",content:"Explain gravity"}]})});
describe("global chat access",()=>{
 beforeEach(()=>{vi.clearAllMocks();});
 it("rejects unauthorized direct calls before quota or model",async()=>{
  globalApiUser.mockResolvedValue(null);
  expect((await POST(request())).status).toBe(403);
  expect(rpc).not.toHaveBeenCalled();expect(queryTutorGateway).not.toHaveBeenCalled();
 });
 it("fails closed if quota cannot be reserved",async()=>{
  globalApiUser.mockResolvedValue({id:"admin",db:{rpc}});rpc.mockResolvedValue({data:false});
  expect((await POST(request())).status).toBe(429);expect(queryTutorGateway).not.toHaveBeenCalled();
 });
 it("reserves quota for verified account, then answers",async()=>{
  globalApiUser.mockResolvedValue({id:"admin",db:{rpc}});rpc.mockResolvedValue({data:true});queryTutorGateway.mockResolvedValue("Gravity attracts masses.");
  const response=await POST(request());expect(response.status).toBe(200);expect(await response.json()).toMatchObject({live:true,response:"Gravity attracts masses."});
  expect(rpc).toHaveBeenCalledWith("fountain_global_reserve_trial_credit",{p_user_id:"admin",p_feature:"text",p_request_id:expect.any(String)});
  const requestId=rpc.mock.calls[0][1].p_request_id;expect(rpc).toHaveBeenCalledWith("fountain_global_settle_trial_credit",{p_user_id:"admin",p_request_id:requestId,p_delivered:true});
 });
 it("passes validated examination context to the GPT gateway with the same trial limits",async()=>{
  globalApiUser.mockResolvedValue({id:"admin",db:{rpc}});rpc.mockResolvedValue({data:true});queryTutorGateway.mockResolvedValue("Let us practise cell structure.");
  const req=new Request("https://fountainprep.com/global/api/chat",{method:"POST",headers:{"Content-Type":"application/json",origin:"https://fountainprep.com"},body:JSON.stringify({context:{kind:"general",subject:"biology"},mode:"practise",examContext:{board:"waec",subject:"biology"},messages:[{role:"user",content:"Quiz me on cells"}]})});
  expect((await POST(req)).status).toBe(200);
  expect(queryTutorGateway.mock.calls[0][0]).toContain("WAEC WASSCE · Biology");
  expect(rpc).toHaveBeenCalledWith("fountain_global_reserve_trial_credit",{p_user_id:"admin",p_feature:"text",p_request_id:expect.any(String)});
 });
 it("releases the reservation when no answer arrives",async()=>{
  globalApiUser.mockResolvedValue({id:"admin",db:{rpc}});rpc.mockResolvedValue({data:true});queryTutorGateway.mockRejectedValue(new Error("provider"));
  expect((await POST(request())).status).toBe(502);expect(rpc).toHaveBeenCalledWith("fountain_global_settle_trial_credit",{p_user_id:"admin",p_request_id:expect.any(String),p_delivered:false});
 });
});
