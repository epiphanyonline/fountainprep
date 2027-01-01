import {globalPageUser,globalApiUser,globalReply} from "../../access";
import {globalPortalEnabled,globalWalletMode,safeGlobalOrigin} from "@/features/ai-tutor/globalPolicy";
import {FREE_LANGUAGE_LESSONS,languageEntitlementKey,readLanguageEntitlements} from "../../languageEntitlements";
import {findReferenceCandidate,lessonBank} from "../../languageLessonBank";
import {isReferenceMp3,MAX_REFERENCE_BYTES,referencePreparationEnabled,trialBalanceAllowed} from "../../spitchReference";

export const dynamic="force-dynamic";
export const maxDuration=60;
const table="fountain_global_reference_audio";
const endpoint="https://api.spitch.app/v1/";
const audioHeaders={"Content-Type":"audio/mpeg","Cache-Control":"private, no-store","X-Robots-Tag":"noindex, nofollow","X-Content-Type-Options":"nosniff"};

export async function GET(request:Request){
 if(!globalPortalEnabled(process.env))return globalReply(404,{error:"not_found"});
 const user=await globalPageUser();if(!user)return globalReply(403,{error:"not_authorised"});
 const candidate=findReferenceCandidate(new URL(request.url).searchParams.get("id")??"");
 if(!candidate)return globalReply(404,{error:"not_found"});
 const mode=globalWalletMode(process.env);
 if(mode&&!user.admin){
   const matches=(lessonBank()[candidate.language]??[]).map((lesson,index)=>({lesson,index})).filter(({lesson})=>lesson.phrases.some(p=>p.referenceId===candidate.id));
   if(!matches.some(({index})=>index<FREE_LANGUAGE_LESSONS)){
     const access=await readLanguageEntitlements(user.db,user.id,mode);
     if(!access.verified||!matches.some(({lesson})=>access.ids.has(languageEntitlementKey(candidate.language,lesson.id))))return globalReply(403,{error:"lesson_locked"});
   }
 }

 const {data,error}=await user.db.from(table).select("audio_base64").eq("id",candidate.id).eq("status","ready").maybeSingle();
 if(error||!data?.audio_base64)return globalReply(404,{error:"recording_unavailable"});
 const bytes=new Uint8Array(Buffer.from(data.audio_base64,"base64"));
 if(!isReferenceMp3(bytes))return globalReply(404,{error:"recording_unavailable"});
 // Mobile browsers may probe or seek with a single byte range.
 const range=request.headers.get("range");
 if(range){
   const match=/^bytes=(\d*)-(\d*)$/.exec(range);
   const size=bytes.length;
   const start=match?.[1]?Number(match[1]):match?.[2]?Math.max(0,size-Number(match[2])):NaN;
   const end=match?.[1]&&match[2]?Math.min(size-1,Number(match[2])):size-1;
   if(!match||!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||start>=size||end<start)return new Response(null,{status:416,headers:{...audioHeaders,"Content-Range":"bytes */"+size}});
   return new Response(bytes.slice(start,end+1),{status:206,headers:{...audioHeaders,"Accept-Ranges":"bytes","Content-Range":`bytes ${start}-${end}/${size}`,"Content-Length":String(end-start+1)}});
 }
 return new Response(bytes,{headers:{...audioHeaders,"Accept-Ranges":"bytes","Content-Length":String(bytes.byteLength)}});
}

export async function POST(request:Request){
 if(!globalPortalEnabled(process.env))return globalReply(404,{error:"not_found"});
 if(!safeGlobalOrigin(request))return globalReply(403,{error:"origin"});
 const user=await globalApiUser(request);if(!user)return globalReply(403,{error:"not_authorised"});
 if(!user.admin||!referencePreparationEnabled(process.env))return globalReply(503,{error:"trial_not_enabled"});
 const candidate=findReferenceCandidate(new URL(request.url).searchParams.get("id")??"");
 if(!candidate)return globalReply(400,{error:"unknown_course_phrase"});
 const {data:existing,error:lookupError}=await user.db.from(table).select("status").eq("id",candidate.id).maybeSingle();
 if(lookupError)return globalReply(503,{error:"storage_unavailable"});
 if(existing)return existing.status==="ready"?globalReply(200,{status:"ready"}):globalReply(409,{error:"generation_requires_review"});
 // A unique reservation serialises provider calls across server instances. Never retry an ambiguous charge.
 const {error:reservationError}=await user.db.from(table).insert({id:candidate.id,language:candidate.language,status:"generating"});
 if(reservationError)return globalReply(409,{error:"generation_requires_review"});
 const auth={Authorization:"Bearer "+process.env.SPITCH_API_KEY};
 let delivered=false;
 try{
   const balance=await fetch(endpoint+"balance",{headers:auth,cache:"no-store",redirect:"error",signal:AbortSignal.timeout(10000)});
   if(!balance.ok||!trialBalanceAllowed(await balance.json()))return globalReply(402,{error:"trial_balance_unavailable"});
   // Only reviewed, short, fixed lesson text. Not a general text-to-speech proxy.
   const speech=await fetch(endpoint+"speech",{method:"POST",headers:{...auth,"Content-Type":"application/json"},body:JSON.stringify({language:candidate.code,voice:candidate.voice,text:candidate.text,format:"mp3",speed:0.9}),cache:"no-store",redirect:"error",signal:AbortSignal.timeout(30000)});
   if(!speech.ok||!speech.body)return globalReply(502,{error:"generation_requires_review"});
   const chunks:Uint8Array[]=[];let length=0;
   const reader=speech.body.getReader();
   try{for(;;){const {done,value}=await reader.read();if(done)break;length+=value.byteLength;if(length>MAX_REFERENCE_BYTES){await reader.cancel();return globalReply(502,{error:"generation_requires_review"});}chunks.push(value);}}finally{reader.releaseLock();}
   const audio=Buffer.concat(chunks);
   if(!isReferenceMp3(audio))return globalReply(502,{error:"generation_requires_review"});
   const {error}=await user.db.from(table).update({status:"ready",audio_base64:audio.toString("base64"),updated_at:new Date().toISOString()}).eq("id",candidate.id).eq("status","generating");
   if(error)return globalReply(503,{error:"generation_requires_review"});
   delivered=true;
   return globalReply(200,{status:"ready"});
 }catch{return globalReply(502,{error:"generation_requires_review"});}
 finally{
   if(!delivered)await user.db.from(table).update({status:"failed",updated_at:new Date().toISOString()}).eq("id",candidate.id).eq("status","generating");
 }
}
