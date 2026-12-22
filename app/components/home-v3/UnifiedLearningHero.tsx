import Link from "next/link";
import { isIntegratedMvpPreview } from "@/features/ai-tutor/previewScope";

const academic = isIntegratedMvpPreview(process.env.NEXT_PUBLIC_VERCEL_ENV, process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_REF) ? "/academic-preview" : "/ai-tutor-preview/unified?learn=homework";
const paths = [
  { title: "Academic education", description: "Study foundational subjects and practise exam skills.", href: academic },
  { title: "AYO learning companion", description: "Explore guided study and the AI conversation preview.", href: "/ai-tutor-preview/unified" },
  { title: "Financial education", description: "Explore investing and money management.", href: "/financial-education" },
  { title: "Language academy", description: "Learn vocabulary and practise everyday conversation.", href: "/ai-tutor-preview/unified?learn=language" },
  { title: "Professional education", description: "Explore ten career pathways and interview practice.", href: "/professional-education" },
  { title: "Human tutoring", description: "Discover live learning with a tutor.", href: "#live-learning" },
];
export default function UnifiedLearningHero() {
  return <section className="bg-gradient-to-b from-violet-50 to-white px-5 py-12 sm:py-20"><div className="mx-auto max-w-5xl">
    <div className="mx-auto max-w-3xl text-center"><p className="text-sm font-semibold text-violet-700">Fountain Prep · Development preview</p><h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-950 sm:text-6xl">One platform.<br/>Endless learning.</h1><p className="mx-auto mt-4 max-w-xl text-lg text-slate-600">Build academic skills, learn a language, explore your career or find a human tutor.</p><Link href="/ai-tutor-preview/unified" className="mt-6 inline-block rounded-xl bg-violet-700 px-6 py-3 font-semibold text-white hover:bg-violet-800">Explore AYO</Link><p className="mt-3 text-sm text-slate-600">Guided study is available. Live AI, paid pilot features and saved learner progress require separate access approval.</p></div>
    <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">{paths.map(({title,description,href})=><Link key={title} href={href} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-violet-400"><h2 className="text-lg font-bold text-slate-900">{title}</h2><p className="mt-2 text-sm text-slate-600">{description}</p><span className="mt-4 inline-block text-sm font-semibold text-violet-700">Explore →</span></Link>)}</div>
  </div></section>;
}
