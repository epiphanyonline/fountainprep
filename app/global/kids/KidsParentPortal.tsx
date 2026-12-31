import Link from "next/link";
import {BookOpen,Blocks,ChevronRight,Lock,Wallet,ArrowLeft} from "lucide-react";
import {kidsCatalogue,kidsTracks,kidsCost} from "./catalogue";
import {kidsParentAllowed,type KidsParent} from "./access";
import {readCapacity,sharedCapacityAvailable,usableCredits} from "../launchSafeguards";
import {globalPurchasesEnabled,globalPortalLiveEnabled} from "@/features/ai-tutor/globalPolicy";
const notices:Record<string,string>={
 unavailable:"We could not confirm this unlock. Refresh your lesson list and wallet. Repeating the same unlock will not deduct another credit.",
 confirm:"Please confirm that you are the supervising parent or guardian before unlocking a lesson.",
 balance:"This lesson could not be unlocked. Check your shared credit balance and usage limits before trying again."
};
export default async function KidsParentPortal({user,mode,status}: {user:KidsParent;mode:"test"|"live";status?:string}){
 const allowed=await kidsParentAllowed(user);
 if(!allowed)return <main className="mx-auto max-w-xl px-4 py-10"><Link href="/global" className="text-violet-800">← All learning centres</Link><h1 className="mt-4 text-2xl font-bold">Fountain Kids</h1><p className="mt-3">A verified parent or guardian account is required. Children should use the learning activities with a supervising grown-up.</p><Link className="mt-4 inline-block text-violet-800 underline" href="/signup/parent?next=%2Fglobal%3Flearn%3Dkids">Create a parent account</Link></main>;
 const {data:init,error:initError}=await user.db.rpc("fountain_global_init_wallet",{p_user_id:user.id,p_environment:mode});
 const [entitlements,wallet,capacity]=await Promise.all([
  user.db.from("fountain_kids_unlocks").select("lesson_id").eq("user_id",user.id).eq("environment",mode),
  user.db.from("fountain_global_wallets").select("free_remaining,paid_remaining,review_required").eq("user_id",user.id).eq("environment",mode).maybeSingle(),
  readCapacity(user,mode)
 ]);
 const verified=!initError&&init===true&&!entitlements.error&&!wallet.error&&!!wallet.data&&!!capacity;
 const remaining=verified?wallet.data!.free_remaining+wallet.data!.paid_remaining:null;
 const usable=verified?usableCredits(wallet.data!.free_remaining,wallet.data!.paid_remaining,capacity!):0;
 const canBuy=verified&&!wallet.data!.review_required&&sharedCapacityAvailable(capacity!)&&globalPurchasesEnabled(process.env);
 const canUnlock=verified&&!wallet.data!.review_required&&usable>=kidsCost&&globalPortalLiveEnabled(process.env);
 const unlocked=new Set((entitlements.data??[]).map(row=>row.lesson_id));
 return <main className="mx-auto max-w-5xl px-4 pb-12 pt-6 text-slate-900 sm:px-6">
  <Link href="/global" className="inline-flex items-center gap-2 text-sm font-semibold text-violet-800"><ArrowLeft size={16}/> All learning centres</Link>
  <section className="mt-4 rounded-[26px] bg-gradient-to-br from-[#40218b] to-[#783bc6] p-6 text-white sm:p-10"><p className="text-sm font-semibold text-violet-100">Ages 3–7 · Parent-guided daily learning</p><h1 className="mt-1 text-4xl font-black text-white sm:text-5xl">Fountain Kids</h1><p className="mt-2 text-xl text-violet-100">Little Steps, Big Futures.</p><p className="mt-3 max-w-lg text-sm leading-relaxed text-violet-100">Two 30-day guided paths: practise sounds and decoding, or build addition, subtraction and equal-group multiplication. Aim for 10–20 minutes daily per subject; repeat a day whenever needed.</p></section>
  <section aria-label="Parent controls" className="mt-4 rounded-2xl border border-violet-100 bg-white p-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="flex items-center gap-2 font-bold"><Lock size={17}/> Parent area</h2><p className="mt-1 text-sm text-slate-600">One credit unlocks a lesson for this account. Repeat without another charge. The child activity has no purchase controls.</p></div><a href="/global?learn=credits" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-violet-200 px-3 py-2 text-sm font-semibold text-violet-800"><Wallet size={16}/>{remaining===null?"View credit wallet":remaining+" shared credits"}</a></div>
   {mode==="test"&&<p className="mt-2 text-sm text-amber-800">Test wallet only; no real money.</p>}
   {status&&Object.hasOwn(notices,status)&&<p role="status" className="mt-3 rounded-lg bg-amber-50 p-3 text-sm">{notices[status]}</p>}
   {!verified?<p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm">We could not verify lesson access or your wallet. No credit will be taken. Refresh this page later.</p>:wallet.data!.review_required?<p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm">Your wallet needs payment review. Contact support before unlocking a new lesson.</p>:!canUnlock?<div className="mt-3 rounded-xl bg-amber-50 p-3"><p className="font-bold">{remaining===0?"You’re out of learning credits":"New lesson unlocks are temporarily unavailable"}</p><p className="mt-1 text-sm">Previously unlocked lessons remain available.</p>{remaining===0&&canBuy&&<a href="/global?learn=credits" target="_blank" rel="noopener noreferrer" className="mt-2 inline-block rounded-lg bg-violet-700 px-4 py-2 font-semibold text-white">Buy more credits</a>}</div>:null}
   <p className="mt-3 text-sm text-slate-600">A grown-up approves each new one-credit lesson once. Children can then practise without repeated confirmation. Reopen an unlocked lesson to resume in the same browser tab. No children's names or recordings are collected.</p>
  </section>
  <h2 className="mb-3 mt-7 text-2xl font-bold">What shall we learn today?</h2>
  <div className="grid gap-4 sm:grid-cols-2">
   {kidsTracks.map(track=>{const items=kidsCatalogue.filter(l=>l.track===track.id),count=items.filter(l=>unlocked.has(l.id)).length;return <section key={track.id} className={"rounded-3xl border p-4 sm:p-6 "+(track.id==="reading"?"border-amber-100 bg-[#fff0cd]":"border-sky-100 bg-[#e0f5fb]")}>
    <div className="flex min-h-28 items-center justify-center rounded-2xl bg-white/70 text-6xl" aria-hidden>{track.icon} {track.id==="reading"?"🦦":"⭐"}</div><h3 className="mt-4 text-2xl font-black">{track.title}</h3><p className="mt-1 text-sm text-slate-700">{track.subtitle}</p><p className="mb-3 mt-2 text-xs font-semibold">{count} of {items.length} daily lessons unlocked</p>
    <div className="space-y-2 max-h-[60vh] overflow-y-auto">{items.map(lesson=>{const open=unlocked.has(lesson.id);return <details key={lesson.id} className="rounded-xl border border-white bg-white p-3"><summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-semibold"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-violet-100 text-violet-800">{lesson.number}</span><span className="flex-1">{lesson.title}</span>{open?<BookOpen size={16} className="text-violet-800"/>:<Lock size={15} className="text-slate-500"/>}<ChevronRight size={15}/></summary>
      {open?<a href={"/global/kids/play?lesson="+lesson.id} className="mt-3 inline-flex w-full justify-center rounded-lg bg-violet-700 px-3 py-2 text-sm font-semibold text-white">Open / resume · no charge</a>:<form method="post" action="/global/kids/unlock" className="mt-3 space-y-2"><input type="hidden" name="lesson" value={lesson.id}/><label className="flex items-start gap-2 text-xs text-slate-600"><input type="checkbox" name="confirm" value="yes" required className="mt-0.5"/>I am the supervising adult and approve one shared credit to unlock this lesson.</label><button disabled={!canUnlock} type="submit" className="w-full rounded-lg bg-violet-700 px-3 py-2 text-sm font-semibold text-white disabled:bg-slate-200 disabled:text-slate-500">Unlock and begin · 1 credit</button></form>}
     </details>})}</div>
    </section>})}
  </div>
  <p className="mt-5 text-xs leading-relaxed text-slate-600">The 30-day milestone is a learning goal, not a guarantee. Reading aloud is checked by your supervising adult; isolated phonemes should be modelled by the adult, not the device voice. Children cannot submit AI messages or recordings.</p>
 </main>;
}
