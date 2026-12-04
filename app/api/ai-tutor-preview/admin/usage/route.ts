import {createClient} from "@supabase/supabase-js";
import {isUnifiedPreview} from "@/features/ai-tutor/unifiedPreviewBoundary";
import {pilotUsageSummary} from "@/features/ai-tutor/pilotUsageSummary";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const reply=(status:number,body:object)=>Response.json(body,{status,headers:{"Cache-Control":"private, no-store"}});
export async function GET(request:Request){
 if(!isUnifiedPreview(process.env.VERCEL_ENV,process.env.VERCEL_GIT_COMMIT_REF)||process.env.AYO_ADMIN_USAGE_ENABLED!=="true")return reply(404,{error:"not_found"});
 const token=request.headers.get("authorization")?.match(/^Bearer ([A-Za-z0-9._-]{1,8192})$/i)?.[1];
 if(!token)return reply(401,{error:"authentication_required"});
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,anon=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,key=process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!url||!anon||!key)return reply(503,{error:"unavailable"});
 const opts={auth:{persistSession:false,autoRefreshToken:false}};
 try{
 const {data,error}=await createClient(url,anon,opts).auth.getUser(token);
 if(error||!data.user||data.user.is_anonymous||!(process.env.AYO_USAGE_ADMINS??"").split(",").map(v=>v.trim()).includes(data.user.id))return reply(403,{error:"not_authorised"});
 const today=new Date().toISOString().slice(0,10);
 const day=new URL(request.url).searchParams.get("day")??today;
 const selected=Date.parse(day+"T00:00:00Z");
 if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||!Number.isFinite(selected)||new Date(selected).toISOString().slice(0,10)!==day||day>today){
  return reply(400,{error:"invalid_day"});
 }
 const result=await createClient(url,key,opts).from("ayo_pilot_usage").select("scope,used").eq("day",day).in("scope",["global","feature:text","feature:voice","feature:vision"]);
 if(result.error)return reply(503,{error:"usage_unavailable"});
 return reply(200,{day,timezone:"UTC",...pilotUsageSummary(result.data??[])});
 }catch{return reply(503,{error:"unavailable"});}
}
