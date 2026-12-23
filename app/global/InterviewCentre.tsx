"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import AnimatedAvatar from "./AnimatedAvatar";
import {useGlobalProgress} from "./ProgressProvider";
import {supabase} from "@/app/lib/supabase";
import {interviewTopic,parseInterviewFeedback} from "./interviewFeedback";
import LearnerUsagePanel from "@/features/ai-tutor/LearnerUsagePanel";
import { roles } from "./questions";
import {interviewPool,roleInterviewBank,competencyInterviewBank} from "./interviewBank";

export default function InterviewCentre({liveEnabled=false}:{liveEnabled?:boolean}){
 const cloud=useGlobalProgress();
 const [avatar,setAvatar]=useState(true);
 const [ai,setAI]=useState(liveEnabled);
 const [reviews,setReviews]=useState<Record<number,string>>({});
 const [reviewing,setReviewing]=useState(false);
 const feedbackRequest=useRef<AbortController|null>(null);
 const [role,setRole]=useState(0);
 const [mode,setMode]=useState("mixed");
 const [length,setLength]=useState(10);
 const [jobFocus,setJobFocus]=useState("");
 const [variation,setVariation]=useState(0);
 const [level,setLevel]=useState("foundation");
 const [autoSpeak,setAutoSpeak]=useState(true);
 const [session,setSession]=useState<string[]>([]);
 const [started,setStarted]=useState(false);
 const [index,setIndex]=useState(0);
 const [answers,setAnswers]=useState<string[]>([]);
 const [checks,setChecks]=useState<Record<string,boolean>>({});
 const [camera,setCamera]=useState(false);
 const [error,setError]=useState("");
 const [speaking,setSpeaking]=useState(false);
 const video=useRef<HTMLVideoElement>(null);
 const stream=useRef<MediaStream|null>(null);
 const active=useRef(false);
 const pending=useRef(false);
 const cameraGeneration=useRef(0);
 useEffect(()=>{
   active.current=true;
   const value=new URLSearchParams(window.location.search).get("role");
   if(value!==null && /^\d+$/.test(value) && Number(value)<roles.length) setRole(Number(value));
   return ()=>{active.current=false;feedbackRequest.current?.abort();stream.current?.getTracks().forEach(t=>t.stop());if("speechSynthesis" in window)window.speechSynthesis.cancel();};
 },[]);
 useEffect(()=>{if(camera && video.current)video.current.srcObject=stream.current;},[camera,started,index]);
 const pool=interviewPool(role,mode,level==="experienced");
 const questions=session;
 const guides=new Map([...roleInterviewBank(role),...competencyInterviewBank]);
 function guidance(q:string){return guides.get(q)??"Explain your approach and evidence, using the role and context. Review any AI feedback; a generated question may not have authored guidance.";}
 function start(){
  const bank=[...pool];
  // Rotate the remaining questions between attempts, preserving the first foundation question.
  const first=bank.shift();const offset=bank.length?variation%bank.length:0;
  const ordered=[...(first?[first]:[]),...bank.slice(offset),...bank.slice(0,offset)];
  const selected=ordered.slice(0,length).map(([q])=>q);
  setVariation(v=>v+Math.max(1,length-1));setSession(selected);setIndex(0);setStarted(true);if(autoSpeak)readQuestion(selected[0]);
 }
 const finished=started&&index>=questions.length;
 const criteria=["I answered the question directly","I explained my approach clearly","I included a specific example or relevant detail","I explained the outcome or how I would measure success"];
 function stopVoice(){if("speechSynthesis" in window)window.speechSynthesis.cancel();setSpeaking(false);}
 function readQuestion(question:string){if(!("speechSynthesis" in window)){setError("Spoken questions are unavailable in this browser. Read the question on screen.");return;} stopVoice();const u=new SpeechSynthesisUtterance(question);u.lang="en-GB";u.rate=0.9;u.onend=()=>setSpeaking(false);u.onerror=()=>setSpeaking(false);setSpeaking(true);window.speechSynthesis.speak(u);}
 function speak(){readQuestion(questions[index]);}
 function stopCamera(){cameraGeneration.current++;stream.current?.getTracks().forEach(t=>t.stop());stream.current=null;setCamera(false);}
 async function toggleCamera(){if(camera){stopCamera();return;}if(pending.current)return;pending.current=true;const generation=cameraGeneration.current;try{const s=await navigator.mediaDevices.getUserMedia({video:true,audio:false});if(!active.current||generation!==cameraGeneration.current){s.getTracks().forEach(t=>t.stop());return;}stream.current=s;setCamera(true);setError("");}catch{if(active.current)setError("Camera unavailable or permission declined. You can continue without it.");}finally{pending.current=false;}}
 function reset(){feedbackRequest.current?.abort();feedbackRequest.current=null;setReviewing(false);setReviews({});stopVoice();stopCamera();setStarted(false);setSession([]);setIndex(0);setAnswers([]);setChecks({});setError("");}
 async function reviewAnswer(){
   if(!liveEnabled||!ai||feedbackRequest.current||reviews[index]||!answers[index]?.trim())return;
   const controller=new AbortController();
   feedbackRequest.current=controller;setReviewing(true);setError("");
   try{
     const token=(await supabase.auth.getSession()).data.session?.access_token;
     if(!token)throw Error("Please sign in again to use AI feedback.");
     controller.signal.throwIfAborted();
     const content=JSON.stringify({question:questions[index],answer:answers[index].trim(),targetRole:jobFocus.trim()||undefined,experience:level});
     if(content.length>1800)throw Error("Please shorten your answer to fit the pilot's text limit.");
     const response=await fetch("/global/api/chat",{method:"POST",cache:"no-store",signal:controller.signal,headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},body:JSON.stringify({context:{kind:"general",subject:"professional-education"},mode:"practise",topic:interviewTopic(role,index===questions.length-1),messages:[{role:"user",content}]})});
     if(response.status===429)throw Error("Your daily AI allowance is used. Continue with guided practice.");
     if(response.status===403)throw Error("Your admin session is no longer authorised. Sign in again.");
     if(!response.ok)throw Error("AI feedback is temporarily unavailable. You can continue with guided practice.");
     const result=await response.json();
     if(result.live!==true||result.status!=="answered"||typeof result.response!=="string")throw Error("Live AI feedback is unavailable.");
     controller.signal.throwIfAborted();
     const parsed=parseInterviewFeedback(result.response);
     if(!active.current||feedbackRequest.current!==controller)return;
     setReviews(previous=>({...previous,[index]:parsed.feedback}));
     if(parsed.question&&index+1<questions.length&&!questions.includes(parsed.question)){
       setSession(previous=>previous.map((question,i)=>i===index+1?parsed.question!:question));
     }
   }catch(err){if(active.current&&!controller.signal.aborted)setError(err instanceof Error?err.message:"AI feedback unavailable.");}
   finally{if(feedbackRequest.current===controller){feedbackRequest.current=null;setReviewing(false);}}
 }
 const score=Object.values(checks).filter(Boolean).length;
 const button="rounded-xl bg-purple-700 px-5 py-3 font-semibold text-white hover:bg-purple-800";
 return <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900"><div className="mx-auto max-w-4xl">
 <Link href="/global" className="text-sm font-semibold text-purple-700">← Fountain Prep Global</Link>
 <h1 className="mt-4 text-3xl font-bold">Job Interview Preparation</h1>{liveEnabled&&<LearnerUsagePanel globalPilot key={Object.keys(reviews).length}/>}<p className="mt-2 text-slate-600">Choose a field and practise a realistic remote job interview with a virtual interviewer.</p>
 {!started?<section className="mt-6 space-y-5 rounded-2xl border bg-white p-6">
 <label className="block font-semibold">Job field<select className="mt-2 block w-full rounded-lg border p-3" value={role} onChange={e=>setRole(Number(e.target.value))}>{roles.map((r,i)=><option key={r[0]} value={i}>{r[0]}</option>)}</select></label>
 <label className="block font-semibold">Interview type<select className="mt-2 block w-full rounded-lg border p-3" value={mode} onChange={e=>setMode(e.target.value)}><option value="mixed">Mixed interview</option><option value="technical">Role-specific interview</option><option value="competency">Competency interview</option></select></label>
 <label className="block font-semibold">Practice focus<select className="mt-2 block w-full rounded-lg border p-3" value={level} onChange={e=>setLevel(e.target.value)}><option value="foundation">Foundation (general questions first)</option><option value="experienced">Experienced (technical questions first)</option></select></label><label className="block font-semibold">Session length<select className="mt-2 block w-full rounded-lg border p-3" value={length} onChange={e=>setLength(Number(e.target.value))}><option value={10}>Focused — up to 10 questions</option><option value={20}>Extended — up to 20 questions</option><option value={40}>Full interview — all available questions</option></select></label><p className="text-sm text-violet-800 font-semibold">{pool.length} original questions in this selection · repeat with a fresh order.</p><label className="block font-semibold">Optional job focus<input className="mt-2 block w-full rounded-lg border p-3" value={jobFocus} maxLength={140} onChange={e=>setJobFocus(e.target.value)} placeholder="e.g. Junior SQL analyst, reporting role, stakeholder management"/></label>{liveEnabled&&<><label className="flex gap-2"><input type="checkbox" checked={ai} onChange={e=>setAI(e.target.checked)}/> Adaptive AI feedback and follow-up questions</label><p className="text-sm text-slate-600">AI reviews your submitted text and can adapt the next question. Each review uses 1 shared trial credit and one request from your daily AYO allowance. Use fictional examples only.</p></>}<label className="flex gap-2"><input type="checkbox" checked={autoSpeak} onChange={e=>setAutoSpeak(e.target.checked)}/> Automatically read questions aloud</label><p className="text-sm text-slate-600">{ai?"The interview starts with a prepared question. Submit a written answer to receive personalised feedback and a follow-up.":"Questions are pre-written. Speak privately or type notes, then compare your answers with model guidance."}</p>
 <label className="flex gap-2"><input type="checkbox" checked={avatar} onChange={e=>setAvatar(e.target.checked)}/> Use animated interviewer (uncheck for founder portrait)</label><button className={button} onClick={start}>Start interview</button></section>:finished?<section className="mt-6 rounded-2xl border bg-white p-6">
 <h2 className="text-2xl font-bold">Interview complete</h2><p className="mt-2">Your self-assessment: {score} of {questions.length*criteria.length} criteria checked. This is not an AI assessment or hiring prediction.</p>
 <div className="mt-5 space-y-4">{questions.map((q,i)=><article key={i} className="rounded-xl border p-4"><h3 className="font-semibold">{i+1}. {q}</h3><p className="mt-2 whitespace-pre-wrap text-sm">{answers[i]||"No typed notes — review your spoken practice."}</p>{reviews[i]?<p className="mt-2 whitespace-pre-wrap rounded-lg bg-violet-50 p-3 text-sm"><strong>AI practice feedback:</strong> {reviews[i]}</p>:<p className="mt-2 text-sm text-slate-600">Model answer guidance: {guidance(q)}</p>}</article>)}</div>
 <button className={button+" mt-5"} onClick={reset}>Practise again</button></section>:<section className="mt-6 space-y-5">
 <div className="grid gap-3 rounded-2xl bg-slate-900 p-4 text-white sm:grid-cols-2">
 <div className="flex min-h-44 flex-col items-center justify-center rounded-xl bg-slate-800">{avatar?<AnimatedAvatar size={120} speaking={speaking} thinking={reviewing}/>:<div className={"relative h-24 w-24 overflow-hidden rounded-full border-4 "+(speaking?"border-green-400":"border-purple-400")}><Image src="/images/ayotunde/ayotunde-fasanmi.png" alt="Fountain Prep interviewer portrait" fill sizes="96px" className="object-cover object-top"/></div>}<p className="mt-3 font-semibold">Virtual interviewer</p><p className="text-xs text-slate-300">{avatar?"Animated illustration · device voice":"Founder portrait · synthetic browser voice"}</p><p className="text-sm text-slate-300" aria-live="polite">{speaking?"Speaking":"Ready"}</p></div>
 <div className="flex min-h-44 flex-col items-center justify-center overflow-hidden rounded-xl bg-slate-800">{camera?<video ref={video} autoPlay muted playsInline className="max-h-56 w-full object-contain"/>:<p className="text-sm">Camera off</p>}<button className="m-2 rounded-lg border border-slate-500 px-3 py-2 text-sm" onClick={toggleCamera}>{camera?"Turn camera off":"Enable camera preview"}</button></div></div>
 {error&&<p role="status" className="text-sm text-red-700">{error}</p>}
 <div className="rounded-2xl border bg-white p-6"><p className="text-sm font-semibold text-purple-700">Question {index+1} of {questions.length}</p><h2 className="mt-2 text-xl font-bold">{questions[index]}</h2><button onClick={speaking?stopVoice:speak} className="mt-3 rounded-lg border px-4 py-2">{speaking?"Stop reading":"Read question aloud"}</button>
 <label className="mt-5 block font-semibold">{ai?"Your answer (type or use your keyboard’s dictation)":"Optional answer notes"}<textarea className="mt-2 block min-h-28 w-full rounded-lg border p-3" maxLength={ai?Math.max(80,1470-questions[index].length-jobFocus.length):4000} disabled={reviewing||!!reviews[index]} value={answers[index]||""} onChange={e=>setAnswers(prev=>{const next=[...prev];next[index]=e.target.value;return next;})} placeholder="Speak your answer privately or write notes here."/></label>
 {liveEnabled&&ai&&<div className="mt-4 space-y-3">
 {reviews[index]?<div role="status" className="rounded-lg bg-violet-50 p-4 whitespace-pre-wrap text-sm"><strong>AYO interview feedback</strong><p className="mt-2">{reviews[index]}</p>{index+1<questions.length&&<p className="mt-2 text-xs">The next question may be adapted to your answer.</p>}</div>:<button type="button" className={button+" disabled:opacity-50"} disabled={reviewing||!answers[index]?.trim()} onClick={()=>void reviewAnswer()}>{reviewing?"Reviewing your answer…":"Get AI feedback"}</button>}
 {reviewing&&<button type="button" className="text-sm font-semibold underline" onClick={()=>feedbackRequest.current?.abort()}>Cancel request</button>}
 </div>}
 <fieldset className="mt-5 space-y-2"><legend className="mb-2 font-semibold">Review your answer</legend>{criteria.map((c,i)=><label key={c} className="flex gap-2 text-sm"><input type="checkbox" checked={!!checks[index+":"+i]} onChange={e=>setChecks(prev=>({...prev,[index+":"+i]:e.target.checked}))}/>{c}</label>)}</fieldset>
 <div className="mt-6 flex flex-wrap gap-3"><button disabled={reviewing} className={button+" disabled:opacity-50"} onClick={()=>{stopVoice();if(index===questions.length-1){stopCamera();cloud?.record({scope:"interview:"+role,item:"self-assessment",correct:score,total:questions.length*criteria.length});}else if(autoSpeak)readQuestion(questions[index+1]);setIndex(i=>i+1);}}>{index===questions.length-1?"Finish interview":"Next question"}</button><button className="rounded-xl border px-4 py-3" onClick={reset}>End session</button></div></div></section>}
 <p className="mt-6 text-xs text-slate-500">Camera preview stays in this page. Guided notes stay local; when you request AI feedback, the question and typed answer are sent to the AI provider. Do not include private or employer information. Browser speech synthesis may use the device or browser provider's speech service. Avoid including confidential information. Refreshing clears your practice.</p>
 </div></main>;
}
