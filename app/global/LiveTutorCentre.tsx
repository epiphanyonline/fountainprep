import Link from "next/link";
import {CalendarDays,GraduationCap,MessageCircle} from "lucide-react";
export default function LiveTutorCentre({release=false}:{release?:boolean}={}){
 return <main className="mx-auto max-w-4xl px-4 py-5 pb-16 text-slate-900">
  <Link className="text-sm font-semibold text-violet-800" href="/global">← Fountain Prep Global</Link>
  <h1 className="mt-4 text-2xl font-bold">Live 1 to 1 Tutors</h1>
  <p className="mt-2 text-slate-600">Learn with a real tutor. Choose a subject, find a tutor and arrange a personalised lesson through the existing Fountain Prep booking system.</p>
  <section className="mt-4 rounded-xl border border-slate-200 bg-white p-4"><h2 className="text-sm font-semibold">Choose a subject</h2><div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">{["Maths","English","Science","Coding","Music","Yoruba","Igbo","Hausa"].map(subject=><Link key={subject} href={"/subjects?subject="+encodeURIComponent(subject)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-violet-800">{subject}</Link>)}</div></section>
  <div className="mt-4 space-y-3">
   <Link href="/subjects" className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-3"><GraduationCap className="h-6 w-6 shrink-0 text-violet-700"/><div><h2 className="font-semibold">Find a tutor by subject</h2><p className="text-sm text-slate-600">Browse the current tutor and subject listings.</p></div><span className="ml-auto">→</span></Link>
   <Link href="/start" className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-3"><CalendarDays className="h-6 w-6 shrink-0 text-violet-700"/><div><h2 className="font-semibold">Book a live lesson</h2><p className="text-sm text-slate-600">Use the established booking and payment journey.</p></div><span className="ml-auto">→</span></Link>
   <Link href="/global?learn=academic" className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-3"><MessageCircle className="h-6 w-6 shrink-0 text-violet-700"/><div><h2 className="font-semibold">Prepare for your lesson</h2><p className="text-sm text-slate-600">Practise foundations or identify topics to discuss with a tutor.</p></div><span className="ml-auto">→</span></Link>
  </div>
  <p className="mt-4 text-sm text-slate-500">{release?"Live tutoring is booked and paid through the existing lesson system. AI credits do not pay for live lessons.":"The current tutor booking and pricing continue to apply. Do not complete a paid booking during this private test."}</p>
  {!release&&<Link href="/admin" className="mt-5 inline-block text-sm font-semibold text-violet-800 underline">Administrator dashboard</Link>}
 </main>;
}
