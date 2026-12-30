import Link from "next/link";
import {ArrowRight,BookOpen,Blocks,BriefcaseBusiness,ChartNoAxesCombined,GraduationCap,Languages,Video,Wallet} from "lucide-react";
import {kidsEnabled} from "./kids/catalogue";
export const globalDestinations=[
 {title:"Exam Preparation Centre",href:"/global?learn=exam",description:"Study topics, practise questions and take timed mocks.",icon:GraduationCap},
 {title:"Job Interview Preparation",href:"/global?learn=professional",description:"Practise role-specific interviews and get feedback.",icon:BriefcaseBusiness},
 {title:"Learn a Language",href:"/global?learn=language",description:"Guided lessons, conversation and speaking practice.",icon:Languages},
 {title:"Financial Literacy Centre",href:"/global?learn=finance",description:"Build practical money and investing knowledge.",icon:ChartNoAxesCombined},
 {title:"Live 1 to 1 Tutors",href:"/global?learn=human",description:"Book personalised lessons with a real tutor.",icon:Video},
 {title:"Academic Support",href:"/global?learn=academic",description:"Learn concepts, solve problems and practise schoolwork.",icon:BookOpen},
 {title:"Fountain Kids",href:"/global?learn=kids",description:"Interactive reading and maths for ages 3–7.",icon:Blocks},
] as const;
export default function GlobalHome({mode,root=false,aiAvailable=true}:{mode?:"test"|"live"|null;root?:boolean;aiAvailable?:boolean}={}){
 return <main className="mx-auto max-w-6xl px-4 pb-12 pt-6 text-slate-900 sm:px-6">
  <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-[#28124f] via-[#5124a2] to-[#7329ce] px-6 py-9 text-white sm:px-10 sm:py-12">
   <h1 className="max-w-3xl text-[30px] font-bold leading-tight tracking-tight sm:text-5xl">The Learning Partner for Families Around the World.</h1>
   <p className="mt-4 max-w-2xl text-sm leading-relaxed text-violet-100 sm:text-lg">Personalised AI learning, exam and career preparation, languages, financial literacy and live tutoring.</p>
   {mode&&<div className="mt-6 flex flex-wrap items-center gap-3"><Link href="/global?learn=credits" className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-violet-900" style={{color:"#4c1d95"}}>{aiAvailable?"Start with 10 free credits":"View learning credits"} <ArrowRight size={16}/></Link><Link href="/global?learn=human" className="rounded-lg border border-white/50 px-5 py-3 text-sm font-semibold text-white">Find a live tutor</Link></div>}
  </section>
  <nav aria-label="Learning areas" className="mt-5 grid gap-3 sm:grid-cols-2">
   {globalDestinations.filter(x=>x.href!=="/global?learn=kids"||!!mode&&kidsEnabled(process.env)).map(({title,href,description,icon:Icon})=><Link key={href} href={href} className="group flex items-center gap-4 rounded-xl border border-slate-200 bg-white px-4 py-4 shadow-sm transition hover:border-violet-400 hover:bg-violet-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-700 sm:px-5"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-violet-100 text-violet-700"><Icon size={21}/></span><div className="min-w-0 flex-1"><h2 className="text-base font-bold sm:text-lg">{title}</h2>{mode&&<p className="mt-1 text-sm leading-snug text-slate-600">{description}</p>}</div><ArrowRight aria-hidden className="h-4 w-4 shrink-0 text-violet-700 transition-transform group-hover:translate-x-0.5"/></Link>)}
  </nav>
  {mode&&<section className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-violet-100 bg-violet-50 p-4"><div className="flex items-center gap-3"><Wallet className="shrink-0 text-violet-700" size={21}/><div><h2 className="text-sm font-semibold">One AI credit wallet</h2><p className="text-xs text-slate-600">Use credits across AI learning areas. Starter-credit availability is subject to shared limits. Live lessons and premium academy access are separate.</p></div></div><Link className="text-sm font-semibold text-violet-800" href="/global?learn=credits">View credits and packs →</Link></section>}
  {mode==="test"&&<p className="mt-4 text-xs text-slate-500">Private release preview · test credits only · no live charges.</p>}
  {!mode&&<p className="mt-4 text-xs text-slate-500">Private administrator pilot · No new charges or public access enabled.</p>}
  {root&&<div className="mt-6 flex flex-wrap gap-4 text-sm"><Link href="/login" className="font-semibold text-violet-800">Already have an account? Sign in</Link><Link href="/financial-education" className="text-slate-600">Existing Financial Literacy Academy</Link></div>}
 </main>;
}
