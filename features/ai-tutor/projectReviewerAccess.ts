import "server-only";
import {createClient} from "@supabase/supabase-js";
export async function projectReviewerAccess(request:Request){
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY,anon=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 if(process.env.VERCEL_ENV!=="preview"||process.env.VERCEL_GIT_COMMIT_REF!=="feature/unified-ai-tutor"||process.env.AYO_PROJECT_SUBMISSIONS_ENABLED!=="true"||process.env.AYO_PROJECT_REVIEW_ENABLED!=="true"||url!=="https://cxuizqygogdzhcehhbmc.supabase.co"||!key||!anon)return null;
 const token=request.headers.get("authorization")?.match(/^Bearer ([A-Za-z0-9._-]{1,8192})$/i)?.[1];if(!token)return null;
 const auth=createClient(url,anon,{auth:{persistSession:false,autoRefreshToken:false}});
 const {data,error}=await auth.auth.getUser(token);
 if(error||!data.user||data.user.is_anonymous||!(process.env.AYO_PROJECT_REVIEWERS??"").split(",").map(x=>x.trim()).includes(data.user.id))return null;
 return {reviewerId:data.user.id,db:createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}})};
}
