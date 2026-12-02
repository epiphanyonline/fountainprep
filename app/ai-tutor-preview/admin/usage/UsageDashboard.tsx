"use client";
import {useState} from "react";
import {supabase} from "@/app/lib/supabase";
import type {pilotUsageSummary} from "@/features/ai-tutor/pilotUsageSummary";
type Summary=ReturnType<typeof pilotUsageSummary>&{day:string;timezone:string};
const labels={text:"Text conversations",voice:"Voice services",vision:"Image and PDF analysis"};
export default function UsageDashboard(){
 const [summary,setSummary]=useState<Summary|null>(null);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 async function refresh(){
 setBusy(true);setError("");setSummary(null);
 try{
 const token=(await supabase.auth.getSession()).data.session?.access_token;
 if(!token){setError("Sign in with an authorised administrator account first.");return;}
 const response=await fetch("/api/ai-tutor-preview/admin/usage",{headers:{Authorization:"Bearer "+token},cache:"no-store"});
 if(!response.ok){setError(response.status===403?"Administrator access required.":"Usage information is unavailable.");return;}
 setSummary(await response.json());
 }catch{setError("Unable to retrieve usage information.");}finally{setBusy(false);}
 }
 return <main className="mx-auto max-w-3xl p-6 text-slate-900">
 <h1 className="text-3xl font-bold">AYO usage monitor</h1>
 <p className="mt-2 text-sm text-slate-600">Daily pilot request reservations. These are not monetary costs or confirmed successful responses.</p>
 <button onClick={refresh} disabled={busy} className="my-5 rounded-xl bg-violet-700 px-5 py-3 font-semibold text-white disabled:opacity-50">{busy?"Loading…":"Load / refresh usage"}</button>
 {error&&<p role="alert">{error}</p>}
 {summary&&<section aria-live="polite" className="space-y-4">
 <p className="text-sm">{summary.day} · UTC</p>
 {[{label:"Platform total",...summary.platform},...summary.features.map(f=>({label:labels[f.feature],...f}))].map(item=><article key={item.label} className="rounded-xl border border-slate-200 p-5">
 <h2 className="font-semibold">{item.label}</h2>
 <p className="mt-2 text-2xl font-bold">{item.used} / {item.limit}</p>
 <progress className="mt-3 h-3 w-full accent-violet-700" max={item.limit} value={Math.min(item.used,item.limit)} aria-label={item.label+" usage"}/>
 <p className="mt-2 text-sm">{item.remaining} requests remaining</p>
 </article>)}
 </section>}
 </main>;
}
