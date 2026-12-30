"use client";
import {useState} from "react";
import {ieltsWritingTasks,ieltsSpeakingTasks,IELTS_FORMS,type IeltsVariant} from "./ieltsTasks";
import type {ExamId} from "./catalogue";
import DeviceReadAloud from "@/features/ai-tutor/DeviceReadAloud";
import MockTaskFeedback from "../MockTaskFeedback";
import SpeakingRecorder from "./SpeakingRecorder";
export default function IeltsWrittenPractice({board,skill,liveEnabled,onActiveChange}:{board:ExamId;skill:"writing"|"speaking";liveEnabled:boolean;onActiveChange:(active:boolean)=>void}){
 const variant:IeltsVariant=board==="ielts-academic"?"academic":"general";
 const [form,setForm]=useState(0),[index,setIndex]=useState(0),[answer,setAnswer]=useState(""),[submitted,setSubmitted]=useState(false);
 const speaking=skill==="speaking",tasks=speaking?ieltsSpeakingTasks(form):ieltsWritingTasks(variant,form),task=tasks[index];
 const change=(f:number,i:number)=>{if(answer.trim()&&!submitted&&!window.confirm("Discard your current answer?"))return;setForm(f);setIndex(i);setAnswer("");setSubmitted(false);onActiveChange(false);};
 return <section className="rounded-2xl border border-violet-100 bg-white p-4 shadow-sm sm:p-5"><h2 className="text-xl font-bold">{speaking?"Speaking rehearsal":"Writing practice"}</h2><p className="mt-1 text-sm text-slate-600">Choose a task, attempt it, then compare with the guidance.{speaking?" Your recording is for self-review; The AI tutor can review written notes only.":""}</p>
 <div className="mt-4 grid grid-cols-2 gap-3"><label className="text-sm font-semibold">Practice set<select value={form} onChange={e=>change(+e.target.value,0)} className="mt-1 w-full rounded-xl border p-3">{Array.from({length:IELTS_FORMS},(_,i)=><option key={i} value={i}>Set {i+1}</option>)}</select></label><label className="text-sm font-semibold">{speaking?"Part":"Task"}<select value={index} onChange={e=>change(form,+e.target.value)} className="mt-1 w-full rounded-xl border p-3">{tasks.map((_,i)=><option key={i} value={i}>{speaking?"Part":"Task"} {i+1}</option>)}</select></label></div>
 <p className="mt-4 whitespace-pre-line rounded-xl bg-violet-50 p-4 font-medium">{task.prompt}</p>
 {speaking&&<><DeviceReadAloud text={task.prompt} context={{kind:"general",subject:"english"}} label="Listen to question"/><SpeakingRecorder key={form+":"+index}/></>}
 <textarea aria-label={speaking?"Speaking notes":"Writing response"} placeholder={speaking?"Optional notes or transcript for feedback…":"Write your answer here…"} value={answer} disabled={submitted} onChange={e=>{setAnswer(e.target.value);onActiveChange(!!e.target.value.trim());}} maxLength={3200} className="mt-4 min-h-44 w-full rounded-xl border p-3 text-base"/>
 <p className="text-xs text-slate-500">{answer.trim().split(/\s+/).filter(Boolean).length} words{!speaking?" · minimum "+(index===0?150:250):""}</p>
 {!submitted?<button disabled={!speaking&&!answer.trim()} onClick={()=>{setSubmitted(true);onActiveChange(false);}} className="mt-3 w-full rounded-xl bg-violet-700 p-3 font-semibold text-white disabled:opacity-50">Review my {speaking?"rehearsal":"answer"}</button>:<div className="mt-3 rounded-xl bg-violet-50 p-4 text-sm"><strong>Review guidance</strong><p className="mt-2">{task.guidance}</p>{liveEnabled&&answer.trim()&&<MockTaskFeedback key={form+":"+index} board={board} subject="english" skill={skill} prompt={task.prompt} answer={answer}/>}<button className="mt-3 font-semibold text-violet-800 underline" onClick={()=>{setSubmitted(false);onActiveChange(!!answer.trim());}}>Edit and practise again</button></div>}
 </section>;
}
