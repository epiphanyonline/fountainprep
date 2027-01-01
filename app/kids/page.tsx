import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, Calculator, CheckCircle2, Volume2 } from "lucide-react";
import { kidsEnabled } from "../global/kids/catalogue";
import { globalPublicEnabled, globalPortalLiveEnabled } from "@/features/ai-tutor/globalPolicy";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Fountain Kids – Reading and Maths for Ages 3–7",
  description: "Help your child learn to read and build maths confidence with parent-guided phonics, reading and maths activities. Explore Fountain Kids with free starter credits.",
  alternates: { canonical: "/kids" },
  openGraph: {
    title: "Fountain Kids | Little Steps, Big Futures",
    description: "Interactive reading and maths for ages 3–7, guided by a grown-up.",
    url: "https://www.fountainprep.com/kids",
    images: [{ url: "/images/home/kids-reading-hero.jpg", alt: "A young child and parent exploring a Fountain Kids reading activity" }],
  },
};

const destination = "/global?learn=kids";

export default function KidsLandingPage() {
  const available = globalPublicEnabled(process.env) && kidsEnabled(process.env) && globalPortalLiveEnabled(process.env);
  return (
    <main className="mx-auto max-w-6xl px-4 pb-12 pt-5 text-slate-900 sm:px-6 sm:pt-8">
      <section className="overflow-hidden rounded-[28px] border border-violet-100 bg-white shadow-sm">
        <div className="grid items-center lg:grid-cols-2">
          <div className="p-6 sm:p-10 lg:p-12">
            <div className="mb-5">
              <p className="text-3xl font-black leading-tight text-violet-950">Fountain <span className="text-violet-700">Kids</span></p>
              <p className="text-sm font-medium text-slate-600">by Fountain Prep</p>
            </div>
            <p className="mb-3 inline-flex rounded-full bg-amber-100 px-3 py-1.5 text-sm font-semibold text-amber-950">Ages 3–7 · Parent-guided learning</p>
            <h1 className="text-4xl font-black leading-tight tracking-tight text-slate-900 sm:text-5xl">Little Steps,<br />Big Futures.</h1>
            <p className="mt-4 text-lg font-semibold text-violet-900">Help your child learn to read and build maths confidence.</p>
            <p className="mt-3 max-w-lg leading-relaxed text-slate-600">Explore structured phonics, reading and maths activities, with voice guidance, playful practice and a grown-up by their side.</p>
            {available ? (
              <div className="mt-6">
                <Link href={destination} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-violet-700 px-5 py-3 font-bold text-white hover:bg-violet-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-700 sm:w-auto">Start Learning for Free <ArrowRight size={19} aria-hidden /></Link>
                <p className="mt-3 text-sm text-slate-600">10 free starter credits for eligible new accounts, subject to shared limits. No card needed to register.</p>
              </div>
            ) : (
              <p role="status" className="mt-5 rounded-xl bg-amber-50 p-3 text-sm text-amber-950">New learning access is temporarily unavailable. <Link href="/" className="underline">Explore Fountain Prep</Link>.</p>
            )}
          </div>
          <div className="relative aspect-[4/5] min-h-56 self-stretch bg-violet-50 sm:aspect-square sm:min-h-80 lg:aspect-auto">
            <Image src="/images/home/kids-reading-hero.jpg" alt="A young child practising letter sounds on a tablet with her parent" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" unoptimized fetchPriority="high" />
          </div>
        </div>
      </section>

      <section className="mt-8" aria-labelledby="kids-paths-title">
        <h2 id="kids-paths-title" className="text-2xl font-black tracking-tight sm:text-3xl">Two guided learning paths</h2>
        <p className="mt-2 text-slate-600">30 daily lessons in each subject, designed to build skills step by step.</p>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <article className="rounded-3xl border border-amber-100 bg-[#fff0cd] p-5 sm:p-7">
            <div className="flex items-center gap-3"><BookOpen size={27} aria-hidden className="text-amber-800"/><h3 className="text-2xl font-black">Learn to Read</h3></div>
            <p className="mt-2 text-slate-700">Practise letter sounds, blend words, and build towards sentences and illustrated stories.</p>
            <div className="mt-5 rounded-2xl bg-white p-4 shadow-sm">
              <p className="flex items-center gap-2 text-sm font-semibold text-violet-800"><Volume2 size={18} aria-hidden/> Example reading activity</p>
              <div className="mt-3 flex items-center gap-2" aria-label="Blend c, a, t">{["c","a","t"].map(letter=><span key={letter} className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-100 text-2xl font-bold text-violet-950">{letter}</span>)}</div>
              <p className="mt-3 text-xl font-bold">The cat sat on the mat.</p>
            </div>
          </article>
          <article className="rounded-3xl border border-sky-100 bg-[#e0f5fb] p-5 sm:p-7">
            <div className="flex items-center gap-3"><Calculator size={27} aria-hidden className="text-sky-800"/><h3 className="text-2xl font-black">Maths Confidence</h3></div>
            <p className="mt-2 text-slate-700">Learn to count, add, subtract and make equal groups using visual practice.</p>
            <div className="mt-5 rounded-2xl bg-white p-4 shadow-sm">
              <p className="text-sm font-semibold text-sky-800">Example addition activity</p>
              <p className="mt-3 text-3xl font-black">2 + 3 = 5</p>
              <div className="mt-3 flex flex-wrap items-center gap-3 text-2xl" aria-label="Two apples plus three apples equals five apples"><span aria-hidden>🍎🍎</span><span aria-hidden className="font-bold text-slate-600">+</span><span aria-hidden>🍎🍎🍎</span></div>
            </div>
          </article>
        </div>
      </section>

      <section className="mt-8 rounded-3xl bg-white p-6 shadow-sm sm:p-9" aria-labelledby="kids-parents-title">
        <h2 id="kids-parents-title" className="text-2xl font-black">Designed for children, guided by parents</h2>
        <ul className="mt-4 grid gap-3 text-slate-700 sm:grid-cols-2">
          {["Short daily activities to practise at your own pace.","A verified parent or guardian account.","One shared credit unlocks a lesson; repeat it without another charge.","Purchases and lesson unlocks stay in the parent area."].map(item=><li key={item} className="flex items-start gap-2"><CheckCircle2 size={20} aria-hidden className="mt-0.5 shrink-0 text-violet-700"/><span>{item}</span></li>)}
        </ul>
        {available && <Link href={destination} className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-violet-700 px-5 py-3 font-bold text-white hover:bg-violet-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-700 sm:w-auto">Start Learning for Free <ArrowRight size={19} aria-hidden /></Link>}
        <p className="mt-4 text-xs leading-relaxed text-slate-600">Children should learn with a supervising grown-up. Learning milestones are goals, not guaranteed outcomes. Additional credits can be purchased by parents when available.</p>
      </section>
    </main>
  );
}
