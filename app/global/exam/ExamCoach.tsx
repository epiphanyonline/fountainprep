"use client";
import {useEffect,useRef,useState} from "react";
import VoiceDictation from "../VoiceDictation";
import DeviceReadAloud from "@/features/ai-tutor/DeviceReadAloud";
import TutorReply from "@/features/ai-tutor/TutorReply";
import {ArrowUp,BookOpen,MessageCircle,RefreshCw,Square} from "lucide-react";
import {supabase} from "@/app/lib/supabase";
import {GLOBAL_CHAT_LIMITS,type TutorChatMessage} from "@/features/ai-tutor/conversationBoundary";
import {contextKey,type LearningMode,type LearningContext} from "@/features/ai-tutor/learningContext";
import {readUnifiedReply,UNIFIED_STREAM_TYPE} from "@/features/ai-tutor/unifiedReplyStream";
import {examName,isIelts,subjectName,type ExamId,type ExamSubject} from "./catalogue";
import {useGlobalProgress} from "../ProgressProvider";
type Props={exam:ExamId;subject:ExamSubject;topics:readonly string[];initialQuestion?:string;liveEnabled:boolean;onExit:()=>void};
type Turn=TutorChatMessage&{id:string};
function makeMessages(history:Turn[],message:Turn){
 let messages=[...history.slice(-16),message].map(({role,content})=>({role,content}));
 while(messages.length>1&&(messages.reduce((n,x)=>n+x.content.length,0)>GLOBAL_CHAT_LIMITS.totalChars||new TextEncoder().encode(JSON.stringify(messages)).length>GLOBAL_CHAT_LIMITS.requestBytes-1500))messages=messages.slice(2);
 return messages;
}
export default function ExamCoach({exam,subject,topics,initialQuestion="",liveEnabled,onExit}:Props){
 const [history,setHistory]=useState<Turn[]>([]),[draft,setDraft]=useState(initialQuestion),[busy,setBusy]=useState(false),[partial,setPartial]=useState(""),[error,setError]=useState(""),[credits,setCredits]=useState<number|null>(null),[requests,setRequests]=useState<number|null>(null),[selectedTopic,setSelectedTopic]=useState(topics[0]??"");
 const [listening,setListening]=useState(false);
 const [depth,setDepth]=useState<"standard"|"deep">("standard");
 const scrollRef=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(scrollRef.current)scrollRef.current.scrollTop=scrollRef.current.scrollHeight;},[history,partial,busy]);
 const modeRef=useRef<LearningMode>("teach");
 const ctrl=useRef<AbortController|null>(null),mounted=useRef(true);
 const cloud=useGlobalProgress();
 const context:LearningContext={kind:"general",subject:isIelts(exam)?"english":subject as Exclude<ExamSubject,"reading"|"listening"|"writing"|"speaking">};
 async function refresh(){
  try{const token=(await supabase.auth.getSession()).data.session?.access_token;if(!token)return;const r=await fetch("/global/api/usage",{cache:"no-store",headers:{Authorization:"Bearer "+token}});if(!r.ok)return;const data=await r.json();if(mounted.current&&Number.isInteger(data.trialCredits?.remaining)&&Number.isInteger(data.remaining)){setCredits(data.trialCredits.remaining);setRequests(data.remaining);}}
  catch{/* A missing balance is not a payment success. Server enforces allowances. */}
 }
 useEffect(()=>{mounted.current=true;if(liveEnabled)void refresh();return()=>{mounted.current=false;ctrl.current?.abort();};},[liveEnabled]);
 async function send(text:string,mode:LearningMode=modeRef.current){
  const value=text.trim();if(!value||value.length>GLOBAL_CHAT_LIMITS.learnerChars||ctrl.current||listening||!liveEnabled)return;
  modeRef.current=mode;
  const message:Turn={id:crypto.randomUUID(),role:"user",content:value};
  const c=new AbortController();ctrl.current=c;setBusy(true);setError("");setPartial("");setDraft("");setHistory(h=>[...h,message]);
  let streamed="";
  try{
   const token=(await supabase.auth.getSession()).data.session?.access_token;
   if(!token)throw Error("Sign in again to continue with the AI tutor.");
   c.signal.throwIfAborted();
   const response=await fetch("/global/api/chat",{method:"POST",signal:c.signal,headers:{Authorization:"Bearer "+token,"Content-Type":"application/json",Accept:UNIFIED_STREAM_TYPE},body:JSON.stringify({context,mode,depth,examContext:{board:exam,subject},messages:makeMessages(history,message)})});
   if(response.status===429)throw Error("You have reached your credit or daily request limit. You can still study and practise for free.");
   if(!response.ok)throw Error("The AI tutor could not respond. Please try again.");
   const answer=await readUnifiedReply(response,{context:contextKey(context),mode},s=>{streamed=s;if(mounted.current)setPartial(s);},GLOBAL_CHAT_LIMITS.responseChars);
   if(mounted.current){setHistory(h=>[...h,{id:crypto.randomUUID(),role:"assistant",content:answer}]);cloud?.record({scope:"ayo:exam:"+exam+":"+subject,item:"conversation-completed",correct:1,total:1});}
  }catch(e){
   if(!mounted.current)return;
   if(streamed.trim()){
    setHistory(h=>[...h,{id:crypto.randomUUID(),role:"assistant",content:streamed.trim()+"\n\n[Response interrupted]"}]);setError("The reply was interrupted. Refresh your balance before retrying.");
   }else{
    setHistory(h=>h.filter(v=>v.id!==message.id));setDraft(value);setError(c.signal.aborted?"Stopped.":e instanceof Error&&e.message.startsWith("You have reached")?e.message:e instanceof Error&&e.message==="quota_unavailable"?"Your credit balance or fair-use limit has been reached.":e instanceof Error&&e.message==="model_unavailable"?"The AI tutor could not respond right now.":"The AI tutor could not complete the request. You can retry.");
   }
  }finally{if(ctrl.current===c){ctrl.current=null;if(mounted.current){setBusy(false);setPartial("");void refresh();}}}
 }
 const cost=depth==="deep"?2:1;
 const canSend=liveEnabled&&!busy&&!listening&&(credits===null||credits>=cost)&&(requests===null||requests>0);
 return <section className="overflow-hidden rounded-2xl border border-violet-200 bg-white shadow-sm">
  <div className="border-b border-violet-100 bg-violet-50 p-4 sm:p-5">
   <div className="flex items-center justify-between gap-3"><div className="flex items-center gap-3"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-violet-700 font-bold text-white">AI</span><div><h2 className="text-lg font-bold">AI exam tutor</h2><p className="text-xs font-medium text-violet-800">{examName(exam)} · {subjectName(subject,exam)}</p></div></div><button onClick={onExit} className="rounded-lg px-2 py-2 text-sm font-semibold text-violet-800">Back</button></div>
   <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700"><span>{credits===null?"Credit balance loading — server limits apply":credits+" credits available"}</span><button onClick={()=>void refresh()} aria-label="Refresh AI credit balance" className="flex items-center gap-1 font-medium text-violet-800"><RefreshCw size={13}/> Refresh</button></div>
  </div>
  <div ref={scrollRef} className="max-h-[58vh] min-h-40 overflow-y-auto p-4 sm:p-5" aria-label="Exam tutor conversation" aria-live="polite">
   {!history.length&&<div className="space-y-3"><p className="text-sm leading-relaxed text-slate-700">Welcome! I can help you prepare. What would you like to practise in {subjectName(subject,exam)}?</p>
    {topics.length>0&&<label className="block text-xs font-semibold">Topic<select className="mt-1 block w-full rounded-lg border border-slate-200 bg-white p-2.5 text-sm font-normal" value={selectedTopic} onChange={e=>setSelectedTopic(e.target.value)}>{topics.map(t=><option key={t}>{t}</option>)}</select></label>}
    <div className="grid gap-2 sm:grid-cols-2">
     <button disabled={!canSend} onClick={()=>void send("Teach me "+(selectedTopic||subjectName(subject,exam))+".")} className="flex items-center gap-2 rounded-xl border border-violet-200 p-3 text-left text-sm font-semibold text-violet-900 disabled:opacity-50"><BookOpen size={18}/> Teach this topic</button>
     <button disabled={!canSend} onClick={()=>void send("Quiz me on "+(selectedTopic||subjectName(subject,exam))+" one question at a time.","practise")} className="flex items-center gap-2 rounded-xl border border-violet-200 p-3 text-left text-sm font-semibold text-violet-900 disabled:opacity-50"><MessageCircle size={18}/> Quiz me</button>
     <button disabled={!canSend} onClick={()=>void send("Create a revision plan for "+subjectName(subject,exam)+" with a four-week schedule and priorities.")} className="rounded-xl border border-violet-200 p-3 text-left text-sm font-semibold text-violet-900 disabled:opacity-50">Make a study plan</button>
     <button disabled={!canSend} onClick={()=>void send("Show me a worked exam-style example on "+(selectedTopic||subjectName(subject,exam))+".")} className="rounded-xl border border-violet-200 p-3 text-left text-sm font-semibold text-violet-900 disabled:opacity-50">Show a worked example</button>
    </div></div>}
   {history.map(t=><div key={t.id} className={"mb-3 "+(t.role==="user"?"ml-auto max-w-[90%]":"mr-auto max-w-full")}><div className={"whitespace-pre-wrap break-words rounded-2xl p-3 text-sm leading-relaxed "+(t.role==="user"?"bg-violet-700 text-white":"bg-slate-50 text-slate-900")}>{t.role==="assistant"?<><TutorReply text={t.content}/><DeviceReadAloud text={t.content} context={context} allowBrowserVoice disabled={listening||busy} label="Listen"/></>:t.content}</div></div>)}
   {busy&&<div className="mb-3 mr-auto whitespace-pre-wrap rounded-2xl bg-slate-50 p-3 text-sm leading-relaxed">{partial?<TutorReply text={partial}/>:"Preparing a reply…"}</div>}
  </div>
  <div className="border-t border-slate-100 bg-white p-3 sm:p-4">
   {!liveEnabled&&<p className="mb-2 text-sm text-amber-900">Live AI is unavailable. Your independent study and exam practice still work.</p>}
   {error&&<p role="alert" className="mb-2 rounded-lg bg-amber-50 p-2 text-sm text-amber-900">{error}</p>}
   <form onSubmit={e=>{e.preventDefault();void send(draft);}}>
    <label className="sr-only" htmlFor="exam-question">Your exam question</label><textarea id="exam-question" value={draft} onChange={e=>setDraft(e.target.value)} disabled={busy||!liveEnabled} maxLength={GLOBAL_CHAT_LIMITS.learnerChars} placeholder="Type or speak your exam question…" rows={3} className="block w-full resize-y rounded-xl border border-slate-200 p-3 text-base focus:border-violet-500 focus:outline-none"/>
    {liveEnabled&&<VoiceDictation disabled={busy} onListeningChange={setListening} onTranscript={text=>setDraft(prev=>(prev+" "+text).trim().slice(0,GLOBAL_CHAT_LIMITS.learnerChars))}/>}
    <div className="mt-2 flex flex-wrap items-center justify-between gap-2"><label className="flex items-center gap-2 text-xs font-medium text-slate-700"><input type="checkbox" checked={depth==="deep"} onChange={e=>setDepth(e.target.checked?"deep":"standard")} disabled={busy}/> Detailed answer · 2 credits</label>
    {busy?<button type="button" onClick={()=>ctrl.current?.abort()} className="flex items-center gap-2 rounded-xl border px-3 py-2 text-sm"> <Square size={14}/>Stop</button>:<button disabled={!canSend||!draft.trim()} className="flex items-center gap-2 rounded-xl bg-violet-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40">Send · {cost} {cost===1?"credit":"credits"}<ArrowUp size={18}/></button>}</div>
   </form>
   {history.length>0&&!busy&&<button type="button" onClick={()=>{if(window.confirm("Start a new conversation? The current conversation will be cleared from this screen.")){setHistory([]);setError("");setDraft("");modeRef.current="teach";}}} className="mt-2 text-xs font-semibold text-violet-800 underline">New conversation</button>}
   <p className="mt-2 text-xs text-slate-500">AI may be wrong. Practice guidance is not an official exam score. Do not share personal information.</p>
  </div>
 </section>
}
