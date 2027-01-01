"use client";
import {useEffect,useState} from "react";
import {supabase} from "../../lib/supabase";
export default function EmailPreferences(){
 const [optedIn,setOptedIn]=useState(false),[loaded,setLoaded]=useState(false),[saving,setSaving]=useState(false),[status,setStatus]=useState("");
 async function call(method:"GET"|"POST",value?:boolean){
   const {data:{session}}=await supabase.auth.getSession();
   if(!session?.access_token)throw new Error("Please sign in to manage email preferences.");
   const res=await fetch("/api/marketing/preferences",{method,headers:{Authorization:"Bearer "+session.access_token,"Content-Type":"application/json"},...(method==="POST"?{body:JSON.stringify({optedIn:value})}:{}),cache:"no-store"});
   const result=await res.json();if(!res.ok)throw new Error(result.error||"Unable to save preferences.");return result.optedIn===true;
 }
 useEffect(()=>{let active=true;call("GET").then(v=>{if(active){setOptedIn(v);setLoaded(true)}}).catch(e=>{if(active)setStatus(e.message)});return()=>{active=false}},[]);
 async function save(value:boolean){
   setSaving(true);setStatus("");
   try{const confirmed=await call("POST",value);setOptedIn(confirmed);setStatus(confirmed?"Subscribed to optional learning updates.":"Unsubscribed from optional learning updates.")}
   catch(e){setStatus(e instanceof Error?e.message:"Unable to save your choice.");}
   finally{setSaving(false)}
 }
 return <section id="email-preferences" className="my-6 rounded-2xl border border-violet-200 bg-violet-50 p-5 scroll-mt-32">
   <h2 className="font-bold text-lg text-violet-950">Email preferences</h2>
   <p className="my-2 text-sm text-slate-700">Choose whether Fountain Prep can email you about new learning features, events and offers. This is optional and does not affect your account, lessons, bookings or payment notifications.</p>
   <label className="flex items-start gap-3"><input type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-violet-700" checked={optedIn} disabled={!loaded||saving} onChange={e=>void save(e.target.checked)}/><span>Yes, send me optional Fountain Prep learning updates and offers by email. I can unsubscribe at any time.</span></label>
   {status&&<p role="status" className="mt-3 text-sm text-slate-700">{status}</p>}
 </section>
}
