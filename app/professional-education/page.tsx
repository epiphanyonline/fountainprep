import { isUnifiedWorkspacePreview } from "@/features/ai-tutor/previewScope";
import Link from "next/link";

import {professionalCurriculum,professionalLessons} from "@/features/ai-tutor/professionalCurriculum";

export default function ProfessionalEducation() {
  return <main className="min-h-screen bg-slate-50 text-slate-900">
    <section className="bg-purple-950 px-6 py-16 text-white"><div className="mx-auto max-w-5xl">
      <Link href="/" className="text-sm text-purple-200">← Fountain Prep</Link>
      <p className="mt-8 text-sm font-semibold uppercase tracking-widest text-purple-200">Fountain Prep Professional Education</p>
      <h1 className="mt-3 max-w-3xl text-4xl font-bold sm:text-5xl">Learn the skills. Practise the interview. Prepare for your future.</h1>
      <p className="mt-5 max-w-2xl text-lg text-purple-100">Free professional interview practice and career learning resources. Start without creating an account.</p>
      <Link href="/interview-centre" className="mt-7 inline-block rounded-xl bg-white px-6 py-3 font-semibold text-purple-900">Start a free mock interview →</Link>
      {isUnifiedWorkspacePreview(process.env.VERCEL_ENV, process.env.VERCEL_GIT_COMMIT_REF) && <Link href="/ai-tutor-preview/unified?learn=professional" className="ml-3 mt-3 inline-block rounded-xl border border-purple-200 px-6 py-3 font-semibold text-white">Guided career practice</Link>}
    </div></section>
    <section className="mx-auto max-w-5xl px-6 py-12"><h2 className="text-2xl font-bold">Explore career pathways</h2><p className="mt-2 text-slate-600">Start with a free workplace exercise, then practise role-specific interview questions. Full courses are in development.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{professionalCurriculum.map(role=><article key={role.id} className="rounded-2xl border border-slate-200 bg-white p-5"><h3 className="font-bold">{role.title}</h3><p className="mt-2 text-sm font-semibold">{professionalLessons[role.interviewIndex].jobTitle}</p><details className="mt-3 text-sm"><summary className="cursor-pointer font-semibold">Foundation lesson</summary><p className="mt-2">{professionalLessons[role.interviewIndex].lesson}</p><p className="mt-2 font-medium">Practice: {professionalLessons[role.interviewIndex].exercise}</p></details><p className="mt-2 text-sm font-semibold">{role.topic}</p><p className="mt-2 text-sm">{role.scenario}</p><details className="mt-3 text-sm"><summary className="cursor-pointer font-semibold">Review suggested approach</summary><p className="mt-2">{role.guidance}</p></details><Link href={"/interview-centre?role="+role.interviewIndex} className="mt-4 inline-block text-sm font-semibold text-purple-700">Practise interview →</Link></article>)}</div>
    </section>
  </main>;
}
