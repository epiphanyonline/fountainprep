"use client";

import TimedPractice from "./TimedPractice";
import IeltsSkills from "./IeltsSkills";
import {useState} from "react";
import Link from "next/link";
import StudyCourse from "@/features/ai-tutor/StudyCourse";
import {examModules} from "@/features/ai-tutor/coursePractice";
import {academicModules} from "@/features/ai-tutor/academicFoundations";

const boards = [
  {id:"jamb",label:"JAMB UTME",description:"University admission preparation · Nigeria"},
  {id:"waec",label:"WAEC WASSCE",description:"Secondary school examination preparation · West Africa"},
  {id:"neco",label:"NECO SSCE",description:"Secondary school examination preparation · Nigeria"},
  {id:"ielts-academic",label:"IELTS Academic",description:"English for academic and professional goals"},
  {id:"ielts-general",label:"IELTS General Training",description:"English for everyday, migration and workplace contexts"},
] as const;
type Board=typeof boards[number]["id"];
type Subject="mathematics"|"english"|"physics"|"reading";
export default function ExamPreparationCentre({liveEnabled=false}:{liveEnabled?:boolean}){
  const [board,setBoard]=useState<Board>("jamb");
  const [subject,setSubject]=useState<Subject>("mathematics");
  const isIelts=board.startsWith("ielts");
  const selected=boards.find(item=>item.id===board)!;
  const track=board==="jamb"&&subject==="mathematics"?"jamb-maths":board==="jamb"&&subject==="english"?"jamb-english":isIelts?"ielts-reading":null;
  const modules=track?examModules(track):academicModules("secondary",subject==="reading"?"english":subject);
  return <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900"><div className="mx-auto max-w-4xl">
    <Link href="/global?learn=academic" className="text-sm font-semibold text-violet-700">← Academic education</Link>
    <h1 className="mt-4 text-3xl font-bold">Exam Preparation Centre</h1>
    <p className="mt-2 text-slate-600">One tutor, every exam. Choose your target examination and build understanding through original practice.</p>
    <fieldset className="mt-6 grid gap-3 sm:grid-cols-2"><legend className="mb-3 text-lg font-bold">Choose your examination</legend>{boards.map(item=><label key={item.id} className={"flex cursor-pointer gap-3 rounded-2xl border bg-white p-4 "+(board===item.id?"border-violet-600 ring-1 ring-violet-600":"border-slate-200")}>
      <input type="radio" name="exam-board" checked={board===item.id} onChange={()=>{setBoard(item.id);setSubject(item.id.startsWith("ielts")?"reading":"mathematics")}} className="accent-violet-700"/><div><span className="font-bold">{item.label}</span><p className="mt-1 text-sm text-slate-600">{item.description}</p></div>
    </label>)}</fieldset>
    <section className="mt-6 rounded-2xl border bg-white p-5">
      <h2 className="text-xl font-bold">{selected.label}</h2>
      {!isIelts ? <label className="mt-4 block text-sm font-semibold">Subject<select className="mt-2 block w-full rounded-lg border p-3" value={subject} onChange={e=>setSubject(e.target.value as Subject)}><option value="mathematics">Mathematics</option><option value="english">English</option><option value="physics">Physics</option></select></label>:
        <div className="mt-3 grid gap-2 sm:grid-cols-2">{["Reading · starter practice available","Listening · introductory exercise","Writing · introductory exercise","Speaking · introductory exercise"].map(skill=><p key={skill} className="rounded-lg bg-slate-50 p-3 text-sm">{skill}</p>)}</div>}
      <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-950">{track?"Original guided starter questions; not a full or syllabus-certified examination course.":"Shared subject foundations, not yet mapped to this examination’s reviewed syllabus."} Full timed papers, exam-board-specific grading and reviewed question banks are not enabled.</p>
      {!isIelts&&liveEnabled&&<Link href={"/global?learn=general&subject="+subject+"&board="+board} className="mt-4 mr-3 inline-block rounded-lg bg-violet-700 px-4 py-2 font-semibold text-white">Study with AYO</Link>}
      {track&&<Link href={"/global?learn=exam-tutor&track="+track} className="mt-4 inline-block rounded-lg border border-violet-300 px-4 py-2 font-semibold text-violet-800">Open guided study workspace</Link>}
    </section>
    {isIelts&&<IeltsSkills key={board} academic={board==="ielts-academic"} liveEnabled={liveEnabled}/>}
    <TimedPractice key={"timed:"+board+":"+subject} questions={modules.flatMap(m=>[...m.questions])}/>
    <StudyCourse key={board+":"+subject} title={selected.label+" · "+(subject==="reading"?"Reading":subject==="physics"?"Physics foundations":subject==="english"?"English":"Mathematics")} modules={modules} disabled={false} progressScope={"exam-centre:"+board+":"+subject}/>
    <p className="mt-5 text-sm text-slate-600">Further subjects, country-specific curriculum alignment, and the full mock examination engine require academic review before release. No official past papers or certified scores are offered here.</p>
  </div></main>;
}
