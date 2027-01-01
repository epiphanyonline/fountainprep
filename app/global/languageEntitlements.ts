import type {LanguageLesson} from "@/features/ai-tutor/LanguageCourse";
import type {SupabaseClient} from "@supabase/supabase-js";
import {lessonBank} from "./languageLessonBank";

export const FREE_LANGUAGE_LESSONS=5;
export const LANGUAGE_LESSON_COST=1;
export type LanguageLessonAccess="free"|"unlocked"|"locked"|"audio_pending";
export const languageEntitlementKey=(language:string,lessonId:string)=>language+":"+lessonId;
export function hasCourseRecording(lesson:LanguageLesson){
 return lesson.phrases.length>0&&lesson.phrases.every(p=>Boolean(p.nativeAudioUrl));
}
export function lessonAccess(lesson:LanguageLesson,index:number,unlocked:boolean):LanguageLessonAccess{
 return index<FREE_LANGUAGE_LESSONS?"free":unlocked?"unlocked":hasCourseRecording(lesson)?"locked":"audio_pending";
}
/** Do not send paid phrase text, quiz answers, recordings or scripts to the client before entitlement. */
export function protectedLanguageBank(bank:Record<string,LanguageLesson[]>,entitlements:ReadonlySet<string>):Record<string,LanguageLesson[]>{
 return Object.fromEntries(Object.entries(bank).map(([language,lessons])=>[language,lessons.map((lesson,index)=>{
  const access=lessonAccess(lesson,index,entitlements.has(languageEntitlementKey(language,lesson.id)));
  if(access==="free"||access==="unlocked")return {...lesson,access};
  return {id:lesson.id,unitId:lesson.unitId,title:lesson.title,unit:lesson.unit,objective:"",phrases:[],access};
 })]));
}
export async function readLanguageBank(db:SupabaseClient){
 const {data,error}=await db.from("fountain_global_reference_audio").select("id").eq("status","ready").limit(1000);
 return lessonBank(new Set<string>(error?[]:(data??[]).map(row=>row.id)));
}
export async function readLanguageEntitlements(db:SupabaseClient,userId:string,mode:"live"|"test"){
 const {data,error}=await db.from("fountain_language_unlocks").select("language,lesson_id").eq("user_id",userId).eq("environment",mode).limit(1000);
 return {verified:!error,ids:new Set<string>((error?[]:data??[]).map(row=>languageEntitlementKey(row.language,row.lesson_id)))};
}
