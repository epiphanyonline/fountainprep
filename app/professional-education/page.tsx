import Link from "next/link";

const roles = ["Data Analytics","Project Management","Finance & Accounting","AML & Compliance","Business Analysis","Customer Service","Artificial Intelligence","Digital Marketing","Software Development","Business Administration"];

export default function ProfessionalEducation() {
  return <main className="min-h-screen bg-slate-50 text-slate-900">
    <section className="bg-purple-950 px-6 py-16 text-white"><div className="mx-auto max-w-5xl">
      <Link href="/" className="text-sm text-purple-200">← Fountain Prep</Link>
      <p className="mt-8 text-sm font-semibold uppercase tracking-widest text-purple-200">Fountain Prep Career Academy</p>
      <h1 className="mt-3 max-w-3xl text-4xl font-bold sm:text-5xl">Learn the skills. Practise the interview. Prepare for your future.</h1>
      <p className="mt-5 max-w-2xl text-lg text-purple-100">Free professional interview practice and career learning resources. Start without creating an account.</p>
      <Link href="/interview-centre" className="mt-7 inline-block rounded-xl bg-white px-6 py-3 font-semibold text-purple-900">Start a free mock interview →</Link>
    </div></section>
    <section className="mx-auto max-w-5xl px-6 py-12"><h2 className="text-2xl font-bold">Explore career pathways</h2><p className="mt-2 text-slate-600">Practise role-specific questions today. Full training courses are planned.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{roles.map((role,i)=><Link key={role} href={"/interview-centre?role="+i} className="rounded-2xl border border-slate-200 bg-white p-5 hover:border-purple-500"><h3 className="font-bold">{role}</h3><p className="mt-2 text-sm text-purple-700">Practise interview →</p></Link>)}</div>
    </section>
  </main>;
}
