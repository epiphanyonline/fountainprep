import {createClient} from "@supabase/supabase-js";
export const dynamic="force-dynamic";
const reply=(status:number,data:object)=>Response.json(data,{status,headers:{"Cache-Control":"private, no-store","X-Robots-Tag":"noindex,nofollow"}});
export async function GET(request:Request){
 const token=request.headers.get("authorization")?.match(/^Bearer ([A-Za-z0-9._-]{1,8192})$/i)?.[1];
 if(!token)return reply(401,{error:"Sign in required"});
 try{
 const db=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.SUPABASE_SERVICE_ROLE_KEY!,{auth:{persistSession:false,autoRefreshToken:false}});
 const {data:{user},error}=await db.auth.getUser(token);
 if(error||!user||user.is_anonymous||!user.email_confirmed_at)return reply(401,{error:"Sign in required"});
 const profile=await db.from("user_profiles").select("role,is_active").eq("id",user.id).single();
 if(profile.error||profile.data?.role!=="ADMIN"||profile.data?.is_active!==true)return reply(403,{error:"Administrator access required"});
 const environment=new URL(request.url).searchParams.get("environment")==="test"?"test":"live";
 const result=await db.rpc("fountain_global_profitability",{p_environment:environment});
 if(result.error||!result.data)return reply(503,{error:"Finance data unavailable"});
 const [kids,languages,business,support]=await Promise.all([
   db.from("fountain_kids_unlocks").select("lesson_id",{head:true,count:"exact"}).eq("environment",environment),
   db.from("fountain_language_unlocks").select("lesson_id",{head:true,count:"exact"}).eq("environment",environment),
   db.rpc("fountain_global_business_report",{p_environment:environment}),
   db.rpc("fountain_customer_service_report")
 ]);
 return reply(200,{environment,totals:{...result.data,kidsUnlocks:kids.error?null:kids.count,languageUnlocks:languages.error?null:languages.count},business:business.error?null:business.data,support:support.error?null:support.data});
 }catch{return reply(503,{error:"Finance data unavailable"});}
}
