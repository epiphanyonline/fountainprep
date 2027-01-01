"use client";
import Link from "next/link";
import {newYearLinks} from "./newYear";
export default function NewYearAnnouncement(){
  return <section aria-label="New Year learning update" className="my-5 rounded-2xl border border-violet-200 bg-violet-50 p-5">
    <h2 className="text-xl font-bold text-violet-950">Happy New Year! Discover the new Fountain Prep.</h2>
    <p className="my-2 text-sm text-slate-700">Explore new ways to learn with your family or build your career. Start learning for free.</p>
    <div className="mt-3 grid gap-2 sm:grid-cols-3">{newYearLinks.map(item=><Link key={item.href} href={item.href} className="rounded-xl border border-violet-200 bg-white p-3 text-violet-950 hover:border-violet-500"><strong className="block">{item.title} →</strong><span className="text-sm text-slate-700">{item.description}</span></Link>)}</div>
    <p className="mt-3 text-sm"><Link className="font-semibold text-violet-800 underline" href="/account#email-preferences">Manage your optional learning-update emails</Link></p>
  </section>
}
