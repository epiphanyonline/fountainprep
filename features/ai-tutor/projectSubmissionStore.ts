import "server-only";
import {createClient} from "@supabase/supabase-js";
import {serverAcademyAccess} from "./serverAcademyAccess";
import type {SubmissionStore} from "./projectSubmissionBoundary";
export function createProjectSubmissionStore():SubmissionStore|null{
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(process.env.VERCEL_ENV!=="preview"||process.env.VERCEL_GIT_COMMIT_REF!=="feature/unified-ai-tutor"||process.env.AYO_PROJECT_SUBMISSIONS_ENABLED!=="true"||process.env.AYO_COMMERCIAL_ENABLED!=="true"||url!=="https://cxuizqygogdzhcehhbmc.supabase.co"||!key)return null;
 const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
 return {
 authorize:async(request,studentId)=>(await serverAcademyAccess(request,studentId,"professional-education")).professional,
 save:async(input)=>{
 const {data,error}=await db.rpc("submit_professional_project_pilot",{p_student:input.studentId,p_role:input.role,p_version:input.version,p_response:input.response});
 if(error||typeof data!=="string")return null;
 return {id:data};
 }
 };
}
