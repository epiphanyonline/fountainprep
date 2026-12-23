"use client";
import {useEffect,useRef,useState} from "react";
export default function SpeakingRecorder(){
 const [state,setState]=useState<"idle"|"requesting"|"recording">("idle"),[url,setUrl]=useState(""),[error,setError]=useState("");
 const recorder=useRef<MediaRecorder|null>(null),stream=useRef<MediaStream|null>(null),audioUrl=useRef(""),mounted=useRef(true),timer=useRef<ReturnType<typeof setTimeout>|null>(null);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;if(timer.current)clearTimeout(timer.current);if(recorder.current?.state==="recording")recorder.current.stop();stream.current?.getTracks().forEach(t=>t.stop());if(audioUrl.current)URL.revokeObjectURL(audioUrl.current);};},[]);
 function stop(){if(timer.current)clearTimeout(timer.current);if(recorder.current?.state==="recording")recorder.current.stop();}
 async function start(){
  if(state!=="idle")return;setError("");setState("requesting");
  try{
   if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==="undefined")throw Error("Recording is not supported here. You can still speak aloud and use the notes below.");
   const s=await navigator.mediaDevices.getUserMedia({audio:true});if(!mounted.current){s.getTracks().forEach(t=>t.stop());return;}stream.current=s;
   const r=new MediaRecorder(s),chunks:Blob[]=[];recorder.current=r;r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
   r.onstop=()=>{s.getTracks().forEach(t=>t.stop());if(!mounted.current)return;if(audioUrl.current)URL.revokeObjectURL(audioUrl.current);audioUrl.current=URL.createObjectURL(new Blob(chunks,{type:r.mimeType}));setUrl(audioUrl.current);setState("idle");};r.start();setState("recording");timer.current=setTimeout(stop,120000);
  }catch(e){stream.current?.getTracks().forEach(t=>t.stop());if(mounted.current){setError(e instanceof Error&&e.name==="NotAllowedError"?"Microphone permission was not granted.":e instanceof Error?e.message:"Recording unavailable.");setState("idle");}}
 }
 return <div className="mt-3 rounded-xl border border-slate-200 p-3 text-sm"><p className="font-semibold">Practise aloud</p><p className="mt-1 text-xs text-slate-600">Optional recording, up to 2 minutes at a time. Stays in this tab only; not sent for assessment.</p><button disabled={state==="requesting"} onClick={state==="recording"?stop:()=>void start()} className="mt-2 rounded-lg border border-violet-300 px-3 py-2 font-semibold text-violet-800">{state==="recording"?"Stop recording":state==="requesting"?"Waiting for microphone…":"Record my answer"}</button>{url&&<audio className="mt-3 w-full" src={url} controls/>}{error&&<p role="alert" className="mt-2 text-xs text-slate-600">{error}</p>}</div>;
}
