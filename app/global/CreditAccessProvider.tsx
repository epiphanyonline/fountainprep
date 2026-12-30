"use client";
import {createContext,useCallback,useContext,useEffect,useRef,useState,type ReactNode} from "react";
import Link from "next/link";
import {Wallet,RefreshCw} from "lucide-react";
import {supabase} from "@/app/lib/supabase";
import {creditBlock,creditNotice,parseCreditSnapshot,type CreditState} from "./creditAccess";
const walletHref="/global?learn=credits";
const noRefresh=async()=>{};
export const CreditContext=createContext<{state:CreditState;refresh:()=>Promise<void>}|null>(null);
export default function CreditAccessProvider({children}:{children:ReactNode}){
 const [state,setState]=useState<CreditState>({status:"loading"});
 const version=useRef(0),mounted=useRef(false);
 const refresh=useCallback(async()=>{
  if(!mounted.current)return;
  const v=++version.current;
  try{
   const token=(await supabase.auth.getSession()).data.session?.access_token;
   if(!token)throw Error("Missing session");
   const r=await fetch("/global/api/usage",{cache:"no-store",headers:{Authorization:"Bearer "+token}});
   if(!r.ok)throw Error("Balance unavailable");
   const credit=parseCreditSnapshot(await r.json());if(!credit)throw Error("Invalid balance");
   if(mounted.current&&v===version.current)setState({status:"ready",credit});
  }catch{if(mounted.current&&v===version.current)setState({status:"unavailable"});}
 },[]);
 useEffect(()=>{
  mounted.current=true;void refresh();
  const timer=window.setInterval(refresh,20000);
  const onFocus=()=>void refresh();
  window.addEventListener("focus",onFocus);
  window.addEventListener("pageshow",onFocus);
  const {data:{subscription}}=supabase.auth.onAuthStateChange((event)=>{
   if(event==="SIGNED_OUT"){version.current++;setState({status:"unavailable"});}
   if(event==="SIGNED_IN"){version.current++;setState({status:"loading"});window.setTimeout(onFocus,0);}
  });
  return()=>{mounted.current=false;version.current++;window.clearInterval(timer);window.removeEventListener("focus",onFocus);window.removeEventListener("pageshow",onFocus);subscription.unsubscribe();};
 },[refresh]);
 return <CreditContext.Provider value={{state,refresh}}>{children}</CreditContext.Provider>;
}
export function useCreditGate(cost=1){
 const ctx=useContext(CreditContext),state=ctx?.state??null;
 return {state,blocked:creditBlock(state,cost)!==null,refresh:ctx?.refresh??noRefresh};
}
export function CreditBalanceLink(){
 const {state}=useCreditGate();
 const c=state?.status==="ready"?state.credit:null;
 const empty=c?.remaining===0;
 return <Link href={walletHref} target="_blank" rel="noopener noreferrer" aria-label="Open My AI credits in a new tab" className={"inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold "+(empty?"border-violet-700 bg-violet-700 text-white":"border-violet-200 bg-white text-violet-800")}><Wallet size={16}/>{c===null?"My AI credits":empty?"0 credits · Buy more":c.remaining+" AI credits · Top up"}</Link>;
}
export function CreditGateNotice({cost=1,header=false}:{cost?:number;header?:boolean}){
 const {state,refresh}=useCreditGate(cost);
 const notice=creditNotice(state,cost);
 if(header&&state?.status==="ready"&&!notice&&state.credit.remaining<=2&&state.credit.source==="wallet"&&state.credit.purchasesEnabled)return <div role="status" className="mx-auto mt-2 flex max-w-5xl flex-wrap items-center justify-between gap-2 rounded-lg border border-violet-200 bg-violet-50 px-4 py-3 text-sm text-violet-950"><span><strong>{state.credit.remaining} AI credit{state.credit.remaining===1?"":"s"} left.</strong> Top up before your next session.</span>{state.credit.purchasesEnabled&&<Link href={walletHref} target="_blank" rel="noopener noreferrer" className="font-semibold text-violet-800 underline">Buy more credits</Link>}</div>;
 if(!notice||header&&state?.status==="loading")return null;
 return <div role="status" aria-live="polite" className={"rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-slate-900 "+(header?"mx-auto my-2 max-w-5xl":"my-3")}><div className="flex flex-wrap items-center justify-between gap-3"><div className="min-w-0 flex-1"><p className="font-bold">{notice.title}</p>{notice.description&&<p className="mt-1 text-sm leading-relaxed text-slate-700">{notice.description}</p>}</div>{notice.action==="buy"?<Link href={walletHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-lg bg-violet-700 px-4 py-2.5 font-semibold text-white"><Wallet size={17}/>Buy more credits</Link>:notice.action==="refresh"?<button type="button" onClick={()=>void refresh()} className="inline-flex items-center gap-2 rounded-lg border border-amber-300 bg-white px-3 py-2 font-semibold text-violet-800"><RefreshCw size={15}/>Refresh balance</button>:notice.action==="support"?<a href="mailto:support@fountainprep.com" className="font-semibold text-violet-800 underline">Contact support</a>:null}</div></div>;
}
