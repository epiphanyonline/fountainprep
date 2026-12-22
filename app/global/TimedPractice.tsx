"use client";
import {useEffect,useState} from "react";
import type {TutorQuestion} from "@/features/ai-tutor/pilotEngine";

export default function TimedPractice({questions}:{questions:readonly TutorQuestion[]}){
 const sample=questions.slice(0,15);
 const [deadline,setDeadline]=useState<number|null>(null);
 const [seconds,setSeconds]=useState(0);
 const [answers,setAnswers]=useState<Record<number,string>>({});
 const [finished,setFinished]=useState(false);
 useEffect(()=>{
  if(!deadline||finished)return;
  const update=()=>{const remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));setSeconds(remaining);if(!remaining)setFinished(true);};
  const timer=setInterval(update,250);update();return()=>clearInterval(timer);
 },[deadline,finished]);
 if(!sample.length)return null;
 const score=sample.filter((q,i)=>answers[i]===q.correctId).length;
 return <section className="mt-6 rounded-2xl border bg-white p-5">
  <h2 className="text-xl font-bold">Timed practice challenge</h2>
  <p className="mt-2 text-sm text-slate-600">{sample.length} original starter questions · {sample.length} minutes. This device-only practice is not an official mock or predicted examination grade.</p>
  {!deadline?<button className="mt-4 rounded-lg bg-violet-700 px-4 py-3 font-semibold text-white" onClick={()=>{setAnswers({});setFinished(false);setSeconds(sample.length*60);setDeadline(Date.now()+sample.length*60000);}}>Start timed practice</button>:<>
   {!finished?<p className="sticky top-0 z-10 mt-3 rounded-lg bg-violet-950 p-3 font-semibold text-white" role="timer" aria-label="Time remaining">{Math.floor(seconds/60)}:{String(seconds%60).padStart(2,"0")} remaining · {Object.keys(answers).length}/{sample.length} answered</p>:<p role="status" className="mt-4 rounded-lg bg-violet-50 p-4 font-semibold">Your result: {score}/{sample.length}. Review the explanations below.</p>}
   <div className="mt-4 space-y-5">{sample.map((q,i)=><fieldset key={i} disabled={finished} className="rounded-xl border p-4">
    <legend className="px-1 font-semibold">{i+1}. {q.prompt}</legend>
    {q.options.map(o=><label className="mt-2 flex gap-2 rounded-lg bg-slate-50 p-2 text-sm" key={o.id}><input type="radio" name={"timed-"+i} checked={answers[i]===o.id} onChange={()=>setAnswers(previous=>({...previous,[i]:o.id}))} className="accent-violet-700"/>{o.text}</label>)}
    {finished&&<p className="mt-3 text-sm"><strong>{answers[i]===q.correctId?"Correct":answers[i]?"Incorrect":"Unanswered"} · </strong>{q.explanation}</p>}
   </fieldset>)}</div>
   {!finished?<button className="mt-4 rounded-lg bg-violet-700 px-4 py-3 font-semibold text-white" onClick={()=>setFinished(true)}>Submit practice</button>:<button className="mt-4 rounded-lg border px-4 py-3 font-semibold" onClick={()=>{setDeadline(null);setFinished(false);setAnswers({});}}>Start again</button>}
  </>}
 </section>
}
