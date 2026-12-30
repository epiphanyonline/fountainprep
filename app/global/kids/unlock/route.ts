import {kidsPageAccess} from "../access";
import {kidsLesson} from "../catalogue";
import {safeGlobalOrigin,globalPortalLiveEnabled} from "@/features/ai-tutor/globalPolicy";
export const dynamic="force-dynamic";
export async function POST(request:Request){
 const back=(status:string)=>Response.redirect(new URL("/global?learn=kids&kidsStatus="+status,request.url),303);
 if(!safeGlobalOrigin(request))return new Response("Forbidden",{status:403});
 const access=await kidsPageAccess();
 if(!access||!globalPortalLiveEnabled(process.env))return back("unavailable");
 let form:FormData;
 try{form=await request.formData()}catch{return back("unavailable")}
 const lesson=kidsLesson(form.get("lesson"));
 if(!lesson||form.get("confirm")!=="yes")return back("confirm");
 const {user,mode}=access;
 const {data,error}=await user.db.rpc("fountain_kids_unlock_lesson",{p_user_id:user.id,p_environment:mode,p_lesson_id:lesson.id,p_debit_id:crypto.randomUUID()});
 if(error)return back("unavailable");
 if(data!=="unlocked"&&data!=="already_unlocked")return back("balance");
 return Response.redirect(new URL("/global/kids/play?lesson="+lesson.id,request.url),303);
}
