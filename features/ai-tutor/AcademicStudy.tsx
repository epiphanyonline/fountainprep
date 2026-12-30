"use client";

import { useState } from "react";
import Link from "next/link";
import {expandedAcademic} from "@/app/global/curriculum";
import AcademicSubjectStudio from "@/app/global/AcademicSubjectStudio";
import StudyCourse from "./StudyCourse";
import { academicModules, STUDY_STAGES, STUDY_SUBJECTS, type StudyStage, type StudySubject } from "./academicFoundations";
const labels = { primary: "Primary school", secondary: "Secondary school", university: "University preparation", mathematics: "Mathematics", english: "English", science: "Science", physics: "Physics" };
export default function AcademicStudy({globalPilot = false, liveEnabled=false}: {globalPilot?: boolean;liveEnabled?:boolean}) {
  const [stage, setStage] = useState<StudyStage>("primary");
  const [subject, setSubject] = useState<StudySubject>("mathematics");
  const items = globalPilot?expandedAcademic(stage,subject):academicModules(stage,subject);
  return <main className="min-h-screen bg-violet-50 px-5 py-10 text-slate-900"><div className="mx-auto max-w-3xl">
    <Link href={globalPilot ? "/global" : "/"} className="text-sm font-semibold text-violet-800">← Fountain Prep</Link>
    <h1 className="mt-5 text-3xl font-bold sm:text-4xl">{globalPilot?"Academic Support":"Academic learning"}</h1>
    <p className="mt-3 max-w-2xl text-slate-600">Choose your education stage and subject, study a worked example and try original practice questions.</p>
    <p className="mt-2 text-sm text-slate-500">Structured topic pathways with worked examples, knowledge checks and practice. These are original learning-support materials; not a formally accredited or individually syllabus-certified programme.</p>
    {globalPilot && <section className="mt-6 rounded-2xl border border-violet-200 bg-white p-5"><h2 className="text-xl font-bold">Preparing for an examination?</h2><p className="mt-1 text-sm text-slate-600">Choose JAMB, WAEC, NECO or IELTS Academic / General Training.</p><Link href="/global?learn=exam" className="mt-3 inline-block rounded-lg bg-violet-700 px-4 py-2 font-semibold text-white">Open Exam Preparation Centre</Link></section>}
    <div className="mt-6 grid gap-3 sm:grid-cols-2">
      <label className="rounded-xl bg-white p-4 text-sm font-semibold">Education stage<select className="mt-2 block w-full rounded-md border p-2" value={stage} onChange={e=>setStage(e.target.value as StudyStage)}>{STUDY_STAGES.map(option=><option key={option} value={option}>{labels[option]}</option>)}</select></label>
      <label className="rounded-xl bg-white p-4 text-sm font-semibold">Subject<select className="mt-2 block w-full rounded-md border p-2" value={subject} onChange={e=>setSubject(e.target.value as StudySubject)}>{STUDY_SUBJECTS.filter(option=>!globalPilot||option!=="science").map(option=><option key={option} value={option}>{labels[option]}</option>)}</select></label>
    </div>
    {globalPilot&&liveEnabled&&<Link href={"/global?learn=general&subject="+subject+"&stage="+stage} className="mt-4 block rounded-xl bg-violet-700 px-4 py-3 font-semibold text-white">Learn {labels[subject]} with the AI tutor →</Link>}
    <StudyCourse key={items[0].id} title={`${labels[stage]} · ${labels[subject]}`} modules={items} disabled={false} onAsk={globalPilot&&liveEnabled?module=>window.location.assign("/global?learn=general&subject="+subject+"&stage="+stage+"&topic="+encodeURIComponent(module.title)):undefined}/>
    {globalPilot&&<AcademicSubjectStudio liveEnabled={liveEnabled}/>}
    <div className="mt-6 flex flex-wrap gap-4"><Link href={globalPilot ? "/global?learn=homework" : "/ai-tutor-preview/unified?learn=homework"} className="font-semibold text-violet-800 underline">Explore homework practice</Link><Link href={globalPilot ? "/global?learn=exam" : "/ai-tutor-preview/unified?learn=exam"} className="font-semibold text-violet-800 underline">Explore exam preparation</Link></div>
  </div></main>;
}
