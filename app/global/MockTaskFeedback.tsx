"use client";
import {useEffect,useRef,useState} from "react";
import {supabase} from "@/app/lib/supabase";
import {CreditGateNotice,useCreditGate} from "./CreditAccessProvider";
import {validExam,validExamSubject,isIelts} from "./exam/catalogue";
import {parseLearningContext} from "@/features/ai-tutor/learningContext";
export default function MockTaskFeedback({board,subject,skill,prompt,answer}:{board:string;subject:string;skill:string;prompt:string;answer:string}){
 const credit=useCreditGate(2);
 const [feedback,setFeedback]=useState(""),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 const pending=useRef<AbortController|null>(null);
 useEffect(()=>()=>pending.current?.abort(),[]);
 async function request(){
  if(pending.current||!answer.trim()||credit.blocked)return;
  const c=new AbortController();pending.current=c;setBusy(true);setError("");
  try{
   const context=parseLearningContext({kind:"general",subject});if(!context)throw Error("Subject unavailable.");
   const token=(await supabase.auth.getSession()).data.session?.access_token;
   if(!token)throw Error("Sign in again.");
   c.signal.throwIfAborted();
   const topic=board==="ielts-academic"?"IELTS Academic "+skill+" mock task":board==="ielts-general"?"IELTS General Training "+skill+" mock task":board.toUpperCase()+" "+skill+" mock task";
   const selected=validExam(board)&&isIelts(board)?skill:subject;
   const examContext=validExam(board)&&validExamSubject(board,selected)?{board,subject:selected}:undefined;
   const content=JSON.stringify({exam:board,task:prompt,response:answer,request:"Give specific constructive feedback and model reasoning; no official grade. For speaking notes do not judge pronunciation or fluency."});
   if(content.length>4200)throw Error("This answer exceeds the review limit. Try a shorter practice response.");
   const r=await fetch("/global/api/chat",{method:"POST",signal:c.signal,headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify({context,mode:"teach",topic,depth:"deep",...(examContext?{examContext}:{}),messages:[{role:"user",content}]})});
   if(r.status===429)throw Error("AI request unavailable. Check your credit balance notice before retrying.");
   if(!r.ok)throw Error("AI review is unavailable. Your written response remains available.");
   const result=await r.json();if(result.status!=="answered"||typeof result.response!=="string"||!result.live)throw Error("No live review returned.");
   setFeedback(result.response);
  }catch(e){if(!c.signal.aborted)setError(e instanceof Error?e.message:"Review unavailable.");}
  finally{await credit.refresh();if(pending.current===c){pending.current=null;setBusy(false);}}
 }
 return <div className="mt-3">
  {!feedback&&<CreditGateNotice cost={2}/>}
  {feedback?<div className="whitespace-pre-wrap rounded-lg border border-violet-200 bg-violet-50 p-3 text-sm"><strong>Practice feedback</strong><p className="mt-2">{feedback}</p><p className="mt-2 text-xs text-slate-600">Informal AI feedback, not a certified examiner score.</p></div>:<button disabled={busy||!answer.trim()||credit.blocked} className="rounded-lg bg-violet-700 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50" onClick={()=>void request()}>{busy?"Reviewing…":"Get detailed AI feedback · 2 credits"}</button>}
  {busy&&<button className="ml-2 text-sm underline" onClick={()=>pending.current?.abort()}>Cancel</button>}
  {!!error&&<p role="alert" className="mt-2 text-sm text-amber-900">{error}</p>}
 </div>;
}
