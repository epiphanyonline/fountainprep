"use client";

import ExamMockCentre from "./ExamMockCentre";
import {expandedAcademic} from "./curriculum";
import IeltsSkills from "./IeltsSkills";
import {useState} from "react";
import Link from "next/link";
import StudyCourse from "@/features/ai-tutor/StudyCourse";
import {examModules} from "@/features/ai-tutor/coursePractice";
import {subjectBank} from "./mockBank";
import type {StudyModule} from "@/features/ai-tutor/coursePractice";

const boards = [
  {id:"jamb",label:"JAMB UTME",description:"University admission preparation · Nigeria"},
  {id:"waec",label:"WAEC WASSCE",description:"Secondary school examination preparation · West Africa"},
  {id:"neco",label:"NECO SSCE",description:"Secondary school examination preparation · Nigeria"},
  {id:"ielts-academic",label:"IELTS Academic",description:"English for academic and professional goals"},
  {id:"ielts-general",label:"IELTS General Training",description:"English for everyday, migration and workplace contexts"},
] as const;
type Board=typeof boards[number]["id"];
type Subject="mathematics"|"english"|"physics"|"chemistry"|"reading";
function chemistryModules():StudyModule[]{
 const bank=subjectBank("chemistry");
 const groups=[
  ["atomic","Atomic structure and chemical bonding","Compare protons, neutrons and electrons; use electron arrangement to explain ionic and covalent bonding.","Sodium transfers one electron to chlorine; the resulting Na⁺ and Cl⁻ ions attract.",0,4],
  ["reactions","Acids, redox and rates","Identify acid/base reactions and electron transfer. Explain changes in rate using collision theory.","A catalyst lowers activation energy; it does not change equilibrium at fixed temperature.",4,10],
  ["organic","Organic chemistry and separation","Classify functional groups and select methods using solubility and boiling point.","Ethanol contains −OH; distillation separates liquids by their boiling points.",10,16],
  ["equilibrium","Equilibrium, periodicity and energy","Apply dynamic equilibrium and classify changes in state and energy.","At equilibrium the forward and reverse reaction rates are equal, even when concentrations differ.",16,24],
  ["quantitative","Quantitative and applied chemistry","Use balanced equations, molar mass and concentration to calculate amounts; check units.","18 g of water (molar mass 18 g/mol) is 1 mol; 0.5 mol in 0.25 L is 2 mol/L.",24,bank.length],
 ] as const;
 return groups.map(([id,title,method,example,start,end])=>({id:"chem-"+id,title,method,example,questions:bank.filter(q=>{const match=q.id.match(/^chemistry-knowledge(\d+)$/);return start===24?!match:!!match&&Number(match[1])>=start&&Number(match[1])<end;})})).filter(m=>m.questions.length);
}
export default function ExamPreparationCentre({liveEnabled=false}:{liveEnabled?:boolean}){
  const [board,setBoard]=useState<Board>("jamb");
  const [subject,setSubject]=useState<Subject>("mathematics");
  const isIelts=board.startsWith("ielts");
  const selected=boards.find(item=>item.id===board)!;
  const track=board==="jamb"&&subject==="mathematics"?"jamb-maths":board==="jamb"&&subject==="english"?"jamb-english":isIelts?"ielts-reading":null;
  const modules=subject==="chemistry"?chemistryModules():isIelts?examModules("ielts-reading"):[...(track?examModules(track):[]),...expandedAcademic("secondary",subject==="reading"?"english":subject)];
  return <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900"><div className="mx-auto max-w-4xl">
    <Link href="/global?learn=academic" className="text-sm font-semibold text-violet-700">← Academic education</Link>
    <h1 className="mt-4 text-3xl font-bold">Exam Preparation Centre</h1>
    <p className="mt-2 text-slate-600">Choose your target examination and build understanding through original practice.</p>
    <fieldset className="mt-6 grid gap-3 sm:grid-cols-2"><legend className="mb-3 text-lg font-bold">Choose your examination</legend>{boards.map(item=><label key={item.id} className={"flex cursor-pointer gap-3 rounded-2xl border bg-white p-4 "+(board===item.id?"border-violet-600 ring-1 ring-violet-600":"border-slate-200")}>
      <input type="radio" name="exam-board" checked={board===item.id} onChange={()=>{setBoard(item.id);setSubject(item.id.startsWith("ielts")?"reading":"mathematics")}} className="accent-violet-700"/><div><span className="font-bold">{item.label}</span><p className="mt-1 text-sm text-slate-600">{item.description}</p></div>
    </label>)}</fieldset>
    <section className="mt-6 rounded-2xl border bg-white p-5">
      <h2 className="text-xl font-bold">{selected.label}</h2>
      {!isIelts ? <label className="mt-4 block text-sm font-semibold">Subject<select className="mt-2 block w-full rounded-lg border p-3" value={subject} onChange={e=>setSubject(e.target.value as Subject)}><option value="mathematics">Mathematics</option><option value="english">English</option><option value="physics">Physics</option><option value="chemistry">Chemistry</option></select></label>:
        <div className="mt-3 grid gap-2 sm:grid-cols-2">{["Reading · 40 questions","Listening · 40 questions","Writing · two tasks","Speaking · three parts"].map(skill=><p key={skill} className="rounded-lg bg-slate-50 p-3 text-sm">{skill}</p>)}</div>}
      <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-950">{track?"Original guided lessons; not a syllabus-certified examination course.":"Shared subject foundations, not yet mapped to this examination’s reviewed syllabus."} Full-length original practice is available below. Board-specific certified grading and independently reviewed question banks are not yet enabled.</p>
      {!isIelts&&liveEnabled&&<Link href={"/global?learn=general&subject="+subject+"&board="+board} className="mt-4 mr-3 inline-block rounded-lg bg-violet-700 px-4 py-2 font-semibold text-white">Study with AYO</Link>}
      {isIelts&&liveEnabled&&<Link href={"/global?learn=general&subject=english&board="+board} className="mt-4 mr-3 inline-block rounded-lg bg-violet-700 px-4 py-2 font-semibold text-white">Practise IELTS with AYO</Link>}{track&&<Link href={"/global?learn=exam-tutor&track="+track} className="mt-4 inline-block rounded-lg border border-violet-300 px-4 py-2 font-semibold text-violet-800">Open guided study workspace</Link>}
    </section>
    {isIelts&&<IeltsSkills key={board} academic={board==="ielts-academic"} liveEnabled={liveEnabled}/>}
    <ExamMockCentre key={board+":"+subject} board={board} subject={subject} liveEnabled={liveEnabled}/>
    <StudyCourse key={board+":"+subject} title={selected.label+" · "+(subject==="reading"?"Reading":subject==="physics"?"Physics foundations":subject==="chemistry"?"Chemistry foundations":subject==="english"?"English":"Mathematics")} modules={modules} disabled={false} progressScope={"exam-centre:"+board+":"+subject} onAsk={liveEnabled?module=>window.location.assign(isIelts?"/global?learn=general&subject=english&board="+board+"&topic="+encodeURIComponent(module.title):"/global?learn=general&subject="+subject+"&board="+board+"&topic="+encodeURIComponent(module.title)):undefined}/>
    <p className="mt-5 text-sm text-slate-600">Further subjects and country-specific curriculum alignment require independent academic review before public release. No official past papers or certified scores are offered here.</p>
  </div></main>;
}
