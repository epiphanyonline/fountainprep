import Link from "next/link";
import {CalendarDays,GraduationCap,MessageCircle} from "lucide-react";
export default function LiveTutorCentre(){
 return <main className="mx-auto max-w-4xl px-4 py-5 pb-16 text-slate-900">
  <Link className="text-sm font-semibold text-violet-800" href="/global">← Fountain Prep Global</Link>
  <h1 className="mt-4 text-3xl font-bold">Live 1 to 1 Tutors</h1>
  <p className="mt-2 text-slate-600">Learn with a real tutor. Choose a subject, find a tutor and arrange a personalised lesson through the existing Fountain Prep booking system.</p>
  <div className="mt-6 space-y-3">
   <Link href="/subjects" className="flex items-center gap-4 rounded-xl border bg-white p-4"><GraduationCap className="h-6 w-6 shrink-0 text-violet-700"/><div><h2 className="font-semibold">Find a tutor by subject</h2><p className="text-sm text-slate-600">Browse the current tutor and subject listings.</p></div><span className="ml-auto">→</span></Link>
   <Link href="/start" className="flex items-center gap-4 rounded-xl border bg-white p-4"><CalendarDays className="h-6 w-6 shrink-0 text-violet-700"/><div><h2 className="font-semibold">Book a live lesson</h2><p className="text-sm text-slate-600">Use the established booking and payment journey.</p></div><span className="ml-auto">→</span></Link>
   <Link href="/global?learn=academic" className="flex items-center gap-4 rounded-xl border bg-white p-4"><MessageCircle className="h-6 w-6 shrink-0 text-violet-700"/><div><h2 className="font-semibold">Prepare for your lesson with AYO</h2><p className="text-sm text-slate-600">Practise foundations or identify topics to discuss with a tutor.</p></div><span className="ml-auto">→</span></Link>
  </div>
  <p className="mt-4 text-sm text-slate-500">The current tutor booking and pricing continue to apply. Do not complete a paid booking during this private test.</p>
  <Link href="/admin" className="mt-5 inline-block text-sm font-semibold text-violet-800 underline">Administrator dashboard</Link>
 </main>;
}
