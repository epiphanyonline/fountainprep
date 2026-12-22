import { runtimePilotSettings } from "@/features/ai-tutor/pilotEnvironment";
import {handleTranscription} from "@/features/ai-tutor/unifiedTranscription";
import {speechAccess} from "@/app/fountaintalk/speech/serverAccess";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export async function POST(request:Request){
 const settings={...runtimePilotSettings(process.env),enabled:process.env.AYO_VOICE_ENABLED==="true",accessVerified:process.env.AYO_VOICE_ACCESS_VERIFIED==="true",budgetApproved:process.env.AYO_VOICE_BUDGET_APPROVED==="true"};
 const key=process.env.OPENAI_API_KEY;
 let access:Awaited<ReturnType<typeof speechAccess>>|undefined;
 return handleTranscription(request,settings,async()=>{
  access=await speechAccess(request);
  return true;
 },async()=>{
  if(!access)return false;
  const {data,error}=await access.db.rpc("ayo_reserve_pilot_usage",{p_user_id:access.userId,p_feature:"voice"});
  return !error&&data===true;
 },key?async(audio,mime,locale,signal)=>{
  const extension=({"audio/webm":"webm","audio/ogg":"ogg","audio/mp4":"mp4","audio/wav":"wav"} as Record<string,string>)[mime];
  const form=new FormData();
  form.append("file",new Blob([new Uint8Array(audio)],{type:mime}),"recording."+extension);
  form.append("model","gpt-4o-transcribe");
  form.append("prompt","Fountain Prep learner recording. The selected lesson locale is "+locale+". Transcribe the actual speech, preserving relevant accents and tone marks.");
  const response=await fetch("https://api.openai.com/v1/audio/transcriptions",{method:"POST",headers:{Authorization:"Bearer "+key},body:form,signal:AbortSignal.any([signal,AbortSignal.timeout(25000)])});
  if(!response.ok)throw Error("Transcription failed");
  const data=await response.json();
  return typeof data.text==="string"?data.text:"";
 }:undefined);
}
