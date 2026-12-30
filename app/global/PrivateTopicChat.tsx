"use client";
import {useEffect,useRef,useState} from "react";
import {ArrowUp,Download,MessageCircle} from "lucide-react";
import TutorReply from "@/features/ai-tutor/TutorReply";
import DeviceReadAloud from "@/features/ai-tutor/DeviceReadAloud";
import {voicePlan} from "@/features/ai-tutor/unifiedVoice";
import type {LearningContext,LearningMode} from "@/features/ai-tutor/learningContext";
import type {TutorChatMessage} from "@/features/ai-tutor/conversationBoundary";
import {interviewHistory} from "./interviewFeedback";
import {requestPrivateChat} from "./privateChatClient";
import VoiceDictation from "./VoiceDictation";
import {CreditGateNotice,useCreditGate} from "./CreditAccessProvider";
export function downloadPracticeNotes(filename:string,content:string){
 const url=URL.createObjectURL(new Blob([content],{type:"text/plain;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
type Props={title:string;context:LearningContext;topic?:string;initialQuestion?:string;suggestions:string[];liveEnabled:boolean;roleFocus?:string;onSent?:()=>void;voice?:boolean;active?:boolean;mode?:LearningMode;languageLevel?:"foundation"|"everyday"|"intermediate"|"advanced";assistantLabel?:string;startQuestion?:string};
export default function PrivateTopicChat({title,context,topic,initialQuestion="",suggestions,liveEnabled,roleFocus,onSent,voice=true,active=true,mode="teach",languageLevel,assistantLabel="Coach",startQuestion}:Props){
 const credit=useCreditGate(1);
 const [history,setHistory]=useState<TutorChatMessage[]>([]),[draft,setDraft]=useState(initialQuestion),[partial,setPartial]=useState(""),[sent,setSent]=useState(""),[error,setError]=useState(""),[busy,setBusy]=useState(false),[listening,setListening]=useState(false);
 const ctrl=useRef<AbortController|null>(null),scroll=useRef<HTMLDivElement>(null),mounted=useRef(true);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;ctrl.current?.abort();};},[]);
 useEffect(()=>{if(scroll.current)scroll.current.scrollTop=scroll.current.scrollHeight;},[history,partial,sent]);
 async function send(value=draft){
  const text=value.trim();if(!text||ctrl.current||listening||!liveEnabled||!active||credit.blocked)return;
  const controller=new AbortController();ctrl.current=controller;setBusy(true);setError("");setSent(text);setPartial("");
  try{
   const messageContent=roleFocus&&!history.length?"Target role: "+roleFocus+"\nMy question: "+text:text;
   const reply=await requestPrivateChat({context,mode,topic,languageLevel,messages:interviewHistory(history,messageContent),signal:controller.signal,onProgress:value=>{if(mounted.current)setPartial(value);}});
   if(mounted.current){setHistory(prev=>[...prev,{role:"user",content:messageContent},{role:"assistant",content:reply}]);setDraft("");onSent?.();}
  }catch(e){if(mounted.current){setDraft(text);setError(controller.signal.aborted?"Request stopped. Your question is still available; any delivered response may use a credit.":e instanceof Error?e.message:"Unable to respond.");}}
  finally{await credit.refresh();if(ctrl.current===controller){ctrl.current=null;if(mounted.current){setBusy(false);setSent("");setPartial("");}}}
 }
 return <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
 <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3"><div className="flex items-center gap-2"><MessageCircle size={18} className="text-violet-700"/><h2 className="font-semibold">{title}</h2></div>{history.length>0&&<button type="button" disabled={busy||listening} onClick={()=>downloadPracticeNotes("fountainprep-study-notes.txt",title+"\n\n"+history.map(m=>(m.role==="user"?"You: ":assistantLabel+": ")+m.content).join("\n\n"))} className="inline-flex items-center gap-1 text-xs font-semibold text-violet-800"><Download size={15}/>Save notes</button>}</div>
 <div ref={scroll} className="max-h-[52vh] min-h-32 space-y-3 overflow-y-auto p-4" aria-live="polite">
 {!history.length&&!sent&&<><p className="text-sm text-slate-600">Ask your own question, or choose a starting point.</p>{startQuestion&&<button type="button" disabled={!liveEnabled||listening||credit.blocked} onClick={()=>void send(startQuestion)} className="rounded-lg bg-violet-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-40">Start conversation · 1 credit</button>}<div className="grid gap-2 sm:grid-cols-2">{suggestions.map(q=><button key={q} disabled={!liveEnabled} onClick={()=>setDraft(q)} className="rounded-lg border border-slate-200 p-2.5 text-left text-sm font-medium text-slate-800 hover:border-violet-400 disabled:opacity-50">{q}</button>)}</div></>}
 {history.map((m,i)=><div key={i} className={"max-w-full whitespace-pre-wrap break-words rounded-xl px-3 py-2.5 text-sm "+(m.role==="user"?"ml-8 bg-violet-50 text-violet-950":"mr-5 bg-slate-50")}><p className="mb-1 text-xs font-semibold text-slate-600">{m.role==="user"?"You":assistantLabel}</p>{m.role==="user"?m.content:<><TutorReply text={m.content}/>{active&&<DeviceReadAloud text={m.content} context={context} allowBrowserVoice disabled={busy||listening} label="Listen"/>}</>}</div>)}
 {sent&&<><div className="ml-8 rounded-xl bg-violet-50 p-3 text-sm">{sent}</div><div className="mr-5 rounded-xl bg-slate-50 p-3 text-sm">{partial?<TutorReply text={partial}/>:"Preparing your response…"}</div></>}
 </div>
 <form onSubmit={e=>{e.preventDefault();void send();}} className="border-t border-slate-200 p-3 sm:p-4">{liveEnabled&&active&&<CreditGateNotice cost={1}/>}<label className="sr-only" htmlFor="topic-question">Your question</label><textarea id="topic-question" rows={3} value={draft} disabled={busy||!liveEnabled} onChange={e=>setDraft(e.target.value)} maxLength={3800} placeholder="Type or speak your question…" className="w-full resize-y border text-sm"/>
 {voice&&liveEnabled&&<VoiceDictation locale={voicePlan(context)?.locale??"en-GB"} disabled={busy||!active||credit.blocked} onListeningChange={setListening} onTranscript={text=>setDraft(prev=>(prev+" "+text).trim().slice(0,3800))}/>}
 {error&&<p role="alert" className="mt-2 rounded-lg bg-amber-50 p-2 text-xs text-amber-900">{error}</p>}
 <div className="mt-2 flex flex-wrap items-center justify-between gap-2"><button type="button" disabled={!history.length||busy||listening} className="text-xs font-semibold text-violet-800 disabled:opacity-30" onClick={()=>{if(window.confirm("Clear this conversation? Save notes first if needed.")){setHistory([]);setDraft("");setError("");}}}>New conversation</button>{busy?<button type="button" onClick={()=>ctrl.current?.abort()} className="rounded-lg border px-4 py-2 text-sm">Stop</button>:<button type="submit" disabled={!draft.trim()||!liveEnabled||listening||!active||credit.blocked} className="inline-flex items-center gap-2 rounded-lg bg-violet-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-40">Send · 1 credit <ArrowUp size={16}/></button>}</div>
 <p className="mt-2 text-xs text-slate-500">{liveEnabled?"AI responses use the shared credit balance. Do not enter personal or confidential information.":"AI is currently unavailable."}</p></form>
 </section>;
}
