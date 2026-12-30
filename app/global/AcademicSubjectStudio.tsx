"use client";
import {useState} from "react";
import Link from "next/link";
const topics={
 chemistry:["Atomic structure and periodicity","Chemical bonding and molecular shapes","Stoichiometry and chemical equations","Acids, bases and pH","Rates and chemical equilibrium","Organic functional groups","Electrochemistry","Analytical chemistry and data interpretation"],
 biology:["Cells, organelles and microscopy","Biological molecules and enzymes","Genetics and inheritance","Photosynthesis and respiration","Human physiology and homeostasis","Evolution and biodiversity","Ecology and ecosystems","Experimental design and data interpretation"],
 computing:["Algorithms and pseudocode","Variables, data types and control flow","Functions and decomposition","Data structures and searching","Databases and SQL","Networks and internet fundamentals","Cybersecurity and digital citizenship","Software testing and debugging"],
 economics:["Scarcity and opportunity cost","Demand, supply and equilibrium","Elasticity","Market failure and externalities","Inflation, employment and growth","Fiscal and monetary policy","Trade and exchange rates","Data analysis and economic arguments"],
 accounting:["Accounting equation and transactions","Double-entry bookkeeping","Trial balance and errors","Accruals and prepayments","Depreciation and non-current assets","Income statement and financial position","Cash flow and ratio interpretation","Budgeting and variance analysis"],
} as const;
export const extraAcademicTopics=topics;
export default function AcademicSubjectStudio({liveEnabled}:{liveEnabled:boolean}){
 const [subject,setSubject]=useState<keyof typeof topics>("chemistry");
 const [stage,setStage]=useState("secondary");
 return <section className="mt-6 rounded-2xl border border-violet-200 bg-white p-5">
  <h2 className="text-xl font-bold">Explore more subjects with the AI tutor</h2>
  <p className="mt-2 text-sm text-slate-600">Choose a topic for an interactive explanation, worked example and personalised practice. These are AI-guided topic pathways, not accredited courses or a complete syllabus.</p>
  <div className="mt-3 grid gap-3 sm:grid-cols-2">
   <label className="text-sm font-semibold">Subject<select value={subject} onChange={e=>setSubject(e.target.value as keyof typeof topics)} className="mt-1 block w-full rounded-md border p-2">{Object.keys(topics).map(s=><option value={s} key={s}>{s[0].toUpperCase()+s.slice(1)}</option>)}</select></label>
   <label className="text-sm font-semibold">Level<select value={stage} onChange={e=>setStage(e.target.value)} className="mt-1 block w-full rounded-md border p-2"><option value="secondary">Secondary school</option><option value="university">University preparation</option></select></label>
  </div>
  <ul className="mt-3 space-y-2">{topics[subject].map(topic=><li key={topic}>{liveEnabled?<Link className="block rounded-lg border border-violet-100 p-3 font-medium text-violet-900 hover:bg-violet-50" href={"/global?learn=general&subject="+subject+"&stage="+stage+"&topic="+encodeURIComponent(topic)}>{topic} →</Link>:<span className="block rounded-lg bg-slate-50 p-3">{topic}</span>}</li>)}</ul>
  {liveEnabled&&<Link href={"/global?learn=general&subject=other&stage="+stage} className="mt-4 inline-block font-semibold text-violet-700 underline">Ask about another subject</Link>}
 </section>
}
