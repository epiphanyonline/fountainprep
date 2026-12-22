import {createClient} from "@supabase/supabase-js";
import {professionalCertificate} from "@/features/ai-tutor/professionalCertificate";
export const dynamic="force-dynamic";
const reply=(status:number,body:object)=>Response.json(body,{status,headers:{"Cache-Control":"private, no-store"}});
export async function GET(request:Request){
 try{
 if(process.env.VERCEL_ENV!=="preview"||process.env.VERCEL_GIT_COMMIT_REF!=="feature/unified-ai-tutor"||process.env.AYO_PROFESSIONAL_CERTIFICATES_ENABLED!=="true")return reply(404,{error:"disabled"});
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,token=request.headers.get("authorization")?.match(/^Bearer ([A-Za-z0-9._-]{1,8192})$/i)?.[1];
 const studentId=new URL(request.url).searchParams.get("studentId")??"";
 if(url!=="https://cxuizqygogdzhcehhbmc.supabase.co"||!key||!token||! /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(studentId))return reply(403,{error:"access_required"});
 const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{headers:{Authorization:"Bearer "+token}}});
 const {data:identity,error:authError}=await db.auth.getUser(token);
 if(authError||!identity.user||identity.user.is_anonymous)return reply(403,{error:"access_required"});
 const {data:parent,error:parentError}=await db.from("parent_profiles").select("id").eq("user_id",identity.user.id).maybeSingle();
 if(parentError||!parent)return reply(403,{error:"access_required"});
 const {data:student,error:studentError}=await db.from("student_profiles").select("id").eq("id",studentId).eq("parent_id",parent.id).maybeSingle();
 if(studentError||!student)return reply(403,{error:"access_required"});
 const {data,error}=await db.from("student_academy_graduations").select("academy_code,programme_id,learner_name,certificate_id,graduated_at,required_lessons,completed_lessons").eq("student_id",studentId).eq("academy_code","professional-education").order("graduated_at",{ascending:false}).limit(50);
 if(error)return reply(503,{error:"certificates_unavailable"});
 return reply(200,{certificates:(data??[]).map(professionalCertificate).filter(Boolean)});
 }catch{return reply(503,{error:"certificates_unavailable"});}
}
