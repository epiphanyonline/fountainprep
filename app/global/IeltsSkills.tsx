"use client";
import {useEffect,useRef,useState} from "react";
import DeviceReadAloud from "@/features/ai-tutor/DeviceReadAloud";
import {supabase} from "@/app/lib/supabase";
import {CreditGateNotice,useCreditGate} from "./CreditAccessProvider";

const listeningText="Welcome to the community library. The evening writing workshop begins at six thirty on Tuesday. Please arrive fifteen minutes early to collect your workbook. The session takes place in room four. There is no fee, but you must register by Monday.";
const listeningQuestions=[{q:"Which day is the workshop?",options:["Monday","Tuesday","Thursday"],correct:1},{q:"What time should you arrive to collect your workbook?",options:["6:15 pm","6:30 pm","6:45 pm"],correct:0},{q:"Which room is the session in?",options:["2","4","6"],correct:1}];
export default function IeltsSkills({academic,liveEnabled}:{academic:boolean;liveEnabled:boolean}){
 const credit=useCreditGate(1);
 const [skill,setSkill]=useState<"listening"|"writing"|"speaking">("listening");
 const [choices,setChoices]=useState<Record<number,number>>({});
 const [marked,setMarked]=useState(false);
 const [answer,setAnswer]=useState("");
 const [feedback,setFeedback]=useState("");
 const [busy,setBusy]=useState(false);
 const pending=useRef<AbortController|null>(null);
 useEffect(()=>()=>pending.current?.abort(),[]);
 const prompt=skill==="writing"?(academic?"A fictional town's bus use rose from 20% to 35%, while car use fell from 60% to 45% between 2015 and 2025. Write a short overview comparing the major changes.":"Write a short letter to a community centre asking about its weekend language classes. Explain why you are interested and request details about scheduling and fees."):"Describe a skill you would like to learn. Explain why, how you would learn it, and how it might benefit you.";
 async function review(){
  if(!liveEnabled||busy||!answer.trim()||credit.blocked)return;
  const ctrl=new AbortController();pending.current=ctrl;setBusy(true);setFeedback("");
  try{
   const token=(await supabase.auth.getSession()).data.session?.access_token;
   ctrl.signal.throwIfAborted();
   if(!token)throw Error("Sign in again to use AI tutor.");
   const content=JSON.stringify({task:prompt,response:answer.trim()});
   if(content.length>700)throw Error("Please shorten your response for this mini exercise.");
   const r=await fetch("/global/api/chat",{method:"POST",signal:ctrl.signal,cache:"no-store",headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},body:JSON.stringify({context:{kind:"general",subject:"english"},mode:"teach",topic:"IELTS "+(academic?"Academic":"General Training")+" "+skill+" mini practice",messages:[{role:"user",content}]})});
   if(r.status===429)throw Error("AI request unavailable. Check your credit balance notice before retrying, or continue with the free self-review checklist.");
   if(!r.ok)throw Error("AI feedback is unavailable. Try again later.");
   const result=await r.json();
   if(result.live!==true||typeof result.response!=="string")throw Error("Live AI is unavailable.");
   ctrl.signal.throwIfAborted();setFeedback(result.response);
  }catch(e){if(!ctrl.signal.aborted)setFeedback(e instanceof Error?e.message:"Feedback unavailable.");}
  finally{await credit.refresh();if(pending.current===ctrl){pending.current=null;setBusy(false);}}
 }
 return <section className="mt-6 rounded-2xl border bg-white p-5">
  <h2 className="text-xl font-bold">IELTS skills workshop</h2><p className="mt-2 text-sm text-slate-600">Original introductory exercises. Practise the other three skills alongside Reading below. No official band scores or full timed papers.</p>
  <div className="mt-3 flex flex-wrap gap-2">{(["listening","writing","speaking"] as const).map(s=><button key={s} type="button" disabled={busy} aria-pressed={skill===s} onClick={()=>{setSkill(s);setFeedback("");setAnswer("");}} className={"rounded-lg border px-4 py-2 capitalize "+(s===skill?"bg-violet-700 text-white":"bg-white")}>{s}</button>)}</div>
  {skill==="listening"?<div className="mt-4">
   <p className="font-semibold">Listen to a short announcement, then answer.</p>
   <DeviceReadAloud text={listeningText} context={{kind:"general",subject:"english"}} label="Play announcement (offline voice)"/>
   <details className="mt-2 text-sm"><summary>Read transcript if audio is unavailable</summary><p>{listeningText}</p></details>
   {listeningQuestions.map((q,i)=><fieldset key={q.q} className="mt-4"><legend className="font-semibold">{q.q}</legend>{q.options.map((option,n)=><label className="mt-2 flex gap-2" key={option}><input type="radio" name={"listening-"+i} checked={choices[i]===n} disabled={marked} onChange={()=>setChoices(p=>({...p,[i]:n}))}/>{option}</label>)}{marked&&<p className="mt-2 text-sm">Correct answer: {q.options[q.correct]}</p>}</fieldset>)}
   {marked?<div className="mt-4"><p role="status" className="font-semibold">Score: {listeningQuestions.filter((q,i)=>choices[i]===q.correct).length}/3</p><button className="mt-2 underline" onClick={()=>{setMarked(false);setChoices({});}}>Try again</button></div>:<button className="mt-4 rounded-lg bg-violet-700 px-4 py-2 text-white disabled:opacity-50" disabled={Object.keys(choices).length!==3} onClick={()=>setMarked(true)}>Check answers</button>}
  </div>:<div className="mt-4">
   <h3 className="font-semibold">{skill==="writing"?"Short writing exercise":"Speaking practice"}</h3><p className="mt-2">{prompt}</p>
   {skill==="speaking"&&<p className="mt-2 text-sm">Speak for one minute privately, then dictate or type a brief sample. Text feedback cannot assess pronunciation or fluency.</p>}
   <label className="mt-4 block text-sm font-semibold">Your short response<textarea className="mt-2 block min-h-32 w-full rounded-lg border p-3 font-normal" value={answer} maxLength={Math.max(100,640-prompt.length)} disabled={busy} onChange={e=>{setAnswer(e.target.value);setFeedback("");}}/></label>
   <p className="mt-3 text-sm"><strong>Self-review:</strong> Did you answer the task, organise ideas clearly, use relevant examples and check grammar?</p>
   {liveEnabled&&<><CreditGateNotice cost={1}/><button disabled={busy||!answer.trim()||credit.blocked} className="mt-4 rounded-lg bg-violet-700 px-4 py-2 text-white disabled:opacity-50" onClick={()=>void review()}>{busy?"Reviewing…":"Request AI feedback · 1 credit"}</button></>}
   {feedback&&<div role="status" className="mt-3 whitespace-pre-wrap rounded-lg bg-violet-50 p-4 text-sm">{feedback}</div>}
  </div>}
 </section>
}
