"use client";
import {useState} from "react";
import {supabase} from "@/app/lib/supabase";
export default function PilotSession({active=false}:{active?:boolean}){
  const [status,setStatus]=useState("");const [busy,setBusy]=useState(false);
  async function enter(){
    setBusy(true);setStatus("");
    try{
      const {data}=await supabase.auth.getSession();
      if(!data.session){setStatus("Sign in to your usual Fountain Prep admin account first, then return here.");return;}
      const response=await fetch("/global/api/session",{method:"POST",headers:{Authorization:"Bearer "+data.session.access_token}});
      if(!response.ok){setStatus("This account is not authorised for the private pilot.");return;}
      window.location.assign("/global");
    }catch{setStatus("Unable to verify access. Try again.");}finally{setBusy(false);}
  }
  async function leave(){setBusy(true);try{await fetch("/global/api/session",{method:"DELETE"});window.location.assign("/global");}catch{setStatus("Unable to close session.");setBusy(false);}}
  return <div className="space-y-3">
    <button disabled={busy} onClick={()=>void (active?leave():enter())} className={active?"rounded-lg border border-violet-200 px-3 py-2 text-xs font-semibold text-violet-800 disabled:opacity-60":"rounded-xl bg-violet-700 px-5 py-3 font-semibold text-white disabled:opacity-60"}>{busy?"Checking…":active?"Close pilot":"Continue with signed-in account"}</button>
    {!active&&<a className="ml-3 text-violet-700 font-semibold underline" href="/login" target="_blank" rel="noreferrer">Sign in to Fountain Prep</a>}
    {status&&<p role="status" className="text-sm text-slate-600">{status}</p>}
  </div>;
}
