"use client";

import { useState } from "react";
import Link from "next/link";
import StudyCourse from "./StudyCourse";
import { academicModule, STUDY_STAGES, STUDY_SUBJECTS, type StudyStage, type StudySubject } from "./academicFoundations";
const labels = { primary: "Primary school", secondary: "Secondary school", university: "University preparation", mathematics: "Mathematics", english: "English", science: "Science" };
export default function AcademicStudy() {
  const [stage, setStage] = useState<StudyStage>("primary");
  const [subject, setSubject] = useState<StudySubject>("mathematics");
  const item = academicModule(stage, subject);
  return <main className="min-h-screen bg-violet-50 px-5 py-10 text-slate-900"><div className="mx-auto max-w-3xl">
    <Link href="/" className="text-sm font-semibold text-violet-800">← Fountain Prep</Link>
    <h1 className="mt-5 text-3xl font-bold sm:text-4xl">Academic learning</h1>
    <p className="mt-3 max-w-2xl text-slate-600">Choose your education stage and subject, study a worked example and try an original practice question.</p>
    <p className="mt-2 text-sm text-slate-500">Starter preview: nine introductory lessons, not a complete school or university curriculum. No grades are saved to an account.</p>
    <div className="mt-6 grid gap-3 sm:grid-cols-2">
      <label className="rounded-xl bg-white p-4 text-sm font-semibold">Education stage<select className="mt-2 block w-full rounded-md border p-2" value={stage} onChange={e=>setStage(e.target.value as StudyStage)}>{STUDY_STAGES.map(option=><option key={option} value={option}>{labels[option]}</option>)}</select></label>
      <label className="rounded-xl bg-white p-4 text-sm font-semibold">Subject<select className="mt-2 block w-full rounded-md border p-2" value={subject} onChange={e=>setSubject(e.target.value as StudySubject)}>{STUDY_SUBJECTS.map(option=><option key={option} value={option}>{labels[option]}</option>)}</select></label>
    </div>
    <StudyCourse key={item.id} title={`${labels[stage]} · ${labels[subject]}`} modules={[item]} disabled={false}/>
    <div className="mt-6 flex flex-wrap gap-4"><Link href="/ai-tutor-preview/unified?learn=homework" className="font-semibold text-violet-800 underline">Explore homework practice</Link><Link href="/ai-tutor-preview/unified?learn=exam" className="font-semibold text-violet-800 underline">Explore exam preparation</Link></div>
  </div></main>;
}
