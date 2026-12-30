import {supabase} from "@/app/lib/supabase";
import type {TutorChatMessage} from "@/features/ai-tutor/conversationBoundary";
import {GLOBAL_CHAT_LIMITS} from "@/features/ai-tutor/conversationBoundary";
import {contextKey,type LearningContext,type LearningMode} from "@/features/ai-tutor/learningContext";
import {readUnifiedReply,UNIFIED_STREAM_TYPE} from "@/features/ai-tutor/unifiedReplyStream";
export async function requestPrivateChat({context,mode,topic,messages,signal,onProgress,depth="standard",languageLevel}:{context:LearningContext;mode:LearningMode;topic?:string;messages:TutorChatMessage[];signal:AbortSignal;onProgress?:(text:string)=>void;depth?:"standard"|"deep";languageLevel?:"foundation"|"everyday"|"intermediate"|"advanced"}){
 const token=(await supabase.auth.getSession()).data.session?.access_token;
 if(!token)throw Error("Please sign in again.");
 signal.throwIfAborted();
 const response=await fetch("/global/api/chat",{method:"POST",cache:"no-store",signal,headers:{"Content-Type":"application/json",Authorization:"Bearer "+token,...(onProgress?{Accept:UNIFIED_STREAM_TYPE}:{})},body:JSON.stringify({context,mode,depth,topic,messages,...(context.kind==="language"&&languageLevel?{languageLevel}:{})})});
 if(response.status===429)throw Error("Not enough credits or your usage limit has been reached. Check My credits for current availability or continue free practice.");
 if(response.status===403)throw Error("Your learning access needs to be confirmed. Return to the learning centre or sign in again.");
 if(!response.ok)throw Error("Live AI is temporarily unavailable. Please try again.");
 if(onProgress)return readUnifiedReply(response,{context:contextKey(context),mode},onProgress,GLOBAL_CHAT_LIMITS.responseChars);
 const result=await response.json();
 if(result.live!==true||result.status!=="answered"||typeof result.response!=="string"||!result.response.trim())throw Error("No live reply returned.");
 return result.response as string;
}
