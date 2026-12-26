"use client";
import {useEffect,useRef,useState} from "react";
import {useRouter} from "next/navigation";
import {Volume2} from "lucide-react";
import {supabase} from "@/app/lib/supabase";
import {voicePlan} from "@/features/ai-tutor/unifiedVoice";
import {chooseDeviceVoice} from "@/features/ai-tutor/deviceVoiceSelection";
import type {LearningContext} from "@/features/ai-tutor/learningContext";

export default function ReferenceAudio({phrase,context,label,sourceUrl,slowUrl,referenceId,prepareEnabled=false}:{phrase:string;context:LearningContext;label:string;sourceUrl?:string;slowUrl?:string;referenceId?:string;prepareEnabled?:boolean}){
 const router=useRouter();
 const locale=voicePlan(context)?.locale??"en-GB";
 const [voiceKind,setVoiceKind]=useState<"local"|"browser"|"none">("none"),[status,setStatus]=useState(""),[busy,setBusy]=useState(false),[slow,setSlow]=useState(false),[playing,setPlaying]=useState(false);
 const utterance=useRef<SpeechSynthesisUtterance|null>(null);
 const audio=useRef<HTMLAudioElement|null>(null);
 useEffect(()=>{
   if(sourceUrl||!("speechSynthesis" in window))return;
   const speech=window.speechSynthesis;
   const update=()=>{const list=speech.getVoices();setVoiceKind(chooseDeviceVoice(list,locale)?"local":chooseDeviceVoice(list,locale,true)?"browser":"none");};
   update();speech.addEventListener("voiceschanged",update);
   return()=>{speech.removeEventListener("voiceschanged",update);if(utterance.current){utterance.current=null;speech.cancel();}};
 },[sourceUrl,locale]);
 function speak(){
   if(!("speechSynthesis" in window))return;
   const speech=window.speechSynthesis;
   if(utterance.current){speech.cancel();utterance.current=null;setPlaying(false);return;}
   const voice=chooseDeviceVoice(speech.getVoices(),locale,voiceKind==="browser");
   if(!voice){setVoiceKind("none");setStatus("No matching voice is available.");return;}
   const current=new SpeechSynthesisUtterance(phrase);current.voice=voice;current.lang=voice.lang;current.rate=0.9;
   utterance.current=current;setPlaying(true);setStatus("");
   current.onend=()=>{if(utterance.current===current){utterance.current=null;setPlaying(false);}};
   current.onerror=()=>{if(utterance.current===current){utterance.current=null;setPlaying(false);setStatus("This voice could not play.");}};
   speech.speak(current);
 }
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
 if(sourceUrl)return <div className="mt-2 space-y-1">
   <div className="flex flex-wrap items-center gap-2"><button type="button" className="inline-flex items-center gap-1.5 rounded-lg border border-violet-200 px-3 py-2 text-xs font-semibold text-violet-800" onClick={()=>{setStatus("");void audio.current?.play().catch(()=>setStatus("Could not play this recording. Try the audio controls."));}}><Volume2 size={15}/>{label}</button>
   {slowUrl&&<button type="button" aria-pressed={slow} onClick={()=>{audio.current?.pause();setSlow(v=>!v);setStatus("");}} className="rounded-lg border border-violet-200 px-3 py-2 text-xs font-semibold text-violet-800">{slow?"Use normal recording":"Use slow recording"}</button>}</div>
   <audio ref={audio} aria-label={label} controls preload="none" src={slow&&slowUrl?slowUrl:sourceUrl} onError={()=>setStatus("Recording temporarily unavailable.")} className="w-full max-w-xs"/>
   {sourceUrl.startsWith("/global/api/")&&<p className="text-xs text-slate-500">AI-generated reference · pronunciation review pending.</p>}
   {status&&!status.startsWith("Recording prepared")&&<p role="status" className="text-xs text-slate-600">{status}</p>}
 </div>;
 return <div className="mt-2 space-y-1">
   {voiceKind!=="none"&&<><button type="button" onClick={speak} className="inline-flex items-center gap-1.5 rounded-lg border border-violet-200 px-3 py-2 text-xs font-semibold text-violet-800"><Volume2 size={15}/>{playing?"Stop listening":voiceKind==="browser"?"Listen using browser voice":label}</button>{voiceKind==="browser"&&<p className="text-xs text-slate-500">May send this phrase to the browser’s speech service.</p>}</>}
   {voiceKind==="none"&&<p className="text-xs text-slate-600">Reference recording not available yet.</p>}
   {prepareEnabled&&referenceId&&<button type="button" disabled={busy} onClick={()=>void prepare()} className="rounded-lg border border-violet-200 px-3 py-2 text-xs font-semibold text-violet-800 disabled:opacity-50">{busy?"Preparing…":"Prepare trial reference recording"}</button>}
   {status&&<p role="status" className="text-xs text-slate-600">{status}</p>}
 </div>;
}
