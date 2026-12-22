"use client";
import {useEffect,useRef,useState} from "react";
import {supabase} from "@/app/lib/supabase";
type Usage={source:"pilot";features:("text"|"voice"|"vision")[];dailyRequests:number;used:number;remaining:number;day:string};
export default function LearnerUsagePanel({globalPilot = false}: {globalPilot?: boolean}){
 const [usage,setUsage]=useState<Usage|null>(null);
 const [busy,setBusy]=useState(false);
 const [status,setStatus]=useState("");
 const pending=useRef<AbortController|null>(null);
 useEffect(()=>()=>pending.current?.abort(),[]);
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
 if(!Array.isArray(data.features)||data.source!=="pilot"||![data.dailyRequests,data.used,data.remaining].every(v=>Number.isSafeInteger(v)&&v>=0)||data.dailyRequests===0)throw Error("Invalid usage");
 if(!controller.signal.aborted)setUsage(data);
 }catch{if(!controller.signal.aborted)setStatus("Unable to load your allowance.");}finally{pending.current=null;if(!controller.signal.aborted)setBusy(false);}
 }
 return <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-4">
 <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-semibold">Your AYO pilot allowance</h2><button type="button" disabled={busy} onClick={refresh} className="rounded-lg border px-3 py-2 text-sm">{busy?"Loading…":"Check / refresh allowance"}</button></div>
 {usage&&<div className="mt-3"><p className="text-lg font-semibold">{usage.remaining} of {usage.dailyRequests} requests remaining</p><progress className="w-full accent-violet-700" max={usage.dailyRequests} value={Math.min(usage.used,usage.dailyRequests)} aria-label="Daily requests reserved"/><p className="text-xs text-slate-600">{usage.day} UTC · Shared allowance for {usage.features.map(feature=>({text:"chat",voice:"voice",vision:"attachments"}[feature])).join(", ")}. Platform limits also apply.</p></div>}
 <p role="status" className="text-sm">{status}</p>

 </section>;
}
