"use client";

import { useState } from "react";
import Link from "next/link";
import StudyCourse from "./StudyCourse";
import { careerModule } from "./careerFoundations";
import { professionalCurriculum, professionalLessons } from "./professionalCurriculum";

export default function CareerPractice({ onPractise, disabled, globalPilot = false }: {
  onPractise: (request: string) => void;
  disabled: boolean;
  globalPilot?: boolean;
}) {
  const [roleIndex, setRoleIndex] = useState(0);
  const role = professionalCurriculum[roleIndex];
  const lesson = professionalLessons[roleIndex];
  const practice = careerModule(role.id);
  return <section className="mt-4 rounded-xl border border-violet-200 bg-violet-50 p-4">
    <h2 className="font-semibold">Career learning pathways</h2>
    <label className="mt-2 block text-sm font-semibold">Career role
      <select className="mt-1 block w-full rounded-lg border bg-white p-2" value={roleIndex} onChange={event => setRoleIndex(Number(event.target.value))}>
        {professionalCurriculum.map((item, index) => <option key={item.id} value={index}>{item.title}</option>)}
      </select>
    </label>
    <div key={role.id} className="mt-3 space-y-3 text-sm">
      <div><h3 className="font-semibold">{lesson.jobTitle} · Foundation lesson</h3><p>{lesson.lesson}</p></div>
      <div><h3 className="font-semibold">{role.topic} · Workplace case</h3><p>{role.scenario}</p></div>
      <details><summary className="cursor-pointer font-semibold">Review a suggested approach</summary><p className="mt-1">{role.guidance}</p></details>
      {practice && <StudyCourse key={practice.id} title="Workplace knowledge check" modules={[practice]} disabled={disabled}/>}
      <button type="button" disabled={disabled} className="rounded-lg border border-violet-300 bg-white px-3 py-2 font-semibold disabled:opacity-50"
        onClick={() => onPractise("I am practising as a " + lesson.jobTitle + ". Give me feedback as I work through this fictional exercise: " + lesson.exercise + " Start with one question and wait for my answer.")}>
        Practise the exercise with the AI tutor
      </button>
      <div className="flex flex-wrap gap-4">
        <Link className="font-semibold text-violet-800 underline" href={(globalPilot ? "/global?learn=interview&role=" : "/interview-centre?role=") + role.interviewIndex}>Practise a role-specific interview</Link>
        <Link className="font-semibold text-violet-800 underline" href={globalPilot ? "/global?learn=professional" : "/professional-education"}>Explore the Career Academy</Link>
      </div>
    </div>
  </section>;
}
