import {beforeEach,describe,expect,it,vi} from "vitest";
const {getUser,single,rpc}=vi.hoisted(()=>({getUser:vi.fn(),single:vi.fn(),rpc:vi.fn()}));
vi.mock("@supabase/supabase-js",()=>({createClient:()=>({auth:{getUser},from:()=>({select:()=>({eq:()=>({single})})}),rpc})}));
import {GET} from "./route";
const req=(auth?:string,mode="live")=>new Request("https://fountainprep.com/api/admin/ai-profitability?environment="+mode,{headers:auth?{Authorization:auth}:{}});
describe("admin finance access",()=>{
 beforeEach(()=>{vi.clearAllMocks();getUser.mockResolvedValue({data:{user:{id:"admin",email_confirmed_at:"yes",is_anonymous:false}},error:null});single.mockResolvedValue({data:{role:"ADMIN",is_active:true}});rpc.mockResolvedValue({data:{grossPence:299},error:null});});
 it("rejects unauthenticated and non-admin callers",async()=>{expect((await GET(req())).status).toBe(401);single.mockResolvedValue({data:{role:"PARENT",is_active:true}});expect((await GET(req("Bearer token"))).status).toBe(403);expect(rpc).not.toHaveBeenCalled();});
 it("only returns aggregate data and isolates test from live",async()=>{const r=await GET(req("Bearer token","test"));expect(r.status).toBe(200);expect(await r.json()).toEqual({environment:"test",totals:{grossPence:299}});expect(rpc).toHaveBeenCalledWith("fountain_global_profitability",{p_environment:"test"});expect(r.headers.get("Cache-Control")).toBe("private, no-store");});
 it("does not allow inactive administrators",async()=>{single.mockResolvedValue({data:{role:"ADMIN",is_active:false}});expect((await GET(req("Bearer token"))).status).toBe(403);});
});
