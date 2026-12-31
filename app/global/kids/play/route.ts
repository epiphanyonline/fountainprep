import {createHash} from "node:crypto";
import {kidsPageAccess} from "../access";
import {kidsLesson} from "../catalogue";
import {kidsPlayDocument} from "../lessonDocument";
export const dynamic="force-dynamic";
export async function GET(request:Request){
 const id=new URL(request.url).searchParams.get("lesson"),lesson=kidsLesson(id);
 if(!lesson)return new Response("Not found",{status:404});
 const access=await kidsPageAccess();
 if(!access)return Response.redirect(new URL("/global?learn=kids",request.url),303);
 const {user,mode}=access;
 const {data,error}=await user.db.from("fountain_kids_unlocks").select("lesson_id").eq("user_id",user.id).eq("environment",mode).eq("lesson_id",lesson.id).maybeSingle();
 if(error||!data)return Response.redirect(new URL("/global?learn=kids",request.url),303);
 const progressScope=createHash("sha256").update("fountain-kids:"+mode+":"+user.id).digest("hex");
 return kidsPlayDocument(lesson.id,false,progressScope);
}
