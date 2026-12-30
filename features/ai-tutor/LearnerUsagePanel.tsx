"use client";
import {useEffect,useRef,useState} from "react";
import {supabase} from "@/app/lib/supabase";
type CreditUsage={granted:number;remaining:number;capacityNotice?:string|null;costs:{text:number;deep:number;voice:number};purchasesEnabled:boolean;history:{feature:string;cost:number;status:string;created_at:string}[]};
type Usage={trialCredits?:CreditUsage;source:"pilot"|"wallet";features:("text"|"voice"|"vision")[];dailyRequests:number;used:number;remaining:number;day:string};
export default function LearnerUsagePanel({globalPilot = false}: {globalPilot?: boolean}){
 const [usage,setUsage]=useState<Usage|null>(null);
 const [busy,setBusy]=useState(false);
 const [status,setStatus]=useState("");
 const pending=useRef<AbortController|null>(null);
 useEffect(()=>{if(globalPilot)void refresh();return()=>pending.current?.abort();},[globalPilot]);
 async function refresh(){
 if(pending.current)return;
 const controller=new AbortController();pending.current=controller;
 setBusy(true);setUsage(null);setStatus("");
 try{
 const token=(await supabase.auth.getSession()).data.session?.access_token;
 if(controller.signal.aborted)return;
 if(!token){setStatus("Sign in with your authorised pilot account.");return;}
 const response=await fetch(globalPilot ? "/global/api/usage" : "/api/ai-tutor-preview/entitlements",{cache:"no-store",signal:controller.signal,headers:{Authorization:"Bearer "+token}});
 if(!response.ok){setStatus("Your pilot allowance is unavailable.");return;}
 const data=await response.json();
 if(!Array.isArray(data.features)||!["pilot","wallet"].includes(data.source)||![data.dailyRequests,data.used,data.remaining].every(v=>Number.isSafeInteger(v)&&v>=0)||data.dailyRequests===0)throw Error("Invalid usage");
 if(!controller.signal.aborted)setUsage(data);
 }catch{if(!controller.signal.aborted)setStatus("Unable to load your allowance.");}finally{pending.current=null;if(!controller.signal.aborted)setBusy(false);}
 }
 return <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-4">
 <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-semibold">{globalPilot?"Your shared AI credits":"Your AYO pilot allowance"}</h2><button type="button" disabled={busy} onClick={refresh} className="rounded-lg border px-3 py-2 text-sm">{busy?"Loading…":"Check / refresh allowance"}</button></div>
 {usage?.trialCredits&&globalPilot&&<div className="mt-3 space-y-2"><p className="text-2xl font-bold text-violet-900">{usage.trialCredits.remaining} credits in wallet</p><p className="text-xs text-slate-600">Shared across all learning areas. Standard reply: 1 · Detailed reply: 2.{usage.features.includes("voice")?" Audio feedback: 2.":""} {usage.source==="wallet"?"Credits persist across devices.":"Credits reset daily during the pilot. Purchases are not enabled."}</p>{usage.trialCredits.capacityNotice&&<p role="status" className="rounded-lg bg-amber-50 p-2 text-xs text-amber-900">{usage.trialCredits.capacityNotice}</p>}{usage.source==="wallet"&&<a href="/global?learn=credits" className="text-sm font-semibold text-violet-800 underline">View wallet</a>}<details className="text-xs"><summary className="cursor-pointer font-semibold">Credit activity</summary><ul className="mt-2 space-y-1">{usage.trialCredits.history.map((r,i)=><li key={i}>{r.feature==="deep"?"Detailed reply":r.feature==="voice"?"Pronunciation review":"AI reply"} · {r.cost} · {r.status}</li>)}</ul></details></div>}{usage&&<div className="mt-3"><p className="text-lg font-semibold">{usage.remaining} requests available now</p><progress className="w-full accent-violet-700" max={usage.dailyRequests} value={Math.min(usage.used,usage.dailyRequests)} aria-label="Daily requests reserved"/><p className="text-xs text-slate-600">{usage.day} UTC · Shared allowance for {usage.features.map(feature=>({text:"chat",voice:"voice",vision:"attachments"}[feature])).join(", ")}. Platform limits also apply.</p></div>}
 <p role="status" className="text-sm">{status}</p>

 </section>;
}
