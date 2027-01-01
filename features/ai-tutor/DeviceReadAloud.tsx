"use client";

import {useEffect,useRef,useState} from "react";
import {Volume2,Square} from "lucide-react";
import type {LearningContext} from "./learningContext";
import {voicePlan} from "./unifiedVoice";
import {chooseDeviceVoice} from "./deviceVoiceSelection";
import {approveBrowserVoice,onVoiceFocus,takeVoiceFocus} from "./voiceInteraction";

export default function DeviceReadAloud({text,context,label="Listen",allowBrowserVoice=false,disabled=false,large=false}:{text:string;context:LearningContext;label?:string;allowBrowserVoice?:boolean;disabled?:boolean;large?:boolean}){
 const owner=useRef({}),playingRef=useRef<SpeechSynthesisUtterance[]|null>(null);
 const [playing,setPlaying]=useState(false),[status,setStatus]=useState(""),[waiting,setWaiting]=useState(false);
 const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const locale=voicePlan(context)?.locale??"en-GB";
 function stop(){if(playingRef.current){playingRef.current=null;window.speechSynthesis.cancel();setPlaying(false);}}
 useEffect(()=>{
  const unsubscribe=onVoiceFocus(owner.current,stop);
  if(!("speechSynthesis" in window))return unsubscribe;
  const speech=window.speechSynthesis;
  speech.getVoices();
  const ready=()=>{if(speech.getVoices().length){if(timer.current)clearTimeout(timer.current);setWaiting(false);setStatus(s=>s.startsWith("Loading")?"Voices ready. Tap Listen again.":s);}};
  speech.addEventListener("voiceschanged",ready);
  return()=>{unsubscribe();speech.removeEventListener("voiceschanged",ready);if(timer.current)clearTimeout(timer.current);if(playingRef.current){playingRef.current=null;speech.cancel();}};
 },[]);
 useEffect(()=>{if(disabled)stop();},[disabled]);
 useEffect(()=>{stop();},[text,locale]);
 function listen(){
  if(disabled)return;
  if(!("speechSynthesis" in window)||typeof SpeechSynthesisUtterance==="undefined"){setStatus("Audio is not supported in this browser. You can still read the reply.");return;}
  if(playingRef.current){stop();return;}
  const speech=window.speechSynthesis,voices=speech.getVoices();
  if(!voices.length){setWaiting(true);setStatus("Loading available voices…");if(timer.current)clearTimeout(timer.current);timer.current=setTimeout(()=>{setWaiting(false);setStatus("No voice available. Check your device’s language and speech settings, then try again.");},1800);return;}
  const plain=text.replace(/^[\s]*#{1,6}\s+/gm,"").replace(/[*`]/g,"").trim();
  const parts=locale.startsWith("zh")?plain.split(/([\p{Script=Han}]+(?:[，。！？、][\p{Script=Han}]+)*[，。！？、]?)/u):[plain];
  const utterances:SpeechSynthesisUtterance[]=[];
  for(const part of parts){
   if(!/[\p{L}\p{N}]/u.test(part))continue;
   const language=locale.startsWith("zh")&&!/\p{Script=Han}/u.test(part)?"en-GB":locale;
   const voice=chooseDeviceVoice(voices,language,allowBrowserVoice);
   if(!voice){setStatus("No matching voice is available for this language. You can read the text or install a matching device voice.");return;}
   // Chunk longer passages to avoid speech engines stopping mid-reply.
   const chunks=part.trim().match(/.{1,180}(?:[.!?。！？]|\s|$)|.{1,180}/gu)??[part.trim()];
   for(const chunk of chunks){const u=new SpeechSynthesisUtterance(chunk.trim());u.voice=voice;u.lang=voice.lang;u.rate=0.92;utterances.push(u);}
  }
  if(!utterances.length)return;
  if(utterances.some(u=>u.voice&&!u.voice.localService)&&!approveBrowserVoice()){setStatus("Browser voice not enabled. You can read the text instead.");return;}
  takeVoiceFocus(owner.current);speech.cancel();playingRef.current=utterances;setStatus("");setWaiting(false);setPlaying(true);
  const finish=(error?:string)=>{if(playingRef.current!==utterances)return;playingRef.current=null;if(error)speech.cancel();setPlaying(false);setStatus(error??"");};
  for(const u of utterances)u.onerror=e=>finish(e.error==="interrupted"||e.error==="canceled"?undefined:"Audio could not play. Try Listen again or read the text.");
  utterances[utterances.length-1].onend=()=>finish();
  utterances.forEach(u=>speech.speak(u));
 }
 return <div className="mt-2">
  <button type="button" onClick={listen} disabled={waiting||disabled} aria-pressed={playing} className={large?"flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-violet-700 px-4 py-3 text-lg font-bold text-white disabled:opacity-50":"inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-violet-200 px-3 py-2 text-sm font-medium text-violet-800 disabled:opacity-50"}>{playing?<Square size={15}/>:<Volume2 size={17}/>} {playing?"Stop":waiting?"Loading…":label}</button>
  {status&&<p role="status" className="mt-1 text-xs text-slate-600">{status}</p>}
 </div>;
}
