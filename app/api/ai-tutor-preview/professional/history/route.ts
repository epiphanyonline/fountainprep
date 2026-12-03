import {createClient} from "@supabase/supabase-js";
import {serverAcademyAccess} from "@/features/ai-tutor/serverAcademyAccess";
export const dynamic="force-dynamic";
const reply=(status:number,body:object)=>Response.json(body,{status,headers:{"Cache-Control":"private, no-store"}});
export async function GET(request:Request){
 try{
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(process.env.VERCEL_ENV!=="preview"||process.env.VERCEL_GIT_COMMIT_REF!=="feature/unified-ai-tutor"||process.env.AYO_PROJECT_SUBMISSIONS_ENABLED!=="true"||url!=="https://cxuizqygogdzhcehhbmc.supabase.co"||!key)return reply(404,{error:"disabled"});
 const studentId=new URL(request.url).searchParams.get("studentId")??"";
 if(!(await serverAcademyAccess(request,studentId,"professional-education")).professional)return reply(403,{error:"access_required"});
 const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
 const {data,error}=await db.from("professional_project_submissions").select("id,programme_id,programme_version,submitted_at,professional_project_reviews(analysis,reasoning,recommendations,communication,feedback,passed,reviewed_at)").eq("student_id",studentId).order("submitted_at",{ascending:false}).limit(50);
 if(error)return reply(503,{error:"history_unavailable"});
 return reply(200,{submissions:data});
 }catch{return reply(503,{error:"history_unavailable"});}
}
