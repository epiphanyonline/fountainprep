import {findProfessionalProject} from "@/features/ai-tutor/professionalProjects";
import {serverAcademyAccess} from "@/features/ai-tutor/serverAcademyAccess";
export const dynamic="force-dynamic";
const reply=(status:number,body:object)=>Response.json(body,{status,headers:{"Cache-Control":"private, no-store"}});
export async function GET(request:Request){
 if(process.env.VERCEL_ENV!=="preview"||process.env.VERCEL_GIT_COMMIT_REF!=="feature/unified-ai-tutor"||process.env.AYO_COMMERCIAL_ENABLED!=="true")return reply(404,{error:"not_found"});
 try{
 const studentId=new URL(request.url).searchParams.get("studentId")??"";
 const rights=await serverAcademyAccess(request,studentId,"professional-education");
 if(!rights.professional)return reply(403,{error:"professional_access_required"});
 const project=findProfessionalProject(new URL(request.url).searchParams.get("role")??"finance-accounting");
 if(!project)return reply(404,{error:"project_not_found"});
 return reply(200,{...project,criteria:["Accurate analysis","Clear reasoning","Practical recommendations","Professional communication"],assessment:"Practice project only; no verified grade or certificate is issued."});
 }catch{return reply(503,{error:"access_unavailable"});}
}
