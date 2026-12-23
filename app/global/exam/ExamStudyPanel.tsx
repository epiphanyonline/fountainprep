"use client";
import {useState} from "react";
import {BookOpen,ChevronRight,CheckCircle2} from "lucide-react";
import type {StudyModule} from "@/features/ai-tutor/coursePractice";
import type {ProgressResult} from "../progressContract";
export default function ExamStudyPanel({modules,results=[],onPractise,onAsk}:{modules:readonly StudyModule[];results?:ProgressResult[];onPractise:(id:string)=>void;onAsk?:(text:string)=>void}){
 const [search,setSearch]=useState(""),[selected,setSelected]=useState<string|null>(null);
 const current=modules.find(m=>m.id===selected);
 if(current)return <section className="rounded-2xl border border-violet-100 bg-white p-4 shadow-sm sm:p-5">
  <button onClick={()=>setSelected(null)} className="text-sm font-semibold text-violet-800">← All topics</button>
  <h2 className="mt-3 text-2xl font-bold">{current.title}</h2>
  <p className="mt-3 leading-relaxed text-slate-700">{current.method}</p>
  <div className="mt-4 rounded-xl bg-violet-50 p-4"><div className="flex items-center gap-2 font-semibold text-violet-900"><BookOpen size={18}/>Worked example</div><p className="mt-2 whitespace-pre-line leading-relaxed text-slate-800">{current.example}</p></div>
  <div className="mt-5 grid gap-2 sm:grid-cols-2"><button className="rounded-xl bg-violet-700 p-3 text-sm font-semibold text-white" onClick={()=>onPractise(current.id)}>Practise this topic</button>{onAsk&&<button onClick={()=>onAsk("Teach me "+current.title+".")} className="rounded-xl border border-violet-300 p-3 text-sm font-semibold text-violet-800">Learn with AYO · 1 credit</button>}</div>
 </section>;
 return <section className="rounded-2xl border border-violet-100 bg-white p-4 shadow-sm sm:p-5">
  <h2 className="text-xl font-bold">Study topics</h2><p className="mt-1 text-sm text-slate-600">{modules.length} guided topics. Choose any one to start.</p>
  <label className="sr-only" htmlFor="topic-search">Find a topic</label><input id="topic-search" placeholder="Find a topic…" value={search} onChange={e=>setSearch(e.target.value)} className="mt-4 w-full rounded-xl border border-slate-200 p-3 text-base"/>
  <ul className="mt-3 divide-y divide-slate-100">{modules.filter(m=>m.title.toLowerCase().includes(search.trim().toLowerCase())).map(m=>{
   const saved=results.find(r=>r.item===m.id);
   return <li key={m.id}><button onClick={()=>setSelected(m.id)} className="flex w-full items-center justify-between gap-3 py-3.5 text-left"><div><p className="font-semibold text-slate-900">{m.title}</p><p className="mt-0.5 text-xs text-slate-500">{saved?saved.correct+"/"+saved.total+" on latest topic practice":m.questions.length?m.questions.length+" practice questions":"Strategy and examples"}</p></div>{saved?<CheckCircle2 className="shrink-0 text-emerald-600" size={19}/>:<ChevronRight className="shrink-0 text-violet-700" size={19}/>}</button></li>;
  })}</ul>
  {!modules.some(m=>m.title.toLowerCase().includes(search.trim().toLowerCase()))&&<p className="mt-3 text-sm text-slate-600">No matching topics. Try a different keyword.</p>}
 </section>
}
