import Link from "next/link";
import {ChevronRight} from "lucide-react";

export const globalDestinations=[
 {title:"Exam Preparation Centre",href:"/global?learn=exam"},
 {title:"Job Interview Preparation",href:"/global?learn=professional"},
 {title:"Learn a Language",href:"/global?learn=language"},
 {title:"Financial Literacy Centre",href:"/global?learn=finance"},
 {title:"Live 1 to 1 Tutors",href:"/global?learn=human"},
 {title:"Academic Support",href:"/global?learn=academic"},
] as const;
export default function GlobalHome(){
 return <main className="mx-auto max-w-5xl px-4 pb-12 pt-3 text-slate-900 sm:px-6">
  <section className="rounded-2xl bg-gradient-to-br from-violet-950 via-violet-800 to-purple-600 px-5 py-7 text-white sm:p-9">
   <h1 className="max-w-3xl text-[29px] font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">The Learning Partner for Families Around the World.</h1>
   <p className="mt-3 max-w-2xl text-sm leading-relaxed text-violet-100 sm:text-base">Personalised learning, exam and career preparation, languages, financial literacy and live tutoring.</p>
  </section>
  <nav aria-label="Learning areas" className="mt-4 grid gap-2.5 sm:grid-cols-2 sm:gap-3">
   {globalDestinations.map(({title,href})=><Link key={href} href={href} className="group flex min-h-16 items-center justify-between gap-3 rounded-xl border border-violet-200 bg-white px-4 py-4 text-base font-semibold shadow-sm transition hover:border-violet-500 hover:bg-violet-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-700 sm:text-lg">{title}<ChevronRight aria-hidden className="h-5 w-5 shrink-0 text-violet-700 transition-transform group-hover:translate-x-0.5"/></Link>)}
  </nav>
  <p className="mt-4 text-xs text-slate-500">Private administrator pilot · No new charges or public access enabled.</p>
 </main>;
}
