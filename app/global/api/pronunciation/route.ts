import {globalApiUser,globalReply} from "../../access";
import {globalLiveEnabled,globalPilotEnabled,safeGlobalOrigin} from "@/features/ai-tutor/globalPolicy";
import {assessTutorAudio} from "@/features/ai-tutor/tutorGateway";
import {AUDIO_MAX_BYTES,validateWav,validPracticeLanguage} from "../../audioContract";
export const dynamic="force-dynamic";
export const maxDuration=45;
export async function POST(request:Request){
 if(!globalPilotEnabled(process.env))return globalReply(404,{error:"not_found"});
 if(!safeGlobalOrigin(request))return globalReply(403,{error:"origin"});
 const user=await globalApiUser(request);if(!user)return globalReply(403,{error:"not_authorised"});
 if(!globalLiveEnabled(process.env))return globalReply(503,{error:"audio_disabled"});
 const language=request.headers.get("x-practice-language"),encoded=request.headers.get("x-reference-phrase");
 let target:string;try{target=decodeURIComponent(encoded??"").trim();}catch{return globalReply(400,{error:"invalid_phrase"});}
 if(!validPracticeLanguage(language)||!target||target.length>180||/[\x00-\x1f]/.test(target)||request.headers.get("content-type")!=="audio/wav")return globalReply(400,{error:"invalid_audio_request"});
 const reader=request.body?.getReader();if(!reader)return globalReply(400,{error:"missing_audio"});
 let total=0;const chunks:Uint8Array[]=[];
 try{for(;;){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>AUDIO_MAX_BYTES){await reader.cancel();return globalReply(413,{error:"audio_too_large"});}chunks.push(value);}}catch{return globalReply(400,{error:"invalid_audio"});}finally{reader.releaseLock();}
 const audio=new Uint8Array(total);let offset=0;for(const c of chunks){audio.set(c,offset);offset+=c.length;}
 if(!validateWav(audio))return globalReply(400,{error:"invalid_audio"});
 try{
  request.signal.throwIfAborted();const {data,error}=await user.db.rpc("ayo_reserve_pilot_usage",{p_user_id:user.id,p_feature:"voice"});
  if(error||data!==true)return globalReply(429,{error:"quota_unavailable"});
  request.signal.throwIfAborted();
  const feedback=await assessTutorAudio(audio,language,target,request.signal);
  return globalReply(200,{status:"audio_reviewed",feedback});
 }catch{return globalReply(502,{error:"audio_unavailable"});}
}
