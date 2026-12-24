"use client";
import {useEffect,useRef,useState} from "react";
import {Mic,Square} from "lucide-react";
type RecognitionResult={isFinal:boolean;0:{transcript:string}};
type RecognitionEvent={results:ArrayLike<RecognitionResult>};
type Recognition={lang:string;continuous:boolean;interimResults:boolean;onresult:((e:RecognitionEvent)=>void)|null;onerror:((e:{error:string})=>void)|null;onend:(()=>void)|null;start():void;stop():void;abort():void};
type SpeechWindow= {SpeechRecognition?:new()=>Recognition;webkitSpeechRecognition?:new()=>Recognition};
/** No microphone access until a learner clicks. Review the transcript before sending it. */
export default function VoiceDictation({locale="en-GB",disabled=false,onTranscript,onStart,onListeningChange}:{locale?:string;disabled?:boolean;onTranscript:(text:string)=>void;onStart?:()=>void;onListeningChange?:(active:boolean)=>void}){
 const [listening,setListening]=useState(false),[supported,setSupported]=useState<boolean|null>(null),[status,setStatus]=useState("");
 const current=useRef<Recognition|null>(null),timer=useRef<ReturnType<typeof setTimeout>|null>(null),live=useRef(true),callback=useRef(onTranscript),listenCallback=useRef(onListeningChange);
 callback.current=onTranscript;listenCallback.current=onListeningChange;
 function end(){if(timer.current)clearTimeout(timer.current);timer.current=null;if(live.current){setListening(false);listenCallback.current?.(false);}}
 useEffect(()=>{live.current=true;const w=window as unknown as SpeechWindow;setSupported(!!(w.SpeechRecognition||w.webkitSpeechRecognition));return()=>{live.current=false;const r=current.current;current.current=null;if(r)r.abort();if(timer.current)clearTimeout(timer.current);};},[]);
 useEffect(()=>{if(disabled&&current.current){const r=current.current;current.current=null;r.abort();end();}},[disabled]);
 function toggle(){
  if(current.current){current.current.stop();setStatus("Finishing transcription…");return;}
  const w=window as unknown as SpeechWindow,C=w.SpeechRecognition??w.webkitSpeechRecognition;
  if(!C){setStatus("Dictation is unavailable in this browser. Type your answer or use your keyboard’s microphone.");return;}
  if("speechSynthesis" in window)window.speechSynthesis.cancel();onStart?.();setStatus("");const r=new C();current.current=r;r.lang=locale;r.continuous=true;r.interimResults=false;let consumed=0;
  r.onresult=e=>{if(!live.current||current.current!==r)return;const final=Array.from(e.results).filter(result=>result.isFinal);const text=final.slice(consumed).map(x=>x[0].transcript.trim()).filter(Boolean).join(" ");consumed=final.length;if(text)callback.current(text);};
  r.onerror=e=>{if(!live.current||current.current!==r)return;setStatus(e.error==="not-allowed"||e.error==="service-not-allowed"?"Microphone permission was not granted. You can type instead.":e.error==="no-speech"?"No speech detected. Try again or type your answer.":e.error==="network"?"Speech service unavailable. Try typing or keyboard dictation.":"Dictation ended. You can edit or type your answer.");current.current=null;try{r.abort();}catch{}end();};
  r.onend=()=>{if(current.current!==r)return;current.current=null;end();setStatus("Review and edit the transcript before submitting.");};
  try{r.start();setListening(true);listenCallback.current?.(true);setStatus("Listening… speak naturally.");timer.current=setTimeout(()=>{if(current.current===r){r.stop();setStatus("Finishing transcription…");}},90000);}
  catch{current.current=null;end();setStatus("Microphone unavailable. Please type your answer.");}
 }
 return <div className="mt-2">
  <button type="button" disabled={disabled||supported===false} onClick={toggle} aria-pressed={listening} className={"inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold disabled:opacity-50 "+(listening?"border-red-300 bg-red-50 text-red-700":"border-violet-200 bg-white text-violet-800")}>{listening?<Square size={16}/>:<Mic size={16}/>} {listening?"Stop microphone":"Dictate answer"}</button>
  <p className="mt-1 text-xs leading-relaxed text-slate-500">{supported===false?"Speech recognition is unavailable here. Use typing or your keyboard microphone.":"Your browser may process speech online. Use fictional details only; nothing is sent to the AI coach until you submit the transcript."}</p>
  {status&&<p role="status" className="mt-1 text-xs text-slate-600">{status}</p>}
 </div>;
}
