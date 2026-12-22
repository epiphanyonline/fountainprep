import {describe,it,expect,vi,beforeEach} from "vitest";
const {globalApiUser,streamTutorGateway,queryTutorGateway,rpc}=vi.hoisted(()=>({globalApiUser:vi.fn(),streamTutorGateway:vi.fn(),queryTutorGateway:vi.fn(),rpc:vi.fn()}));
vi.mock("../../access",()=>({globalApiUser,globalReply:(status:number,body:object)=>Response.json(body,{status})}));
vi.mock("@/features/ai-tutor/tutorGateway",()=>({streamTutorGateway,queryTutorGateway}));
vi.mock("@/features/ai-tutor/globalPolicy",()=>({globalPilotEnabled:()=>true,globalLiveEnabled:()=>true,safeGlobalOrigin:()=>true}));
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
  expect(rpc).toHaveBeenCalledWith("ayo_reserve_pilot_usage",{p_user_id:"admin",p_feature:"text"});
 });
});
