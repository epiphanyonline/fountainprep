import {createProjectSubmissionStore} from "@/features/ai-tutor/projectSubmissionStore";
import {submitProfessionalProject} from "@/features/ai-tutor/projectSubmissionBoundary";
export const dynamic="force-dynamic";
export async function POST(request:Request){
 const store=createProjectSubmissionStore();
 if(!store)return Response.json({error:"disabled"},{status:404,headers:{"Cache-Control":"no-store"}});
 return submitProfessionalProject(request,store,true);
}
