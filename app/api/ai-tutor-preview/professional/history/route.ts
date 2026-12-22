import {createClient} from "@supabase/supabase-js";

export const dynamic="force-dynamic";
const reply=(status:number,body:object)=>Response.json(body,{status,headers:{"Cache-Control":"private, no-store"}});
export async function GET(request:Request){
 try{
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(process.env.VERCEL_ENV!=="preview"||process.env.VERCEL_GIT_COMMIT_REF!=="feature/unified-ai-tutor"||process.env.AYO_PROJECT_SUBMISSIONS_ENABLED!=="true"||url!=="https://cxuizqygogdzhcehhbmc.supabase.co"||!key)return reply(404,{error:"disabled"});
 const studentId=new URL(request.url).searchParams.get("studentId")??"";
 const token=request.headers.get("authorization")?.match(/^Bearer ([A-Za-z0-9._-]{1,8192})$/i)?.[1],anon=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 if(!token||!anon||! /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(studentId))return reply(403,{error:"access_required"});
 const auth=createClient(url,anon,{auth:{persistSession:false,autoRefreshToken:false}});
 const {data:identity,error:identityError}=await auth.auth.getUser(token);
 if(identityError||!identity.user||identity.user.is_anonymous)return reply(403,{error:"access_required"});
 const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
 const {data:parent,error:parentError}=await db.from("parent_profiles").select("id").eq("user_id",identity.user.id).maybeSingle();
 if(parentError||!parent)return reply(403,{error:"access_required"});
 const {data:student,error:studentError}=await db.from("student_profiles").select("id").eq("id",studentId).eq("parent_id",parent.id).maybeSingle();
 if(studentError||!student)return reply(403,{error:"access_required"});
 const {data,error}=await db.from("professional_project_submissions").select("id,programme_id,programme_version,submitted_at,professional_project_reviews(analysis,reasoning,recommendations,communication,feedback,passed,reviewed_at)").eq("student_id",studentId).order("submitted_at",{ascending:false}).limit(50);
 if(error)return reply(503,{error:"history_unavailable"});
 return reply(200,{submissions:data});
 }catch{return reply(503,{error:"history_unavailable"});}
}
