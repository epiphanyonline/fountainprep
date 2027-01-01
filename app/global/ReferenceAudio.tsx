"use client";
import {useEffect,useRef,useState} from "react";
import {useRouter} from "next/navigation";
import {Volume2,Square} from "lucide-react";
import DeviceReadAloud from "@/features/ai-tutor/DeviceReadAloud";
import {onVoiceFocus,takeVoiceFocus} from "@/features/ai-tutor/voiceInteraction";
import {supabase} from "@/app/lib/supabase";
import type {LearningContext} from "@/features/ai-tutor/learningContext";

export default function ReferenceAudio({phrase,context,label,sourceUrl,slowUrl,referenceId,prepareEnabled=false,guided=false}:{phrase:string;context:LearningContext;label:string;sourceUrl?:string;slowUrl?:string;referenceId?:string;prepareEnabled?:boolean;guided?:boolean}){
 const router=useRouter();
 const [status,setStatus]=useState(""),[busy,setBusy]=useState(false),[slow,setSlow]=useState(false),[playing,setPlaying]=useState(false),[failed,setFailed]=useState(false);
 const audio=useRef<HTMLAudioElement|null>(null),owner=useRef({});
 useEffect(()=>onVoiceFocus(owner.current,()=>{audio.current?.pause();setPlaying(false);}),[]);
 async function prepare(){
   if(!referenceId||!prepareEnabled||busy)return;
   setBusy(true);setStatus("Preparing a reusable course recording…");
   try{
     const token=(await supabase.auth.getSession()).data.session?.access_token;if(!token)throw Error("Sign in again before preparing audio.");
     const result=await fetch("/global/api/reference-audio?id="+referenceId,{method:"POST",cache:"no-store",headers:{Authorization:"Bearer "+token}});
     if(!result.ok)throw Error(result.status===402?"Trial balance or currency could not be verified. Generation stopped.":result.status===409?"Generation is already reserved or requires review. No duplicate request sent.":"Recording preparation unavailable. No automatic retry.");
     setStatus("Recording prepared. Refreshing this lesson…");router.refresh();
   }catch(error){setStatus(error instanceof Error?error.message:"Recording preparation unavailable.");}
   finally{setBusy(false);}
 }
 if(sourceUrl&&!failed)return <div className="mt-2 space-y-1">
   <div className="flex flex-wrap items-center gap-2"><button type="button" className={guided?"flex min-h-14 flex-1 items-center justify-center gap-2 rounded-2xl bg-violet-700 px-4 py-3 text-lg font-bold text-white":"inline-flex items-center gap-1.5 rounded-lg border border-violet-200 px-3 py-2 text-xs font-semibold text-violet-800"} onClick={()=>{setStatus("");if(playing){audio.current?.pause();return;}takeVoiceFocus(owner.current);void audio.current?.play().catch(()=>{setStatus("Could not play this recording.");if(guided)setFailed(true);});}}>{playing?<Square size={15}/>:<Volume2 size={15}/>} {playing?"Stop":label}</button>
   {(slowUrl||guided)&&<button type="button" aria-pressed={slow} onClick={()=>{audio.current?.pause();setSlow(v=>!v);if(audio.current&&!slowUrl)audio.current.playbackRate=slow?1:0.75;setStatus("");}} className={guided?"min-h-14 rounded-2xl border border-violet-200 px-4 py-3 font-semibold text-violet-800":"rounded-lg border border-violet-200 px-3 py-2 text-xs font-semibold text-violet-800"}>{guided?(slow?"Normal":"Slow"):(slow?"Use normal recording":"Use slow recording")}</button>}</div>
   <audio ref={audio} aria-label={label} controls={!guided} preload="none" src={slow&&slowUrl?slowUrl:sourceUrl} onPlay={()=>{takeVoiceFocus(owner.current);setPlaying(true);}} onPause={()=>setPlaying(false)} onEnded={()=>setPlaying(false)} onError={()=>{setPlaying(false);setStatus("Recording temporarily unavailable.");if(guided)setFailed(true);}} className={guided?"hidden":"w-full max-w-xs"}/>
   {sourceUrl.startsWith("/global/api/")&&<p className="text-xs text-slate-500">AI-generated reference · pronunciation review pending.</p>}
   {status&&!status.startsWith("Recording prepared")&&<p role="status" className="text-xs text-slate-600">{status}</p>}
 </div>;
 return <div className="mt-2 space-y-1">
   <DeviceReadAloud text={phrase} context={context} label={label} allowBrowserVoice large={guided}/>
   {guided&&<p className="text-xs text-slate-600">{failed?"Recording unavailable. ":"No lesson recording yet. "}Listen uses a matching device voice, if available. No credits used.</p>}
   {prepareEnabled&&referenceId&&<button type="button" disabled={busy} onClick={()=>void prepare()} className="rounded-lg border border-violet-200 px-3 py-2 text-xs font-semibold text-violet-800 disabled:opacity-50">{busy?"Preparing…":"Prepare trial reference recording"}</button>}
   {status&&<p role="status" className="text-xs text-slate-600">{status}</p>}
 </div>;
}
