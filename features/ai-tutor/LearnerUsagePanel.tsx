"use client";
import {useState} from "react";
import {supabase} from "@/app/lib/supabase";
type Usage={source:"pilot";dailyRequests:number;used:number;remaining:number;day:string};
export default function LearnerUsagePanel(){
 const [usage,setUsage]=useState<Usage|null>(null);
 const [busy,setBusy]=useState(false);
 const [status,setStatus]=useState("");
 async function refresh(){
 setBusy(true);setUsage(null);setStatus("");
 try{
 const token=(await supabase.auth.getSession()).data.session?.access_token;
 if(!token){setStatus("Sign in with your authorised pilot account.");return;}
 const response=await fetch("/api/ai-tutor-preview/entitlements",{cache:"no-store",headers:{Authorization:"Bearer "+token}});
 if(!response.ok){setStatus("Your pilot allowance is unavailable.");return;}
 const data=await response.json();
 if(data.source!=="pilot"||![data.dailyRequests,data.used,data.remaining].every(v=>Number.isSafeInteger(v)&&v>=0)||data.dailyRequests===0)throw Error("Invalid usage");
 setUsage(data);
 }catch{setStatus("Unable to load your allowance.");}finally{setBusy(false);}
 }
 return <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-4">
 <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-semibold">Your AYO pilot allowance</h2><button type="button" disabled={busy} onClick={refresh} className="rounded-lg border px-3 py-2 text-sm">{busy?"Loading…":"Check / refresh allowance"}</button></div>
 {usage&&<div className="mt-3"><p className="text-lg font-semibold">{usage.remaining} of {usage.dailyRequests} requests remaining</p><progress className="w-full accent-violet-700" max={usage.dailyRequests} value={Math.min(usage.used,usage.dailyRequests)} aria-label="Daily requests reserved"/><p className="text-xs text-slate-600">{usage.day} UTC · Shared text, voice and document allowance. Platform and feature limits also apply.</p></div>}
 <p role="status" className="text-sm">{status}</p>
 <p className="mt-2 text-xs text-slate-500">Private pilot access. Paid upgrades are not available yet.</p>
 </section>;
}
