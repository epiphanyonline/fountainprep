"use client";
import {useState} from "react";
import Link from "next/link";
import {supabase} from "@/app/lib/supabase";
import {GLOBAL_ACK_VERSION} from "./launchSafeguards";
export default function LearningAccess({preview}:{preview:boolean}){
 const [adult,setAdult]=useState(false),[responsible,setResponsible]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState("");
 async function accept(){
  if(!adult||!responsible||busy)return;
  setBusy(true);setError("");
  try{
   const token=(await supabase.auth.getSession()).data.session?.access_token;
   if(!token)throw Error("Please sign in again.");
   const response=await fetch("/global/api/acknowledgement",{method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify({version:GLOBAL_ACK_VERSION,adult,responsible})});
   if(!response.ok)throw Error("We couldn’t confirm access. Please try again.");
   window.location.reload();
  }catch(e){setError(e instanceof Error?e.message:"Access unavailable.");setBusy(false);}
 }
 return <main className="global-learning mx-auto max-w-xl px-4 py-9 text-slate-900">
  <Link href="/global" className="text-sm font-semibold text-violet-800">← All learning centres</Link>
  <section className="mt-4 space-y-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
   <h1 className="text-2xl font-bold">Before you begin</h1>
   {preview&&<p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Administrator preview. This acknowledgement is for testing only.</p>}
   <p className="text-sm text-slate-700">Fountain Prep is educational support, not an accredited school, official examiner or professional adviser. AI answers can be wrong. Check important information and use a real tutor when needed.</p>
   <p className="text-sm text-slate-700">Only adults may submit messages or recordings to the AI. Messages and submitted recordings may be processed by our AI service providers. Avoid sharing names, contact details, health information, school records or other private information. Recordings are only submitted if you request feedback. Saving account progress is optional.</p>
   <label className="flex items-start gap-3 rounded-lg border border-slate-200 p-3 text-sm"><input type="checkbox" className="shrink-0 accent-violet-700" checked={adult} onChange={e=>setAdult(e.target.checked)}/><span>I am aged 18 or over and am accessing this service as an adult learner or parent/guardian.</span></label>
   <label className="flex items-start gap-3 rounded-lg border border-slate-200 p-3 text-sm"><input type="checkbox" className="shrink-0 accent-violet-700" checked={responsible} onChange={e=>setResponsible(e.target.checked)}/><span>I will operate the AI service and manage purchases myself. Children must not chat with the AI, submit recordings or access purchases directly in this initial release. I may use the educational material with my child.</span></label>
   <button className="w-full rounded-xl bg-violet-700 px-4 py-3 font-semibold text-white disabled:bg-slate-200 disabled:text-slate-500" disabled={!adult||!responsible||busy} onClick={()=>void accept()}>{busy?"Checking…":"Continue to learning"}</button>
   {error&&<p role="alert" className="text-sm text-red-700">{error}</p>}
   <p className="text-xs text-slate-600"><Link className="underline" href="/terms">Terms and conditions</Link> · <Link className="underline" href="/data-protection-policy">Data protection</Link> · Questions? <a className="underline" href="mailto:support@fountainprep.com">Contact support</a>.</p>
  </section>
 </main>;
}
