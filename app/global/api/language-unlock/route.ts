import {globalApiUser,globalReply} from "../../access";
import {globalPortalEnabled,globalPortalLiveEnabled,globalWalletMode,safeGlobalOrigin} from "@/features/ai-tutor/globalPolicy";
import {LANGUAGES} from "@/features/ai-tutor/learningContext";
import {FREE_LANGUAGE_LESSONS,hasCourseRecording,readLanguageBank} from "../../languageEntitlements";

export const dynamic="force-dynamic";
export async function POST(request:Request){
 if(!globalPortalEnabled(process.env)||!safeGlobalOrigin(request))return globalReply(403,{error:"not_authorised"});
 const mode=globalWalletMode(process.env);
 if(!mode)return globalReply(503,{error:"unlock_unavailable"});
 const user=await globalApiUser(request);
 if(!user)return globalReply(403,{error:"not_authorised"});
 let body:unknown;
 try{const raw=await request.text();if(raw.length>700)return globalReply(400,{error:"invalid_lesson"});body=JSON.parse(raw);}catch{return globalReply(400,{error:"invalid_lesson"});}
 if(!body||typeof body!=="object")return globalReply(400,{error:"invalid_lesson"});
 const {language,lessonId,confirmed}=body as Record<string,unknown>;
 if(typeof language!=="string"||!LANGUAGES.some(l=>l===language)||typeof lessonId!=="string"||lessonId.length>160||confirmed!==true)return globalReply(400,{error:"invalid_lesson"});
 const bank=await readLanguageBank(user.db);
 const lessons=bank[language]??[],index=lessons.findIndex(l=>l.id===lessonId);
 if(index<0)return globalReply(404,{error:"invalid_lesson"});
 if(index<FREE_LANGUAGE_LESSONS)return globalReply(200,{status:"free"});
 const {data:existing,error:readError}=await user.db.from("fountain_language_unlocks").select("lesson_id").eq("user_id",user.id).eq("environment",mode).eq("language",language).eq("lesson_id",lessonId).maybeSingle();
 if(readError)return globalReply(503,{error:"unlock_unavailable"});
 if(existing)return globalReply(200,{status:"already_unlocked"});
 if(!globalPortalLiveEnabled(process.env))return globalReply(503,{error:"unlock_unavailable"});
 if(!hasCourseRecording(lessons[index]))return globalReply(409,{error:"audio_pending"});
 const {data,error}=await user.db.rpc("fountain_language_unlock_lesson",{p_user_id:user.id,p_environment:mode,p_language:language,p_lesson_id:lessonId,p_debit_id:crypto.randomUUID()});
 if(error)return globalReply(503,{error:"unlock_unavailable"});
 if(data==="unlocked"||data==="already_unlocked")return globalReply(200,{status:data});
 return globalReply(402,{error:"credit_unavailable"});
}
