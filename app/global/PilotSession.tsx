"use client";
import {useEffect,useRef,useState} from "react";
import {supabase} from "@/app/lib/supabase";
import {learningSignupHref,learningLoginHref} from "@/app/signup/learning/journey";
export default function PilotSession({active=false,release=false,preview=false,returnTo="/global"}:{active?:boolean;release?:boolean;preview?:boolean;returnTo?:string}){
 const [status,setStatus]=useState(""),[busy,setBusy]=useState(false);
 const attempted=useRef(false);
 async function enter(auto=false){
   setBusy(true);setStatus("");
   try{
     const {data}=await supabase.auth.getSession();
     if(!data.session){if(!auto)setStatus("Sign in to your Fountain Prep account first.");return;}
     const response=await fetch("/global/api/session",{method:"POST",headers:{Authorization:"Bearer "+data.session.access_token}});
     if(!response.ok){setStatus(preview?"This account is not authorised for the release preview.":"Your account is not eligible to use this learning workspace.");return;}
     window.location.assign(returnTo);
   }catch{setStatus("Unable to verify access. Try again.");}finally{setBusy(false);}
 }
 useEffect(()=>{if(release&&!active&&!attempted.current){attempted.current=true;void enter(true);}},[release,active]);
 async function leave(){setBusy(true);try{await fetch("/global/api/session",{method:"DELETE"});window.location.assign("/global");}catch{setStatus("Unable to close session.");setBusy(false);}}
 if(release&&!preview&&!active)return <div className="space-y-3 rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
   <a href={learningSignupHref(returnTo)} className="block w-full rounded-xl bg-violet-700 px-5 py-3 text-center text-sm font-semibold text-white">Create free account</a>
   <a href={learningLoginHref(returnTo)} className="block w-full rounded-xl border border-violet-200 px-5 py-3 text-center text-sm font-semibold text-violet-800">Already have an account? Sign in</a>
   <p className="text-center text-xs text-slate-600">No payment card required to register.</p>
   <button disabled={busy} onClick={()=>void enter()} className="w-full text-center text-xs font-semibold text-violet-800 underline disabled:opacity-60">{busy?"Checking existing sign-in…":"Already signed in on this device? Continue"}</button>
   {status&&<p role="status" className="text-sm text-slate-600">{status}</p>}
 </div>;
 return <div className="space-y-3">
   <button disabled={busy} onClick={()=>void(active?leave():enter())} className={active?"rounded-lg border border-violet-200 px-3 py-2 text-xs font-semibold text-violet-800 disabled:opacity-60":"rounded-xl bg-violet-700 px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"}>{busy?"Checking…":active?release?"Close learning session":"Close pilot":"Continue with signed-in account"}</button>
   {!active&&<div className="flex flex-wrap items-center gap-4 text-sm"><a className="font-semibold text-violet-800 underline" href={release?"/login?next="+encodeURIComponent(returnTo):"/login"} target={release?undefined:"_blank"} rel="noreferrer">Sign in</a></div>}
   {status&&<p role="status" className="text-sm text-slate-600">{status}</p>}
 </div>;
}
