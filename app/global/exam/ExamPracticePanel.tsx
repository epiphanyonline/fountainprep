"use client";
import {useState} from "react";
import {CheckCircle2,XCircle,ChevronRight} from "lucide-react";
import type {MockQuestion} from "../mockBank";
import type {StudyModule} from "@/features/ai-tutor/coursePractice";
import {answered,correctAnswer,displayAnswer,displayedCorrect,questionScore} from "./scoring";
type Passage={title:string;text:string};
type Props={modules:readonly StudyModule[];bank:MockQuestion[];initialTopic?:string;onActiveChange:(v:boolean)=>void;onComplete:(topic:string,correct:number,total:number)=>void;onAsk?:(q:MockQuestion)=>void;passages?:readonly Passage[];renderPassage?:(passage:Passage,n:number)=>React.ReactNode};
export default function ExamPracticePanel({modules,bank,initialTopic,onActiveChange,onComplete,onAsk,passages,renderPassage}:Props){
 const [topic,setTopic]=useState(initialTopic&&modules.some(m=>m.id===initialTopic&&m.questions.length)?initialTopic:"all"),[length,setLength]=useState(10),[questions,setQuestions]=useState<MockQuestion[]|null>(null),[answers,setAnswers]=useState<Record<string,string>>({}),[index,setIndex]=useState(0),[entry,setEntry]=useState(""),[done,setDone]=useState(false),[review,setReview]=useState(false);
 const sections=[...new Set(bank.map(q=>q.section))];
 const pool=topic==="all"?bank:passages?bank.filter(q=>q.section===topic):modules.find(m=>m.id===topic)?.questions.map(q=>({...q,section:bank[0]?.section??"practice"}))??[];
 function start(){
  if(!pool.length)return;
  const count=Math.min(pool.length,length);const offset=passages?0:Math.floor(Math.random()*pool.length);
  const selected=[...pool.slice(offset),...pool.slice(0,offset)].slice(0,count);
  setQuestions(selected);setAnswers({});setIndex(0);setEntry("");setDone(false);setReview(false);onActiveChange(true);
 }
 function next(){
  if(!questions)return;
  if(index===questions.length-1){setDone(true);onActiveChange(false);onComplete(topic,questionScore(questions,answers),questions.length);}else{setEntry("");setIndex(i=>i+1);}
 }
 if(!questions)return <section className="rounded-2xl border border-violet-100 bg-white p-4 shadow-sm sm:p-5"><h2 className="text-xl font-bold">Practice questions</h2><p className="mt-1 text-sm text-slate-600">Get instant explanations. Save AI credits for personalised help.</p>
  <label className="mt-4 block text-sm font-semibold">Topic<select className="mt-1 block w-full rounded-xl border border-slate-200 bg-white p-3" value={topic} onChange={e=>setTopic(e.target.value)}><option value="all">Mixed questions</option>{passages?sections.map((s,i)=><option key={s} value={s}>{passages[i]?.title??s}</option>):modules.filter(m=>m.questions.length).map(m=><option key={m.id} value={m.id}>{m.title}</option>)}</select></label>
  <label className="mt-3 block text-sm font-semibold">Number of questions<select value={length} onChange={e=>setLength(+e.target.value)} className="mt-1 block w-full rounded-xl border border-slate-200 bg-white p-3">{[5,10,20,40].map(n=><option key={n} value={n}>{n} questions</option>)}</select></label>
  <p className="mt-2 text-xs text-slate-600">{pool.length} available · Untimed, independent practice.</p>
  <button disabled={!pool.length} onClick={start} className="mt-4 w-full rounded-xl bg-violet-700 px-4 py-3 font-semibold text-white disabled:opacity-50">Start {Math.min(length,pool.length)} questions</button>
 </section>;
 if(done){const score=questionScore(questions,answers);return <section className="rounded-2xl border border-violet-100 bg-white p-4 shadow-sm sm:p-5">
  <h2 className="text-xl font-bold">Practice complete</h2><p className="mt-3 text-4xl font-bold text-violet-800">{score}/{questions.length}</p><p className="mt-1 text-sm text-slate-600">{Math.round(100*score/questions.length)}% correct · {questions.length-score} to revisit</p>
  <button className="mt-4 block w-full rounded-xl bg-violet-700 p-3 text-sm font-semibold text-white" onClick={()=>{setQuestions(null);setDone(false);}}>Try another practice set</button>
  <button onClick={()=>setReview(v=>!v)} className="mt-2 w-full rounded-xl border border-violet-200 p-3 text-sm font-semibold text-violet-800">{review?"Hide review":"Review mistakes and explanations"}</button>
  {review&&<div className="mt-4 space-y-3">{questions.filter(q=>!correctAnswer(q,answers[q.id])).map(q=><article key={q.id} className="rounded-xl bg-slate-50 p-3 text-sm"><p className="whitespace-pre-wrap font-semibold">{q.prompt}</p><p className="mt-2">Your answer: {displayAnswer(q,answers[q.id])}</p><p>Correct: {displayedCorrect(q)}</p><p className="mt-1">{q.explanation}</p>{onAsk&&<button onClick={()=>onAsk(q)} className="mt-2 font-semibold text-violet-800 underline">Ask a question</button>}</article>)}</div>}
 </section>;}
 const q=questions[index],submitted=answered(answers[q.id]),correct=correctAnswer(q,answers[q.id]),sectionNo=[...new Set(bank.map(x=>x.section))].indexOf(q.section),passage=passages?.[sectionNo];
 return <section className="rounded-2xl border border-violet-100 bg-white p-4 shadow-sm sm:p-5">
  <div className="flex justify-between gap-3 text-xs font-semibold text-slate-600"><span>Question {index+1} of {questions.length}</span><span>{questionScore(questions,answers)} correct</span></div><progress className="mt-2 w-full accent-violet-700" value={index+(submitted?1:0)} max={questions.length} aria-label="Practice progress"/>
  {passage&&<div className="mt-4 max-h-72 overflow-y-auto rounded-xl bg-violet-50 p-3 text-sm leading-relaxed"><h3 className="font-semibold">{passage.title}</h3>{renderPassage?renderPassage(passage,sectionNo):<p className="mt-2 whitespace-pre-wrap">{passage.text}</p>}</div>}
  <fieldset className="mt-4"><legend className="whitespace-pre-wrap font-semibold leading-relaxed">{q.prompt}</legend>
   {q.entryAnswers?<div className="mt-3"><input disabled={submitted} maxLength={80} className="w-full rounded-xl border p-3" aria-label="Type your answer" value={entry} onChange={e=>setEntry(e.target.value)}/>{!submitted&&<button disabled={!entry.trim()} className="mt-2 rounded-lg bg-violet-700 px-4 py-2 text-white disabled:opacity-50" onClick={()=>setAnswers(a=>({...a,[q.id]:entry.trim()}))}>Check answer</button>}</div>:<div className="mt-3 space-y-2">{q.options.map(o=><button key={o.id} disabled={submitted} onClick={()=>setAnswers(a=>({...a,[q.id]:o.id}))} className={"flex w-full items-center justify-between gap-2 rounded-xl border p-3 text-left text-sm "+(submitted&&o.id===q.correctId?"border-emerald-500 bg-emerald-50":submitted&&answers[q.id]===o.id?"border-red-400 bg-red-50":"border-slate-200 bg-white")}>{o.text}{submitted&&o.id===q.correctId?<CheckCircle2 size={17} className="shrink-0 text-emerald-700"/>:submitted&&answers[q.id]===o.id?<XCircle size={17} className="shrink-0 text-red-700"/>:null}</button>)}</div>}
  </fieldset>
  {submitted&&<div className="mt-4 rounded-xl bg-violet-50 p-3 text-sm"><p className={"font-bold "+(correct?"text-emerald-800":"text-slate-900")}>{correct?"Correct":"Correct answer: "+displayedCorrect(q)}</p><p className="mt-1 text-slate-700">{q.explanation}</p>{onAsk&&<button onClick={()=>onAsk(q)} className="mt-2 font-semibold text-violet-800 underline">Explain this question</button>}<button onClick={next} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-700 p-3 font-semibold text-white">{index===questions.length-1?"See results":"Next question"}<ChevronRight size={16}/></button></div>}
  <button className="mt-4 text-xs font-semibold text-slate-600 underline" onClick={()=>{if(window.confirm("Leave this practice attempt? Your current answers will be lost.")){setQuestions(null);onActiveChange(false);}}}>Exit practice</button>
 </section>;
}
