"use client";
import {useEffect,useRef,useState} from "react";
import {supabase} from "@/app/lib/supabase";
import {AUDIO_MAX_SECONDS,AUDIO_SAMPLE_RATE,encodeWav,validPracticeLanguage} from "./audioContract";
import ReferenceAudio from "./ReferenceAudio";
import {CreditGateNotice,useCreditGate} from "./CreditAccessProvider";
import type {LearningContext} from "@/features/ai-tutor/learningContext";
export default function PronunciationLab({context,phrase,liveEnabled,sourceUrl,slowUrl}:{context:LearningContext;phrase:string;liveEnabled:boolean;sourceUrl?:string;slowUrl?:string}){
 const credit=useCreditGate(2);
 const language=context.kind==="language"?context.language:"english";
 const [status,setStatus]=useState(""),[phase,setPhase]=useState<"idle"|"recording"|"preparing"|"reviewing">("idle"),[preview,setPreview]=useState(""),[feedback,setFeedback]=useState("");
 const recorder=useRef<MediaRecorder|null>(null),stream=useRef<MediaStream|null>(null),timer=useRef<ReturnType<typeof setTimeout>|null>(null),wav=useRef<Uint8Array|null>(null),url=useRef(""),generation=useRef(0),request=useRef<AbortController|null>(null);
 function stopTracks(){stream.current?.getTracks().forEach(t=>t.stop());stream.current=null;if(timer.current)clearTimeout(timer.current);timer.current=null;}
 function discard(){generation.current++;request.current?.abort();request.current=null;stopTracks();if(recorder.current&&recorder.current.state!=="inactive")recorder.current.stop();recorder.current=null;if(url.current)URL.revokeObjectURL(url.current);url.current="";wav.current=null;}
 useEffect(()=>()=>discard(),[]);
 async function begin(){
  discard();const version=generation.current;setFeedback("");setPreview("");setPhase("preparing");setStatus("Requesting microphone access…");
  try{
   const media=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true}});if(version!==generation.current){media.getTracks().forEach(t=>t.stop());return;}stream.current=media;
   const active=new MediaRecorder(media);recorder.current=active;const chunks:Blob[]=[];let length=0;
   active.ondataavailable=e=>{length+=e.data.size;if(e.data.size)chunks.push(e.data);if(length>2000000&&active.state==="recording")active.stop();};
   active.onerror=()=>{stopTracks();if(version===generation.current){setPhase("idle");setStatus("Recording failed. Try again.");}};
   active.onstop=async()=>{
    stopTracks();if(version!==generation.current)return;setPhase("preparing");
    let decoder:AudioContext|undefined;
    try{
     if(!chunks.length||length>2000000)throw Error("Recording unavailable");
     decoder=new AudioContext();const original=await decoder.decodeAudioData(await new Blob(chunks,{type:active.mimeType}).arrayBuffer());
     const count=Math.min(Math.floor(original.duration*AUDIO_SAMPLE_RATE),AUDIO_SAMPLE_RATE*AUDIO_MAX_SECONDS);
     if(count<AUDIO_SAMPLE_RATE/4)throw Error("Recording too short");
     const offline=new OfflineAudioContext(1,count,AUDIO_SAMPLE_RATE);const source=offline.createBufferSource();source.buffer=original;source.connect(offline.destination);source.start();
     const result=await offline.startRendering();if(version!==generation.current)return;
     wav.current=encodeWav(result.getChannelData(0));const copy=new Uint8Array(wav.current);
     url.current=URL.createObjectURL(new Blob([copy.buffer],{type:"audio/wav"}));setPreview(url.current);setStatus("Recording ready. Listen to it or explicitly request feedback.");
    }catch{if(version===generation.current)setStatus("Could not prepare audio on this device. Try again.");}
    finally{await decoder?.close().catch(()=>undefined);if(version===generation.current)setPhase("idle");}
   };
   active.start(250);setPhase("recording");setStatus("Recording…");
   timer.current=setTimeout(()=>{if(active.state==="recording")active.stop();},AUDIO_MAX_SECONDS*1000);
  }catch{if(version===generation.current){discard();setPhase("idle");setStatus("Microphone permission or recording support unavailable.");}}
 }
 async function assess(){
  if(!liveEnabled||credit.blocked||!wav.current||!validPracticeLanguage(language)||phase!=="idle")return;
  const ctrl=new AbortController();request.current=ctrl;const version=generation.current;setPhase("reviewing");setStatus("Reviewing your recording…");setFeedback("");
  try{
   const token=(await supabase.auth.getSession()).data.session?.access_token;
   if(!token)throw Error("Sign in again for audio feedback.");
   ctrl.signal.throwIfAborted();const copy=new Uint8Array(wav.current);
   const r=await fetch("/global/api/pronunciation",{method:"POST",signal:ctrl.signal,cache:"no-store",headers:{"Content-Type":"audio/wav","Authorization":"Bearer "+token,"X-Practice-Language":language,"X-Reference-Phrase":encodeURIComponent(phrase.slice(0,180))},body:copy.buffer});
   if(r.status===429)throw Error("AI request unavailable. Check the credit notice below before retrying.");
   if(!r.ok)throw Error("Real audio feedback is currently unavailable. Compare your recording with the sample voice instead.");
   const result=await r.json();if(result.status!=="audio_reviewed"||typeof result.feedback!=="string")throw Error("No valid feedback returned");
   if(version===generation.current){setFeedback(result.feedback);setStatus("Recording reviewed.");}
  }catch(err){if(version===generation.current&&!ctrl.signal.aborted)setStatus(err instanceof Error?err.message:"Could not assess audio.");}
  finally{await credit.refresh();if(version===generation.current){setPhase("idle");request.current=null;}}
 }
 return <section className="mt-4 rounded-xl border border-violet-200 bg-white p-4"><h3 className="font-bold">Pronunciation lab</h3><p className="mt-2 text-sm text-slate-600">Listen when a reference is available, record your reply, then compare. {liveEnabled?"The tutor can review your actual short audio recording and provide qualitative feedback. It is not a calibrated pronunciation or accent score; feedback is especially uncertain for tonal languages.":"Record and compare locally; AI audio feedback is disabled."}</p>
 <p className="mt-3 text-lg font-semibold">{phrase}</p><ReferenceAudio phrase={phrase} context={context} label="Listen to reference" sourceUrl={sourceUrl} slowUrl={slowUrl}/>
 <div className="mt-3 flex flex-wrap gap-2"><button disabled={phase!=="idle"} className="rounded bg-violet-700 px-4 py-2 text-white disabled:opacity-50" onClick={()=>void begin()}>Record (up to 15 seconds)</button><button disabled={phase!=="recording"} onClick={()=>recorder.current?.stop()} className="rounded border px-3 py-2 disabled:opacity-40">Finish</button><button onClick={()=>{discard();setPhase("idle");setPreview("");setFeedback("");setStatus("Recording discarded.");}} className="rounded border px-3 py-2">Discard</button></div>
 <p role="status" className="mt-2 text-sm">{status}</p>{preview&&<><audio controls src={preview} className="mt-2 w-full"/>{liveEnabled&&<><p className="mt-3 text-xs text-slate-600">Adults only: record your own voice, not a child or other person. Record only the reference phrase. Audio is processed by the AI provider when you request feedback; Fountain Prep does not store it in learner progress. Each audio review consumes 2 shared credits and one daily request.</p><CreditGateNotice cost={2}/><button disabled={phase!=="idle"||credit.blocked} onClick={()=>void assess()} className="mt-3 rounded bg-violet-700 px-4 py-2 text-white disabled:opacity-50">Send audio for AI pronunciation feedback</button></>}</>}
 {feedback&&<div className="mt-3 whitespace-pre-wrap rounded-lg bg-violet-50 p-3 text-sm"><strong>Pronunciation feedback</strong><p>{feedback}</p></div>}
 </section>;
}
