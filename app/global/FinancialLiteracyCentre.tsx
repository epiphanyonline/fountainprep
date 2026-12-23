import Link from "next/link";
import {personalFinanceAcademy} from "@/app/data/academies/personal-finance";

export const financeCatalogue=personalFinanceAcademy.programmes.flatMap(programme=>programme.courses).map(course=>({
 id:course.id,title:course.title,description:course.description,
 units:course.units.map(unit=>({id:unit.id,title:unit.title,lessons:unit.lessons.map(lesson=>({id:lesson.id,title:lesson.title}))}))
}));
export default function FinancialLiteracyCentre({liveEnabled=false}:{liveEnabled?:boolean}){
 const lessons=financeCatalogue.reduce((count,course)=>count+course.units.reduce((n,unit)=>n+unit.lessons.length,0),0);
 return <main className="mx-auto max-w-4xl px-4 pb-16 pt-5 text-slate-900">
  <Link href="/global" className="text-sm font-semibold text-violet-800">← Fountain Prep Global</Link>
  <h1 className="mt-4 text-3xl font-bold">Financial Literacy Centre</h1>
  <p className="mt-2 text-slate-600">From money management to asset ownership, financial markets, portfolio skills and long-term wealth. Explore the existing academy and practise concepts with AYO.</p>
  <div className="mt-5 space-y-3 sm:flex sm:space-x-3 sm:space-y-0">
   <Link href="/financial-education" className="block rounded-xl bg-violet-700 px-5 py-3 text-center font-semibold text-white">Enter Financial Literacy Academy →</Link>
   {liveEnabled&&<Link href="/global?learn=finance-tutor" className="block rounded-xl border border-violet-300 bg-white px-5 py-3 text-center font-semibold text-violet-800">Ask AYO a finance question</Link>}
  </div>
  <p className="mt-3 text-sm text-slate-600">The full academy retains its existing free introductory lessons and premium access. AYO provides educational concept practice, not individual investment recommendations.</p>
  <h2 className="mt-7 text-xl font-bold">Course catalogue</h2>
  <p className="mt-1 text-sm text-slate-600">{financeCatalogue.length} courses · {lessons} existing lesson titles across the academy.</p>
  <div className="mt-4 space-y-3">{financeCatalogue.map(course=>{
   const count=course.units.reduce((n,u)=>n+u.lessons.length,0);
   return <details key={course.id} className="rounded-xl border bg-white p-4">
    <summary className="cursor-pointer font-semibold text-violet-950">{course.title}<span className="ml-2 text-xs font-normal text-slate-500">{count} lessons</span></summary>
    <p className="mt-3 text-sm text-slate-600">{course.description}</p>
    <ul className="mt-3 space-y-3">{course.units.map(unit=><li key={unit.id} className="rounded-lg border border-violet-100 p-3">
     <h3 className="font-semibold">{unit.title}</h3>
     <ul className="mt-2 space-y-2 text-sm">{unit.lessons.map(lesson=><li key={lesson.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2 last:border-0"><span>{lesson.title}</span>{liveEnabled&&<Link className="shrink-0 font-semibold text-violet-700 underline" href={"/global?learn=finance-tutor&topic="+encodeURIComponent(lesson.title)}>Practise with AYO</Link>}</li>)}</ul>
    </li>)}</ul>
   </details>
  })}</div>
  <p className="mt-5 text-xs text-slate-500">The catalogue lists topics from Fountain Prep’s existing courses; it does not unlock premium course content. AI answers can be wrong and are not professional financial advice.</p>
 </main>;
}
